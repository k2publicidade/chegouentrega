import { createTenantPrisma, prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { DashboardEntrance, DashboardEntranceItem } from '@/components/shared/DashboardEntrance';
import { BillingClientWrapper } from '@/components/admin/billing/BillingClientWrapper';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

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

  return (
    <BillingClientWrapper subscription={subscription}>
      <DashboardEntrance className="space-y-8 md:space-y-10 pb-20 pt-16 lg:pt-0">
        {/* Header */}
        <DashboardEntranceItem className="flex flex-col gap-2 px-6 md:px-1">
          <div className="flex items-center gap-3 text-blue-600">
            <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center">
              💳
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight">
              Assinatura & Cobrança
            </h1>
          </div>
          <p className="text-slate-500 font-bold text-sm md:text-base uppercase tracking-widest">
            Gerencie sua assinatura e histórico de pagamentos
          </p>
        </DashboardEntranceItem>

        {/* Trial Countdown - Full Width */}
        {subscription && subscription.status === 'TRIAL' && subscription.currentPeriodEnd && (
          <DashboardEntranceItem className="px-6 md:px-1">
            <div className="rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg">Período de Trial</h3>
                  <p className="text-blue-100 mt-1">
                    Seu trial expira em: {subscription.currentPeriodEnd.toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                {!subscription.stripeCustomerId && (
                  <div className="text-right">
                    <p className="text-yellow-300 font-semibold">⚠️ Pagamento Pendente</p>
                    <p className="text-blue-100 text-sm">Configure seu cartão</p>
                  </div>
                )}
              </div>
            </div>
          </DashboardEntranceItem>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10">
          {/* Left Column - Subscription Info */}
          <DashboardEntranceItem className="lg:col-span-8 space-y-8">
            {/* Subscription Card */}
            {subscription && (
              <div className="rounded-lg border border-slate-200 bg-white p-6">
                <h3 className="font-semibold text-lg mb-4">Detalhes da Assinatura</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Plano:</span>
                    <span className="font-semibold">{subscription.plan.name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Status:</span>
                    <span className={`font-semibold ${subscription.status === 'TRIAL' ? 'text-blue-600' : 'text-green-600'}`}>
                      {subscription.status === 'TRIAL' ? 'Trial Gratuito' : 'Ativo'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Período:</span>
                    <span className="font-semibold capitalize">
                      {subscription.billingPeriod === 'monthly' ? 'Mensal' : 
                       subscription.billingPeriod === 'semiannual' ? 'Semestral' : 'Anual'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Próxima Cobrança:</span>
                    <span className="font-semibold">
                      {subscription.renewalDate.toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  {subscription.stripeCustomerId ? (
                    <div className="flex justify-between items-center text-green-600">
                      <span className="text-green-700">Pagamento:</span>
                      <span className="font-semibold">✓ Configurado</span>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center text-orange-600">
                      <span className="text-orange-700">Pagamento:</span>
                      <span className="font-semibold">⚠️ Pendente</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Upgrade Section */}
            {subscription && (
              <div className="rounded-lg border border-slate-200 bg-white p-6">
                <h3 className="font-semibold text-lg mb-4">Fazer Upgrade de Plano</h3>
                <p className="text-slate-600 mb-4">
                  Escolha um plano com mais recursos para seu condomínio
                </p>
                <a
                  href="#plans"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Ver Opções de Upgrade
                  <span>→</span>
                </a>
              </div>
            )}

            {/* Invoices Table */}
            {invoices.length > 0 && (
              <div className="rounded-lg border border-slate-200 bg-white p-6">
                <h3 className="font-semibold text-lg mb-4">Histórico de Faturas</h3>
                <div className="space-y-2">
                  {invoices.map((invoice) => (
                    <div key={invoice.id} className="flex justify-between items-center p-3 bg-slate-50 rounded">
                      <div>
                        <p className="font-medium">{invoice.invoiceNumber}</p>
                        <p className="text-sm text-slate-600">
                          {invoice.issuedAt.toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">
                          R$ {invoice.totalAmount.toFixed(2)}
                        </p>
                        <span className={`text-xs font-medium px-2 py-1 rounded ${
                          invoice.status === 'PAID' ? 'bg-green-100 text-green-800' :
                          invoice.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                          invoice.status === 'FAILED' ? 'bg-red-100 text-red-800' :
                          'bg-slate-100 text-slate-800'
                        }`}>
                          {invoice.status === 'PAID' ? 'Pago' :
                           invoice.status === 'PENDING' ? 'Pendente' :
                           invoice.status === 'FAILED' ? 'Falhou' : invoice.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </DashboardEntranceItem>

          {/* Right Column - Usage Stats */}
          <DashboardEntranceItem className="lg:col-span-4 space-y-8">
            {subscription && (
              <>
                {/* Usage Card */}
                <div className="rounded-lg border border-slate-200 bg-white p-6">
                  <h3 className="font-semibold text-lg mb-4">Uso Atual</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-600">Apartamentos</span>
                        <span className="font-medium">{apartmentCount} / {subscription.plan.maxApartments}</span>
                      </div>
                      <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full transition-all"
                          style={{ width: `${Math.min(100, (apartmentCount / subscription.plan.maxApartments) * 100)}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-600">Administradores</span>
                        <span className="font-medium">{adminCount} / {subscription.plan.maxAdmins}</span>
                      </div>
                      <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-600 rounded-full transition-all"
                          style={{ width: `${Math.min(100, (adminCount / subscription.plan.maxAdmins) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="rounded-lg border border-slate-200 bg-white p-6">
                  <h3 className="font-semibold text-lg mb-4">Ações Rápidas</h3>
                  <div className="space-y-2">
                    {subscription.stripeCustomerId ? (
                      <button className="w-full px-4 py-3 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 transition-colors">
                        Gerenciar Método de Pagamento
                      </button>
                    ) : (
                      <button
                        onClick={() => window.location.reload()}
                        className="w-full px-4 py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors"
                      >
                        Configurar Pagamento
                      </button>
                    )}
                    <button className="w-full px-4 py-3 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 transition-colors">
                      Ver Todos os Planos
                    </button>
                  </div>
                </div>
              </>
            )}
          </DashboardEntranceItem>
        </div>
      </DashboardEntrance>
    </BillingClientWrapper>
  );
}
