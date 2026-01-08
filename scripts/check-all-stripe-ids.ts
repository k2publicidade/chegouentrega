import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Verificando IDs da Stripe em TODOS os planos...\n');

  const allPlans = await prisma.subscriptionPlan.findMany({
    orderBy: { displayOrder: 'asc' },
    select: {
      id: true,
      name: true,
      isActive: true,
      displayOrder: true,
      stripeMonthlyPriceId: true,
      stripeSemiannualPriceId: true,
      stripeAnnualPriceId: true,
    },
  });

  console.log('📊 TODOS os planos:\n');
  allPlans.forEach(p => {
    console.log(`${p.isActive ? '✅' : '❌'} ${p.name} (order: ${p.displayOrder}):`);
    console.log(`  ID: ${p.id}`);
    console.log(`  Monthly: ${p.stripeMonthlyPriceId || 'null'}`);
    console.log(`  Semiannual: ${p.stripeSemiannualPriceId || 'null'}`);
    console.log(`  Annual: ${p.stripeAnnualPriceId || 'null'}`);
    console.log();
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
