import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Copiando IDs da Stripe e removendo planos duplicados...\n');

  try {
    await prisma.$transaction(async (tx) => {
      // Buscar todos os planos agrupados por displayOrder
      const allPlans = await tx.subscriptionPlan.findMany({
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      });

      // Agrupar por displayOrder
      const plansByOrder = new Map<number, typeof allPlans>();
      for (const plan of allPlans) {
        if (!plansByOrder.has(plan.displayOrder)) {
          plansByOrder.set(plan.displayOrder, []);
        }
        plansByOrder.get(plan.displayOrder)!.push(plan);
      }

      console.log('💼 Processando cada tier...\n');

      const updates: Array<{
        activePlanId: string;
        activePlanName: string;
        stripeMonthlyPriceId: string | null;
        stripeSemiannualPriceId: string | null;
        stripeAnnualPriceId: string | null;
        inactivePlanId: string;
        inactivePlanName: string;
      }> = [];

      // Primeiro, coletar informações e validar
      for (const [order, plans] of plansByOrder.entries()) {
        if (plans.length !== 2) {
          console.log(`⚠️  DisplayOrder ${order} não tem exatamente 2 planos, pulando...`);
          continue;
        }

        const activePlan = plans.find(p => p.isActive);
        const inactivePlan = plans.find(p => !p.isActive);

        if (!activePlan || !inactivePlan) {
          console.log(`⚠️  DisplayOrder ${order} não tem um ativo e um inativo, pulando...`);
          continue;
        }

        updates.push({
          activePlanId: activePlan.id,
          activePlanName: activePlan.name,
          stripeMonthlyPriceId: inactivePlan.stripeMonthlyPriceId,
          stripeSemiannualPriceId: inactivePlan.stripeSemiannualPriceId,
          stripeAnnualPriceId: inactivePlan.stripeAnnualPriceId,
          inactivePlanId: inactivePlan.id,
          inactivePlanName: inactivePlan.name,
        });
      }

      // Passo 1: Deletar planos inativos (libera os IDs Stripe)
      console.log('🗑️  Deletando planos inativos...\n');
      for (const update of updates) {
        try {
          await tx.subscriptionPlan.delete({
            where: { id: update.inactivePlanId },
          });
          console.log(`   ✅ Deletado: ${update.inactivePlanName}`);
        } catch (deleteError: any) {
          if (deleteError.code === 'P2003') {
            throw new Error(`Não é possível deletar ${update.inactivePlanName} porque tem subscriptions associadas. Cancele as subscriptions primeiro.`);
          } else {
            throw deleteError;
          }
        }
      }

      // Passo 2: Atualizar planos ativos com IDs Stripe
      console.log('\n✨ Atualizando planos ativos com IDs Stripe...\n');
      for (const update of updates) {
        await tx.subscriptionPlan.update({
          where: { id: update.activePlanId },
          data: {
            stripeMonthlyPriceId: update.stripeMonthlyPriceId,
            stripeSemiannualPriceId: update.stripeSemiannualPriceId,
            stripeAnnualPriceId: update.stripeAnnualPriceId,
          },
        });

        console.log(`✅ ${update.activePlanName}:`);
        console.log(`   Monthly: ${update.stripeMonthlyPriceId}`);
        console.log(`   Semiannual: ${update.stripeSemiannualPriceId}`);
        console.log(`   Annual: ${update.stripeAnnualPriceId}\n`);
      }
    });

    console.log('✨ Processo concluído com sucesso!\n');

    // Verificar resultado final
    const finalPlans = await prisma.subscriptionPlan.findMany({
      orderBy: { displayOrder: 'asc' },
    });

    console.log('📊 Planos finais no banco:');
    finalPlans.forEach(p => {
      console.log(`  ${p.isActive ? '✅' : '❌'} ${p.name}:`);
      console.log(`    Preço mensal: R$ ${p.monthlyPrice.toFixed(2)}`);
      console.log(`    Monthly ID: ${p.stripeMonthlyPriceId || '❌'}`);
      console.log(`    Semiannual ID: ${p.stripeSemiannualPriceId || '❌'}`);
      console.log(`    Annual ID: ${p.stripeAnnualPriceId || '❌'}\n`);
    });

    console.log(`\n✅ Total de planos: ${finalPlans.length}`);
    console.log(`✅ Planos ativos: ${finalPlans.filter(p => p.isActive).length}`);
  } catch (error) {
    console.error('\n❌ Erro:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
