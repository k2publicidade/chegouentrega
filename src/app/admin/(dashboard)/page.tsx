import { createTenantPrisma, prisma } from '@/lib/prisma';
import { StatsCard } from '@/components/admin/StatsCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Chart } from '@/components/shared/Chart';
import { formatDateBR, formatApartment } from '@/lib/utils';
import { StatusBadge } from '@/components/shared/StatusBadge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Package,
  Clock,
  CheckCircle2,
  TrendingUp,
  Calendar,
  Plus
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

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

  // Fetch stats
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Get last 7 days for charts
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (6 - i));
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  });

  // Fetch all deliveries for stats calculation (avoid parallel count queries)
  const allDeliveries = await db.delivery.findMany({
    select: {
      id: true,
      status: true,
      arrivalDate: true,
      apartment: true,
      trackingNumber: true,
    },
  });

  // Calculate stats from fetched data
  const total = allDeliveries.length;
  const pending = allDeliveries.filter(d => d.status === 'PENDING').length;
  const delivered = allDeliveries.filter(d => d.status === 'DELIVERED').length;
  const pickedUp = allDeliveries.filter(d => d.status === 'PICKED_UP').length;
  const todayCount = allDeliveries.filter(d => d.arrivalDate >= startOfToday).length;

  // Get recent deliveries for display
  const recentDeliveries = allDeliveries
    .sort((a, b) => b.arrivalDate.getTime() - a.arrivalDate.getTime())
    .slice(0, 10);

  // Calculate deliveries by day
  const deliveriesByDay = last7Days.map(day => {
    const nextDay = new Date(day);
    nextDay.setDate(nextDay.getDate() + 1);
    const count = allDeliveries.filter(d =>
      d.arrivalDate >= day && d.arrivalDate < nextDay
    ).length;
    return {
      name: day.toLocaleDateString('pt-BR', { weekday: 'short' }),
      value: count,
    };
  });

  // Generate chart data for each stat card
  const generateMockTrend = (baseValue: number) => {
    return Array.from({ length: 7 }, (_, i) => ({
      name: `D${i + 1}`,
      value: Math.max(0, baseValue + Math.floor(Math.random() * 20 - 10)),
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Visão geral do gerenciamento de entregas
          </p>
        </div>
        <Link href="/admin/deliveries/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Nova Entrega
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total de Entregas"
          value={total}
          icon={<Package className="h-4 w-4" />}
          trend={{
            value: 12,
            label: '+12% vs mês anterior',
            isPositive: true,
          }}
          chartData={generateMockTrend(total)}
          className="animate-slide-up"
        />
        <StatsCard
          title="Pendentes"
          value={pending}
          icon={<Clock className="h-4 w-4" />}
          trend={{
            value: 8,
            label: '+8% vs semana anterior',
            isPositive: true,
          }}
          chartData={generateMockTrend(pending)}
          chartColor="hsl(var(--chart-2))"
          className="animate-slide-up [animation-delay:100ms]"
        />
        <StatsCard
          title="Entregues Hoje"
          value={todayCount}
          icon={<TrendingUp className="h-4 w-4" />}
          trend={{
            value: 5,
            label: '+5% vs ontem',
            isPositive: true,
          }}
          chartData={generateMockTrend(todayCount)}
          chartColor="hsl(var(--chart-3))"
          className="animate-slide-up [animation-delay:200ms]"
        />
        <StatsCard
          title="Retiradas"
          value={pickedUp}
          icon={<CheckCircle2 className="h-4 w-4" />}
          trend={{
            value: 15,
            label: '+15% vs mês anterior',
            isPositive: true,
          }}
          chartData={generateMockTrend(pickedUp)}
          chartColor="hsl(var(--chart-4))"
          className="animate-slide-up [animation-delay:300ms]"
        />
      </div>

      {/* Deliveries Chart */}
      <Card className="transition-smooth hover:shadow-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Entregas dos Últimos 7 Dias</CardTitle>
              <CardDescription>
                Tendência de entregas recebidas
              </CardDescription>
            </div>
            <Calendar className="h-5 w-5 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          <Chart
            data={deliveriesByDay}
            type="area"
            height={250}
            color="hsl(var(--primary))"
            gradient={true}
            showGrid={true}
          />
        </CardContent>
      </Card>

      {/* Recent Deliveries and Quick Actions Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Deliveries - 2/3 width */}
        <Card className="lg:col-span-2 transition-smooth hover:shadow-md">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Entregas Recentes</CardTitle>
                <CardDescription>
                  Últimas 10 entregas registradas no sistema
                </CardDescription>
              </div>
              <Link href="/admin/deliveries">
                <Button variant="outline" size="sm">
                  Ver todas
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentDeliveries.length === 0 ? (
              <div className="text-center py-12">
                <Package className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
                <p className="text-sm text-muted-foreground">
                  Nenhuma entrega registrada ainda.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentDeliveries.map((delivery, index) => (
                  <div
                    key={delivery.id}
                    className="flex items-center justify-between border-b border-border/50 last:border-0 pb-3 last:pb-0 animate-slide-left"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium">
                        {delivery.trackingNumber}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatApartment(
                          delivery.apartment.number,
                          delivery.apartment.block
                        )}
                        {delivery.apartment.residentName && (
                          <> • {delivery.apartment.residentName}</>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground">
                        {formatDateBR(delivery.arrivalDate)}
                      </span>
                      <StatusBadge status={delivery.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions - 1/3 width */}
        <div className="space-y-4">
          <Card className="transition-smooth hover:shadow-md hover-lift">
            <CardHeader>
              <CardTitle className="text-base">Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/admin/deliveries/new">
                <Button className="w-full gap-2">
                  <Plus className="h-4 w-4" />
                  Nova Entrega
                </Button>
              </Link>
              <Link href="/admin/apartments">
                <Button variant="outline" className="w-full">
                  Gerenciar Apartamentos
                </Button>
              </Link>
              <Link href="/admin/deliveries">
                <Button variant="outline" className="w-full">
                  Ver Todas Entregas
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="transition-smooth hover:shadow-md bg-primary/5 border-primary/20">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-primary">
                  <TrendingUp className="h-5 w-5" />
                  <span className="text-sm font-semibold">Status do Sistema</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Sistema operando normalmente
                </p>
                <div className="pt-2">
                  <div className="text-2xl font-bold">{total}</div>
                  <p className="text-xs text-muted-foreground">
                    entregas no total
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
