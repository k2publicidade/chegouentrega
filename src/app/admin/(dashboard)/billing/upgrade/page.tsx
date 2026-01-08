import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { DashboardEntrance, DashboardEntranceItem } from '@/components/shared/DashboardEntrance';
import { TrendingUp } from 'lucide-react';
import { UpgradeFlow } from './UpgradeFlow';

export default async function UpgradePage() {
  // Authenticate
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  // Get admin data
  const administrator = await prisma.administrator.findUnique({
    where: { authUserId: user.id },
    select: {
      condominiumId: true,
      condominium: { select: { name: true } },
    },
  });

  if (!administrator) {
    redirect('/admin/login?error=no_profile');
  }

  // Get current subscription
  const subscription = await prisma.subscription.findUnique({
    where: { condominiumId: administrator.condominiumId },
    include: { plan: true },
  });

  if (!subscription) {
    redirect('/admin/billing?error=no_subscription');
  }

  // Get all active plans with Stripe integration configured
  const allPlans = await prisma.subscriptionPlan.findMany({
    where: {
      isActive: true,
      // Only include plans that have at least one Stripe Price ID configured
      OR: [
        { stripeMonthlyPriceId: { not: null } },
        { stripeSemiannualPriceId: { not: null } },
        { stripeAnnualPriceId: { not: null } },
      ],
    },
    orderBy: { displayOrder: 'asc' },
  });

  return (
    <DashboardEntrance className="pb-20 pt-16 lg:pt-0">
      <DashboardEntranceItem className="px-6 md:px-1">
        {/* Header */}
        <div className="mb-8 space-y-2">
          <div className="flex items-center gap-3 text-blue-600">
            <TrendingUp className="h-8 w-8" />
            <h1 className="text-3xl md:text-4xl font-black tracking-tight">
              Upgrade de Plano
            </h1>
          </div>
          <p className="text-slate-500 font-bold text-sm md:text-base uppercase tracking-widest">
            Escolha o plano ideal para expandir seu condomínio
          </p>
        </div>

        {/* Upgrade Flow Client Component */}
        <UpgradeFlow
          currentSubscription={{
            id: subscription.id,
            planId: subscription.planId,
            planName: subscription.plan.name,
            currentPlan: {
              id: subscription.plan.id,
              name: subscription.plan.name,
              monthlyPrice: subscription.plan.monthlyPrice,
              annualPrice: subscription.plan.annualPrice,
              maxApartments: subscription.plan.maxApartments,
              maxAdmins: subscription.plan.maxAdmins,
              features: subscription.plan.features,
            },
            billingPeriod: subscription.billingPeriod as 'monthly' | 'annual',
            currentPeriodEnd: subscription.currentPeriodEnd!,
          }}
          availablePlans={allPlans.map((plan) => ({
            id: plan.id,
            name: plan.name,
            monthlyPrice: plan.monthlyPrice,
            annualPrice: plan.annualPrice,
            maxApartments: plan.maxApartments,
            maxAdmins: plan.maxAdmins,
            features: plan.features,
          }))}
        />
      </DashboardEntranceItem>
    </DashboardEntrance>
  );
}
