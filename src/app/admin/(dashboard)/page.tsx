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
import { AdminDashboardRealTime } from '@/components/admin/AdminDashboardRealTime';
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

      <AdminDashboardRealTime
        initialStats={{
          total,
          pending,
          delivered,
          pickedUp,
          todayCount,
          deliveriesByDay
        }}
        initialRecentDeliveries={recentDeliveries}
      />

      {/* Quick Actions Grid */}
      <div className="grid gap-6 lg:grid-cols-3 mt-6">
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
