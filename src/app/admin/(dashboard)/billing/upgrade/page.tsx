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

  // Get current subscription (may be null for first-time users)
  const subscription = await prisma.subscription.findUnique({
    where: { condominiumId: administrator.condominiumId },
    include: { plan: true },
  });

  // Fetch plans with real-time Stripe prices
  type PlanData = {
    id: string;
    name: string;
    monthlyPrice: number;
    semiannualPrice: number;
    annualPrice: number;
    maxApartments: number;
    maxAdmins: number;
    features: string[];
  };

  let allPlans: PlanData[] = [];
  try {
    // Try to fetch from Stripe API endpoint (includes real-time prices)
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/admin/billing/plans`, {
      cache: 'no-store',
      headers: {
        Cookie: (await import('next/headers')).headers().get('cookie') || '',
      },
    });

    if (response.ok) {
      const data = await response.json();
      allPlans = data.plans;
    } else {
      throw new Error('Failed to fetch from Stripe API');
    }
  } catch (error) {
    console.error('Error fetching Stripe prices, falling back to database:', error);
    // Fallback to database prices if Stripe API fails
    const dbPlans = await prisma.subscriptionPlan.findMany({
      where: {
        isActive: true,
        OR: [
          { stripeMonthlyPriceId: { not: null } },
          { stripeSemiannualPriceId: { not: null } },
          { stripeAnnualPriceId: { not: null } },
        ],
      },
      orderBy: { displayOrder: 'asc' },
    });

    allPlans = dbPlans.map(plan => ({
      id: plan.id,
      name: plan.name,
      monthlyPrice: plan.monthlyPrice,
      semiannualPrice: plan.semiannualPrice || plan.monthlyPrice * 6,
      annualPrice: plan.annualPrice,
      maxApartments: plan.maxApartments,
      maxAdmins: plan.maxAdmins,
      features: plan.features,
    }));
  }

  return (
    <DashboardEntrance className="pb-20 pt-16 lg:pt-0">
      <DashboardEntranceItem className="px-6 md:px-1">
        {/* Header */}
        <div className="mb-8 space-y-2">
          <div className="flex items-center gap-3 text-blue-600">
            <TrendingUp className="h-8 w-8" />
            <h1 className="text-3xl md:text-4xl font-black tracking-tight">
              {subscription ? 'Upgrade de Plano' : 'Escolha seu Plano'}
            </h1>
          </div>
          <p className="text-slate-500 font-bold text-sm md:text-base uppercase tracking-widest">
            {subscription
              ? 'Escolha o plano ideal para expandir seu condomínio'
              : 'Selecione o plano perfeito para começar'}
          </p>
        </div>

        {/* Upgrade Flow Client Component */}
        <UpgradeFlow
          currentSubscription={subscription ? {
            id: subscription.id,
            planId: subscription.planId,
            planName: subscription.plan.name,
            status: subscription.status,
            currentPlan: {
              id: subscription.plan.id,
              name: subscription.plan.name,
              monthlyPrice: subscription.plan.monthlyPrice,
              semiannualPrice: subscription.plan.semiannualPrice || subscription.plan.monthlyPrice * 6,
              annualPrice: subscription.plan.annualPrice,
              maxApartments: subscription.plan.maxApartments,
              maxAdmins: subscription.plan.maxAdmins,
              features: subscription.plan.features,
            },
            billingPeriod: subscription.billingPeriod as 'monthly' | 'semiannual' | 'annual',
            currentPeriodEnd: subscription.currentPeriodEnd!,
          } : null}
          availablePlans={allPlans.map((plan) => ({
            id: plan.id,
            name: plan.name,
            monthlyPrice: plan.monthlyPrice,
            semiannualPrice: plan.semiannualPrice,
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
