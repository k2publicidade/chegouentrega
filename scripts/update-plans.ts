import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Atualizando nomes e preços dos planos...\n');

  try {
    // Buscar planos atuais
    const allPlans = await prisma.subscriptionPlan.findMany({
      orderBy: { displayOrder: 'asc' },
    });

    console.log('📋 Planos encontrados:', allPlans.length);
    console.log('Planos atuais:');
    allPlans.forEach(p => console.log(`  - ${p.name} (order: ${p.displayOrder})`));
    console.log();

    // Agrupar planos por displayOrder
    const plansByOrder = new Map<number, typeof allPlans>();
    for (const plan of allPlans) {
      if (!plansByOrder.has(plan.displayOrder)) {
        plansByOrder.set(plan.displayOrder, []);
      }
      plansByOrder.get(plan.displayOrder)!.push(plan);
    }

    console.log('💰 Atualizando nomes e preços...\n');

    // Processar cada grupo de display order
    for (const [order, plans] of plansByOrder.entries()) {
      let newName: string;
      let newMonthlyPrice: number;
      let newAnnualPrice: number;
      let newSemiannualPrice: number;

      // Determinar novos valores baseado no displayOrder
      if (order === 1) {
        newName = 'Basic';
        newMonthlyPrice = 49.90;
        newAnnualPrice = 499.00;
        newSemiannualPrice = 269.00;
      } else if (order === 2) {
        newName = 'Pro';
        newMonthlyPrice = 99.90;
        newAnnualPrice = 999.00;
        newSemiannualPrice = 539.00;
      } else if (order === 3) {
        newName = 'Enterprise';
        newMonthlyPrice = 199.90;
        newAnnualPrice = 1999.00;
        newSemiannualPrice = 1079.00;
      } else {
        console.log(`  ⚠️  DisplayOrder ${order} ignorado`);
        continue;
      }

      // Atualizar TODOS os planos com mesmo displayOrder
      for (const plan of plans) {
        // Gerar nome único se for duplicado
        const finalName = plans.length > 1 && plan !== plans[0]
          ? `${newName}_DUPLICATE_${plan.id.substring(0, 8)}`
          : newName;

        await prisma.subscriptionPlan.update({
          where: { id: plan.id },
          data: {
            name: finalName,
            monthlyPrice: newMonthlyPrice,
            annualPrice: newAnnualPrice,
            semiannualPrice: newSemiannualPrice,
          },
        });

        console.log(`  ✅ Atualizado: ${plan.name} → ${finalName}`);
        console.log(`     Mensal: R$ ${newMonthlyPrice.toFixed(2)} | Anual: R$ ${newAnnualPrice.toFixed(2)}\n`);
      }
    }

    console.log('\n✨ Todos os planos foram atualizados com sucesso!');

    // Mostrar resultado final
    const finalPlans = await prisma.subscriptionPlan.findMany({
      orderBy: { displayOrder: 'asc' },
    });
    console.log('\n📊 Planos finais:');
    finalPlans.forEach(p => {
      console.log(`  - ${p.name}: R$ ${p.monthlyPrice.toFixed(2)}/mês | R$ ${p.annualPrice.toFixed(2)}/ano`);
    });
  } catch (error) {
    console.error('\n❌ Erro ao atualizar planos:', error);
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
