import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Verificando IDs da Stripe nos planos...\n');

  const activePlans = await prisma.subscriptionPlan.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: 'asc' },
    select: {
      id: true,
      name: true,
      isActive: true,
      stripeMonthlyPriceId: true,
      stripeSemiannualPriceId: true,
      stripeAnnualPriceId: true,
    },
  });

  console.log('📊 Planos ativos e seus IDs Stripe:\n');
  activePlans.forEach(p => {
    console.log(`${p.name}:`);
    console.log(`  Monthly: ${p.stripeMonthlyPriceId || '❌ NÃO CONFIGURADO'}`);
    console.log(`  Semiannual: ${p.stripeSemiannualPriceId || '❌ NÃO CONFIGURADO'}`);
    console.log(`  Annual: ${p.stripeAnnualPriceId || '❌ NÃO CONFIGURADO'}`);
    console.log();
  });

  // Verificar se algum plano atende aos critérios da API
  const plansWithStripeIds = activePlans.filter(p =>
    p.stripeMonthlyPriceId || p.stripeSemiannualPriceId || p.stripeAnnualPriceId
  );

  console.log(`\n✅ Planos que seriam retornados pela API: ${plansWithStripeIds.length}`);
  console.log(`❌ Planos sem IDs Stripe: ${activePlans.length - plansWithStripeIds.length}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
