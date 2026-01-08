import { createTenantPrisma, prisma } from '@/lib/prisma';
import { StatsCard } from '@/components/admin/StatsCard';
import { formatDateBR } from '@/lib/utils';
import Link from 'next/link';
import {
  Package,
  Clock,
  TrendingUp,
  Users,
  Plus,
  LayoutDashboard,
  Building2,
  CreditCard,
  Sparkles,
} from 'lucide-react';
import { AdminDashboardRealTime } from '@/components/admin/AdminDashboardRealTime';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { DashboardEntrance, DashboardEntranceItem } from '@/components/shared/DashboardEntrance';
import { SupportCard } from '@/components/admin/SupportCard';
import { ChatWidget } from '@/components/chat';
import { TrialCountdown } from '@/components/admin/billing/TrialCountdown';
import { UpgradePrompt } from '@/components/admin/billing/UpgradePrompt';
import { FirstLoginModal } from '@/components/admin/billing/FirstLoginModal';

export default async function AdminDashboardPage() {
  // Get authenticated user from Supabase
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  // Get admin data to find condominiumId
  const administrator = await prisma.administrator.findUnique({
    where: { authUserId: user.id },
    select: { condominiumId: true },
  });

  if (!administrator) {
    redirect('/admin/login?error=no_profile');
  }

  const condominiumId = administrator.condominiumId;
  const db = createTenantPrisma(condominiumId);

  // Fetch subscription to check for trial
  const subscription = await prisma.subscription.findUnique({
    where: { condominiumId },
    include: { plan: true },
  });

  // Fetch stats essentials
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // Fetch all deliveries for stats calculation
  const allDeliveries = await db.delivery.findMany({
    select: {
      id: true,
      status: true,
      arrivalDate: true,
      apartment: true,
      trackingNumber: true,
    },
    orderBy: {
      arrivalDate: 'desc'
    }
  });

  // Calculate stats
  const total = allDeliveries.length;
  const pending = allDeliveries.filter(d => d.status === 'PENDING').length;
  const delivered = allDeliveries.filter(d => d.status === 'DELIVERED').length;
  const todayCount = allDeliveries.filter(d => d.arrivalDate >= startOfToday).length;
  const monthCount = allDeliveries.filter(d => d.arrivalDate >= startOfMonth).length;

  // Get recent deliveries for display
  const recentDeliveries = allDeliveries.slice(0, 10);

  // Calculate upgrade prompt parameters
  const planLimit = subscription?.plan.maxDeliveriesPerMonth;
  const isNearLimit = planLimit && planLimit > 0 ? monthCount >= planLimit * 0.75 : false;

  return (
    <DashboardEntrance className="space-y-8 md:space-y-10 pb-20 pt-16 lg:pt-0">
      {/* Welcome Header */}
      <DashboardEntranceItem className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-6 md:px-1">
        <div className="space-y-1.5">
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            Olá, <span className="text-gradient">Admin</span>
          </h1>
          <p className="text-slate-500 font-bold text-sm md:text-base uppercase tracking-widest">
            Visão Geral do Condomínio
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="h-10 px-4 bg-white border border-slate-100 rounded-xl flex items-center gap-2 shadow-soft">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs font-black text-slate-600 uppercase tracking-wider">Sistema Online</span>
          </div>
        </div>
      </DashboardEntranceItem>

      {/* Trial Countdown - Show if on trial */}
      {subscription?.status === 'TRIAL' && subscription.currentPeriodEnd && (
        <DashboardEntranceItem className="px-6 md:px-1">
          <TrialCountdown
            trialEndDate={subscription.currentPeriodEnd}
            planName={subscription.plan.name}
          />
        </DashboardEntranceItem>
      )}

      {/* Upgrade Prompt - Show if on active subscription (not trial) */}
      {subscription && subscription.status === 'ACTIVE' && (
        <DashboardEntranceItem className="px-6 md:px-1">
          <UpgradePrompt
            planName={subscription.plan.name}
            deliveryCount={monthCount}
            planLimit={planLimit ?? undefined}
            isNearLimit={isNearLimit}
          />
        </DashboardEntranceItem>
      )}

      {/* Stats Grid - Responsive */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
        <StatsCard
          title="Total de Entregas"
          value={total}
          icon={<Package className="h-6 w-6" />}
          description="Volume total processado"
        />
        <StatsCard
          title="Pendentes"
          value={pending}
          icon={<Clock className="h-6 w-6" />}
          description="Aguardando retirada"
          variant="warning"
        />
        <StatsCard
          title="Entregues Hoje"
          value={todayCount}
          icon={<TrendingUp className="h-6 w-6" />}
          description="Processadas nas últimas 24h"
          trend={{ value: 8, isUp: true }}
        />
        <StatsCard
          title="Moradores"
          value={42} // Placeholder for now
          icon={<Users className="h-6 w-6" />}
          description="Cadastrados no sistema"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10">
        {/* Main Content Area */}
        <DashboardEntranceItem className="lg:col-span-8 space-y-8 md:space-y-10">
          {/* Real-time Dashboard Component */}
          <div className="bg-white border border-slate-100 shadow-premium rounded-[2.5rem] overflow-hidden">
            <div className="p-6 md:p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
              <h2 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-3">
                <LayoutDashboard className="h-6 w-6 text-blue-600" />
                Atividade Recente
              </h2>
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                <div className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                Sincronizado
              </div>
            </div>
            <div className="p-4 md:p-8">
              <AdminDashboardRealTime initialDeliveries={recentDeliveries} />
            </div>
          </div>
        </DashboardEntranceItem>

        {/* Sidebar / Secondary Content */}
        <DashboardEntranceItem className="lg:col-span-4 space-y-8">
          {/* Quick Actions */}
          <section className="space-y-6">
            <h3 className="text-lg font-black text-slate-900 px-1 uppercase tracking-widest text-xs">Ações Rápidas</h3>
            <div className="grid grid-cols-1 gap-4">
              <Link href="/admin/deliveries/new" className="group">
                <div className="p-6 bg-blue-600 rounded-[2rem] shadow-uplift shadow-blue-200 hover:bg-blue-700 transition-all flex items-center gap-4 tap-feedback">
                  <div className="h-12 w-12 bg-white/20 rounded-2xl flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                    <Plus className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-black text-white text-lg">Nova Entrega</p>
                    <p className="text-blue-100 text-xs font-bold uppercase tracking-widest">Registrar Volume</p>
                  </div>
                </div>
              </Link>

              {/* Billing/Plans Button - Highlighted */}
              <Link href="/admin/billing" className="group">
                <div className="p-6 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-[2rem] shadow-uplift shadow-purple-200 hover:from-purple-700 hover:to-indigo-700 transition-all flex items-center gap-4 tap-feedback relative overflow-hidden">
                  {/* Sparkle effect */}
                  <div className="absolute top-2 right-2 opacity-50">
                    <Sparkles className="h-5 w-5 text-yellow-300" />
                  </div>
                  <div className="h-12 w-12 bg-white/20 rounded-2xl flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                    <CreditCard className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-black text-white text-lg">Planos e Cobrança</p>
                    <p className="text-purple-100 text-xs font-bold uppercase tracking-widest">
                      {subscription?.status === 'TRIAL' ? 'Ver Planos Premium' : 'Gerenciar Assinatura'}
                    </p>
                  </div>
                </div>
              </Link>

              <div className="grid grid-cols-2 gap-4">
                <Link href="/admin/apartments" className="p-5 bg-white border border-slate-100 rounded-[2rem] shadow-soft hover:shadow-premium transition-all text-center tap-feedback">
                  <Building2 className="h-6 w-6 text-slate-400 mx-auto mb-2" />
                  <p className="font-bold text-slate-700 text-xs">Apartamentos</p>
                </Link>
                <Link href="/admin/deliveries" className="p-5 bg-white border border-slate-100 rounded-[2rem] shadow-soft hover:shadow-premium transition-all text-center tap-feedback">
                  <Package className="h-6 w-6 text-slate-400 mx-auto mb-2" />
                  <p className="font-bold text-slate-700 text-xs">Histórico</p>
                </Link>
              </div>
            </div>
          </section>

          {/* System Info Card */}
          <SupportCard />
        </DashboardEntranceItem>
      </div>

      {/* Chat Widget */}
      <ChatWidget />

      {/* First Login Modal - Show only on trial */}
      {subscription?.status === 'TRIAL' && subscription.currentPeriodEnd && (
        <FirstLoginModal
          planName={subscription.plan.name}
          trialEndDate={subscription.currentPeriodEnd}
        />
      )}
    </DashboardEntrance>
  );
}
