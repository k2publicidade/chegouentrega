import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Verificando planos no banco...\n');

  const allPlans = await prisma.subscriptionPlan.findMany({
    orderBy: { displayOrder: 'asc' },
  });

  console.log('📊 TODOS os planos:');
  allPlans.forEach(p => {
    console.log(`  ${p.isActive ? '✅' : '❌'} ${p.name} (R$ ${p.monthlyPrice})`);
  });

  const activePlans = allPlans.filter(p => p.isActive);
  console.log(`\n✅ Planos ativos: ${activePlans.length}`);
  console.log(`❌ Planos inativos: ${allPlans.length - activePlans.length}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
