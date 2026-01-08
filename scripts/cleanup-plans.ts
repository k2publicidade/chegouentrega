import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🧹 Limpando planos duplicados...\n');

  try {
    // Buscar todos os planos agrupados por displayOrder
    const allPlans = await prisma.subscriptionPlan.findMany({
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });

    console.log('📋 Planos encontrados:', allPlans.length);

    // Agrupar por displayOrder
    const plansByOrder = new Map<number, typeof allPlans>();
    for (const plan of allPlans) {
      if (!plansByOrder.has(plan.displayOrder)) {
        plansByOrder.set(plan.displayOrder, []);
      }
      plansByOrder.get(plan.displayOrder)!.push(plan);
    }

    console.log('\n💼 Processando cada tier...\n');

    for (const [order, plans] of plansByOrder.entries()) {
      let cleanName: string;

      if (order === 1) cleanName = 'Basic';
      else if (order === 2) cleanName = 'Pro';
      else if (order === 3) cleanName = 'Enterprise';
      else {
        console.log(`⚠️  DisplayOrder ${order} ignorado`);
        continue;
      }

      if (plans.length > 1) {
        console.log(`📌 Tier ${order} (${cleanName}): ${plans.length} planos`);

        // Manter o primeiro (mais antigo)
        const mainPlan = plans[0];
        const duplicates = plans.slice(1);

        // Renomear o plano principal para nome limpo
        await prisma.subscriptionPlan.update({
          where: { id: mainPlan.id },
          data: { name: cleanName },
        });
        console.log(`  ✅ Plano principal renomeado: ${mainPlan.name} → ${cleanName}`);

        // Desativar duplicados
        for (const dup of duplicates) {
          await prisma.subscriptionPlan.update({
            where: { id: dup.id },
            data: { isActive: false },
          });
          console.log(`  🗑️  Plano duplicado desativado: ${dup.name}`);
        }
      } else {
        // Apenas renomear para nome limpo
        const plan = plans[0];
        await prisma.subscriptionPlan.update({
          where: { id: plan.id },
          data: { name: cleanName },
        });
        console.log(`✅ Tier ${order}: ${plan.name} → ${cleanName}`);
      }
    }

    console.log('\n✨ Limpeza concluída!');

    // Mostrar planos ativos
    const activePlans = await prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
    });

    console.log('\n📊 Planos ativos:');
    activePlans.forEach(p => {
      console.log(`  ${p.name}:`);
      console.log(`    Mensal: R$ ${p.monthlyPrice.toFixed(2)}`);
      console.log(`    Anual: R$ ${p.annualPrice.toFixed(2)}`);
    });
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
