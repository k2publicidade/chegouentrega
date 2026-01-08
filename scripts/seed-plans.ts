/**
 * Script para criar planos de assinatura e sincronizar com Stripe
 * Execução: npx tsx scripts/seed-plans.ts
 */

import { PrismaClient } from '@prisma/client';
import Stripe from 'stripe';

const prisma = new PrismaClient();

// Inicializar Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-12-15.clover',
  typescript: true,
});

interface PlanData {
  name: string;
  description: string;
  monthlyPrice: number;
  semiannualPrice: number;
  annualPrice: number;
  maxApartments: number;
  maxAdmins: number;
  maxResidents: number;
  maxDeliveriesPerMonth: number;
  features: string[];
  displayOrder: number;
}

const plans: PlanData[] = [
  {
    name: 'Basic',
    description: 'Ideal para condomínios pequenos com até 50 apartamentos',
    monthlyPrice: 49.90,
    semiannualPrice: 269.90, // 10% desconto
    annualPrice: 499.90, // 17% desconto
    maxApartments: 50,
    maxAdmins: 2,
    maxResidents: -1, // Ilimitado
    maxDeliveriesPerMonth: -1, // Ilimitado
    features: [
      'Gestão completa de entregas',
      'QR Codes automáticos',
      'Notificações em tempo real',
      'Relatórios básicos',
      'Até 50 apartamentos',
      'Até 2 administradores',
      'Suporte por email',
    ],
    displayOrder: 1,
  },
  {
    name: 'Pro',
    description: 'Para condomínios médios que precisam de recursos avançados',
    monthlyPrice: 99.90,
    semiannualPrice: 539.90, // 10% desconto
    annualPrice: 999.90, // 17% desconto
    maxApartments: 200,
    maxAdmins: 5,
    maxResidents: -1, // Ilimitado
    maxDeliveriesPerMonth: -1, // Ilimitado
    features: [
      'Tudo do plano Basic',
      'Até 200 apartamentos',
      'Até 5 administradores',
      'Relatórios avançados',
      'Exportação de dados',
      'API de integração',
      'Suporte prioritário',
      'Customização de notificações',
    ],
    displayOrder: 2,
  },
  {
    name: 'Enterprise',
    description: 'Solução completa para grandes condomínios e administradoras',
    monthlyPrice: 199.90,
    semiannualPrice: 1079.90, // 10% desconto
    annualPrice: 1999.90, // 17% desconto
    maxApartments: -1, // Ilimitado
    maxAdmins: -1, // Ilimitado
    maxResidents: -1, // Ilimitado
    maxDeliveriesPerMonth: -1, // Ilimitado
    features: [
      'Tudo do plano Pro',
      'Apartamentos ilimitados',
      'Administradores ilimitados',
      'White-label (marca própria)',
      'Suporte dedicado 24/7',
      'Treinamento personalizado',
      'Múltiplos condomínios',
      'SLA garantido',
      'Backup diário',
    ],
    displayOrder: 3,
  },
];

async function syncPlanToStripe(plan: any) {
  console.log(`\n🔄 Sincronizando plano "${plan.name}" com Stripe...`);

  try {
    let productId = plan.stripeProductId;

    // 1. Criar ou atualizar produto no Stripe
    if (!productId) {
      console.log('  ➕ Criando produto no Stripe...');
      const product = await stripe.products.create({
        name: plan.name,
        description: plan.description,
        metadata: {
          planId: plan.id,
          maxApartments: plan.maxApartments.toString(),
          maxAdmins: plan.maxAdmins.toString(),
        },
      });
      productId = product.id;
      console.log(`  ✅ Produto criado: ${productId}`);
    }

    // 2. Criar preços no Stripe
    console.log('  💰 Criando preços...');

    // Preço mensal
    const monthlyPrice = await stripe.prices.create({
      product: productId,
      unit_amount: Math.round(plan.monthlyPrice * 100), // Converter para centavos
      currency: 'brl',
      recurring: { interval: 'month' },
      metadata: { planId: plan.id, billingPeriod: 'monthly' },
    });
    console.log(`    ✓ Mensal: R$ ${plan.monthlyPrice}`);

    // Preço semestral (6 meses)
    const semiannualPrice = await stripe.prices.create({
      product: productId,
      unit_amount: Math.round(plan.semiannualPrice * 100),
      currency: 'brl',
      recurring: { interval: 'month', interval_count: 6 },
      metadata: { planId: plan.id, billingPeriod: 'semiannual' },
    });
    console.log(`    ✓ Semestral: R$ ${plan.semiannualPrice}`);

    // Preço anual
    const annualPrice = await stripe.prices.create({
      product: productId,
      unit_amount: Math.round(plan.annualPrice * 100),
      currency: 'brl',
      recurring: { interval: 'year' },
      metadata: { planId: plan.id, billingPeriod: 'annual' },
    });
    console.log(`    ✓ Anual: R$ ${plan.annualPrice}`);

    // 3. Atualizar plano no banco com IDs do Stripe
    const updatedPlan = await prisma.subscriptionPlan.update({
      where: { id: plan.id },
      data: {
        stripeProductId: productId,
        stripeMonthlyPriceId: monthlyPrice.id,
        stripeSemiannualPriceId: semiannualPrice.id,
        stripeAnnualPriceId: annualPrice.id,
      },
    });

    console.log(`✅ Plano "${plan.name}" sincronizado com sucesso!`);
    return updatedPlan;
  } catch (error) {
    console.error(`❌ Erro ao sincronizar plano "${plan.name}":`, error);
    throw error;
  }
}

async function main() {
  console.log('🚀 Iniciando seed de planos de assinatura...\n');

  try {
    // Criar ou atualizar planos
    for (const planData of plans) {
      console.log(`📦 Processando plano: ${planData.name}`);

      // Verificar se plano já existe
      const existingPlan = await prisma.subscriptionPlan.findUnique({
        where: { name: planData.name },
      });

      let plan;
      if (existingPlan) {
        console.log(`  ℹ️  Plano já existe, atualizando...`);
        plan = await prisma.subscriptionPlan.update({
          where: { id: existingPlan.id },
          data: planData,
        });
      } else {
        console.log(`  ➕ Criando novo plano...`);
        plan = await prisma.subscriptionPlan.create({
          data: planData,
        });
      }

      console.log(`  ✅ Plano salvo no banco: ${plan.id}`);

      // Sincronizar com Stripe
      await syncPlanToStripe(plan);
    }

    console.log('\n✅ Todos os planos foram criados e sincronizados com Stripe!\n');
    console.log('📊 Resumo:');
    console.log(`  • ${plans.length} planos criados/atualizados`);
    console.log(`  • Produtos e preços sincronizados no Stripe`);
    console.log('\n🎉 Seed concluído com sucesso!');
  } catch (error) {
    console.error('\n❌ Erro durante o seed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
