import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowUpRight, Building2, PackagePlus } from 'lucide-react';
import { getAdminProfile } from '@/lib/admin-auth';
import { createTenantPrisma, prisma } from '@/lib/prisma';
import { DashboardEntrance, DashboardEntranceItem } from '@/components/shared/DashboardEntrance';
import { AdminDashboardRealTime } from '@/components/admin/AdminDashboardRealTime';
import { ChatWidget } from '@/components/chat';
import { UpgradePrompt } from '@/components/admin/billing/UpgradePrompt';
import { ctaPrimary, ctaGhost } from '@/components/landing/styles';

export default async function AdminDashboardPage() {
  const admin = await getAdminProfile();
  if (!admin?.active) redirect('/admin/login');
  const { condominiumId } = admin;
  const db = createTenantPrisma(condominiumId);
  const now = new Date();
  const date = now.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
  const today = new Date(date + 'T00:00:00-03:00');
  const month = new Date(date.slice(0, 7) + '-01T00:00:00-03:00');
  const [building, units, pending, arrivals, pickups, monthly, recent] = await Promise.all([
    prisma.condominium.findUniqueOrThrow({
      where: { id: condominiumId },
      select: { name: true, subscription: { include: { plan: true } } },
    }),
    db.apartment.count({ where: { active: true } }),
    db.delivery.count({ where: { status: { not: 'PICKED_UP' } } }),
    db.delivery.count({ where: { createdAt: { gte: today } } }),
    db.delivery.count({ where: { status: 'PICKED_UP', deliveryDate: { gte: today } } }),
    db.delivery.count({ where: { createdAt: { gte: month } } }),
    db.delivery.findMany({
      orderBy: [{ arrivalDate: 'desc' }, { createdAt: 'desc' }], take: 10,
      select: {
        id: true, status: true, trackingNumber: true, arrivalDate: true, arrivalTime: true,
        apartment: { select: { number: true, block: true } },
      },
    }),
  ]);
  const sub = building.subscription;
  const limit = sub?.plan.maxDeliveriesPerMonth;
  const metrics = [
    ['Aguardando retirada', pending, '/admin/deliveries'],
    ['Registradas hoje', arrivals, '/admin/deliveries'],
    ['Retiradas hoje', pickups, '/admin/deliveries'],
    ['Apartamentos ativos', units, '/admin/apartments'],
  ] as const;
  return (
    <DashboardEntrance className="mx-auto max-w-6xl space-y-6 pb-14 lg:pt-5">
      <DashboardEntranceItem className="flex flex-wrap items-end justify-between gap-5">
        <div className="min-w-0">
          <p className="mb-2 font-mono text-xs text-slate-600">Portaria · {now.toLocaleDateString('pt-BR', {timeZone:'America/Sao_Paulo', dateStyle:'long'})}</p>
          <h1 className="break-words font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">{building.name}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link className={units ? ctaGhost : ctaPrimary} href="/admin/apartments/new"><Building2 size={18}/>Novo apartamento</Link>
          {units > 0 && <Link className={ctaPrimary} href="/admin/deliveries/new"><PackagePlus size={18}/>Nova entrega</Link>}
        </div>
      </DashboardEntranceItem>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {metrics.map(([label, value, href], i) => (
          <DashboardEntranceItem key={label}>
            <Link href={href} className={'group flex h-full flex-col justify-between gap-5 rounded-2xl border p-4 shadow-sm transition duration-200 motion-safe:hover:-translate-y-1 hover:shadow-md sm:p-5 ' +
              (i === 0 ? 'border-blue-700 bg-blue-700 text-white' : 'border-line bg-white text-ink')}>
              <span className="flex items-start justify-between gap-1 text-sm font-medium">{label}<ArrowUpRight className="shrink-0 opacity-70 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" size={16}/></span>
              <span className="font-display text-4xl font-semibold tabular-nums">{value}</span>
            </Link>
          </DashboardEntranceItem>
        ))}
      </div>
      {units === 0 && <DashboardEntranceItem className="rounded-2xl border border-blue-100 bg-blue-50 p-5 text-blue-950">
        <h2 className="font-display text-xl font-semibold">Cadastre o primeiro apartamento</h2>
        <p className="mt-1 text-sm">Informe o número e o bloco. Ao salvar, você recebe o código de acesso do morador e já pode registrar a primeira encomenda.</p>
      </DashboardEntranceItem>}
      <DashboardEntranceItem className="rounded-2xl border border-line bg-white p-4 shadow-sm md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">Últimas entregas</h2>
          <Link className="text-sm font-medium text-blue-700 hover:underline" href="/admin/deliveries">Ver histórico</Link>
        </div>
        <AdminDashboardRealTime initialDeliveries={recent} />
      </DashboardEntranceItem>
      {sub?.status === 'TRIAL' && sub.currentPeriodEnd && <Link href="/admin/billing" className="block text-sm text-slate-600 hover:underline">
        Plano {sub.plan.name} · Teste até {sub.currentPeriodEnd.toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'})} · Ver assinatura
      </Link>}
      {sub?.status === 'ACTIVE' && limit && limit > 0 && monthly >= limit * .75 ?
        <UpgradePrompt planName={sub.plan.name} deliveryCount={monthly} planLimit={limit} isNearLimit /> : null}
      <div className="hidden lg:block"><ChatWidget/></div>
    </DashboardEntrance>
  );
}
