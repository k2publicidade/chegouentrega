import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Atualizando planos via SQL...\n');

  try {
    // Executar atualização em transação
    await prisma.$transaction(async (tx) => {
      // Passo 1: Atualizar todos os planos de displayOrder 1 para Basic
      const result1 = await tx.$executeRaw`
        UPDATE "subscription_plans"
        SET
          "name" = 'Basic_' || "id",
          "monthlyPrice" = 49.90,
          "annualPrice" = 499.00,
          "semiannualPrice" = 269.00,
          "updatedAt" = NOW()
        WHERE "displayOrder" = 1
      `;
      console.log(`✅ Atualizados ${result1} planos do tier 1 (Basic)`);

      // Passo 2: Atualizar todos os planos de displayOrder 2 para Pro
      const result2 = await tx.$executeRaw`
        UPDATE "subscription_plans"
        SET
          "name" = 'Pro_' || "id",
          "monthlyPrice" = 99.90,
          "annualPrice" = 999.00,
          "semiannualPrice" = 539.00,
          "updatedAt" = NOW()
        WHERE "displayOrder" = 2
      `;
      console.log(`✅ Atualizados ${result2} planos do tier 2 (Pro)`);

      // Passo 3: Atualizar todos os planos de displayOrder 3 para Enterprise
      const result3 = await tx.$executeRaw`
        UPDATE "subscription_plans"
        SET
          "name" = 'Enterprise_' || "id",
          "monthlyPrice" = 199.90,
          "annualPrice" = 1999.00,
          "semiannualPrice" = 1079.00,
          "updatedAt" = NOW()
        WHERE "displayOrder" = 3
      `;
      console.log(`✅ Atualizados ${result3} planos do tier 3 (Enterprise)`);
    });

    console.log('\n✨ Todos os planos foram atualizados!');

    // Mostrar resultado final
    const finalPlans = await prisma.subscriptionPlan.findMany({
      orderBy: { displayOrder: 'asc' },
    });
    console.log('\n📊 Planos finais:');
    finalPlans.forEach(p => {
      console.log(`  - ${p.name}`);
      console.log(`    Mensal: R$ ${p.monthlyPrice.toFixed(2)} | Anual: R$ ${p.annualPrice.toFixed(2)}`);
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
