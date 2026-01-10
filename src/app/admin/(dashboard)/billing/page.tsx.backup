import { createTenantPrisma, prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { CreditCard } from 'lucide-react';
import { DashboardEntrance, DashboardEntranceItem } from '@/components/shared/DashboardEntrance';
import { SubscriptionCard } from '@/components/admin/billing/SubscriptionCard';
import { InvoicesTable } from '@/components/admin/billing/InvoicesTable';
import { UsageCard } from '@/components/admin/billing/UsageCard';
import { UsageDashboard } from '@/components/admin/billing/UsageDashboard';
import { TrialCountdown } from '@/components/admin/billing/TrialCountdown';
import { UpgradeSectionClient } from '@/components/admin/billing/UpgradeSectionClient';

export default async function BillingPage() {
  // Authenticate user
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
      condominium: {
        select: {
          name: true,
        }
      }
    },
  });

  if (!administrator) {
    redirect('/admin/login?error=no_profile');
  }

  const condominiumId = administrator.condominiumId;

  // Fetch subscription data
  const subscription = await prisma.subscription.findUnique({
    where: { condominiumId },
    include: {
      plan: true,
    },
  });

  // Fetch all active plans for upgrade comparison
  const allPlans = await prisma.subscriptionPlan.findMany({
    where: { isActive: true },
    orderBy: { monthlyPrice: 'asc' },
  });

  // Fetch invoices through subscription
  const invoices = subscription
    ? await prisma.invoice.findMany({
        where: { subscriptionId: subscription.id },
        orderBy: { issuedAt: 'desc' },
        take: 10,
      })
    : [];

  // Fetch usage data
  const usageHistory = subscription
    ? await prisma.usageHistory.findFirst({
        where: { subscriptionId: subscription.id },
        orderBy: { recordedAt: 'desc' },
      })
    : null;

  // Count current usage
  const db = createTenantPrisma(condominiumId);
  const [apartmentCount, adminCount] = await Promise.all([
    db.apartment.count(),
    prisma.administrator.count({ where: { condominiumId } }),
  ]);

  // Count deliveries this month (if plan has limit)
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const deliveryCount = await db.delivery.count({
    where: {
      createdAt: {
        gte: startOfMonth,
      },
    },
  });

  const isTrialStatus = subscription?.status === 'TRIAL';
  const showTrialCountdown = isTrialStatus && subscription?.currentPeriodEnd;

  return (
    <DashboardEntrance className="space-y-8 md:space-y-10 pb-20 pt-16 lg:pt-0">
      {/* Header */}
      <DashboardEntranceItem className="flex flex-col gap-2 px-6 md:px-1">
        <div className="flex items-center gap-3 text-blue-600">
          <CreditCard className="h-8 w-8" />
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">
            Assinatura & Cobrança
          </h1>
        </div>
        <p className="text-slate-500 font-bold text-sm md:text-base uppercase tracking-widest">
          Gerencie sua assinatura e histórico de pagamentos
        </p>
      </DashboardEntranceItem>

      {/* Trial Countdown - Full Width */}
      {showTrialCountdown && subscription && (
        <DashboardEntranceItem className="px-6 md:px-1">
          <TrialCountdown
            trialEndDate={subscription.currentPeriodEnd!}
            planName={subscription.plan.name}
          />
        </DashboardEntranceItem>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10">
        {/* Left Column - Subscription Info */}
        <DashboardEntranceItem className="lg:col-span-8 space-y-8">
          {/* Subscription Card */}
          <SubscriptionCard
            subscription={subscription}
            condominiumName={administrator.condominium.name}
          />

          {/* Enhanced Usage Dashboard */}
          {subscription && (
            <UsageDashboard
              planName={subscription.plan.name}
              metrics={{
                apartments: {
                  current: apartmentCount,
                  limit: subscription.plan.maxApartments,
                },
                admins: {
                  current: adminCount,
                  limit: subscription.plan.maxAdmins,
                },
                deliveries: subscription.plan.maxDeliveriesPerMonth > 0 ? {
                  current: deliveryCount,
                  limit: subscription.plan.maxDeliveriesPerMonth,
                } : undefined,
              }}
              billingPeriod={subscription.billingPeriod}
              renewalDate={subscription.renewalDate}
            />
          )}

          {/* Upgrade Section */}
          {subscription && (
            <UpgradeSectionClient
              currentSubscription={{
                planId: subscription.planId,
                planName: subscription.plan.name,
                billingPeriod: subscription.billingPeriod as 'monthly' | 'semiannual' | 'annual',
                status: subscription.status,
              }}
              plans={allPlans.map((plan) => ({
                id: plan.id,
                name: plan.name,
                description: plan.description || '',
                monthlyPrice: plan.monthlyPrice,
                semiannualPrice: plan.semiannualPrice,
                annualPrice: plan.annualPrice,
                maxApartments: plan.maxApartments,
                maxAdmins: plan.maxAdmins,
                features: plan.features,
                isActive: plan.isActive,
              }))}
            />
          )}

          {/* Invoices Table */}
          <InvoicesTable invoices={invoices} />
        </DashboardEntranceItem>

        {/* Right Column - Quick Stats */}
        <DashboardEntranceItem className="lg:col-span-4 space-y-8">
          {/* Legacy Usage Card (kept for compatibility) */}
          <UsageCard
            planName={subscription?.plan.name || 'Basic'}
            maxApartments={subscription?.plan.maxApartments || 50}
            maxAdmins={subscription?.plan.maxAdmins || 2}
            apartmentCount={apartmentCount}
            adminCount={adminCount}
          />
        </DashboardEntranceItem>
      </div>
    </DashboardEntrance>
  );
}
