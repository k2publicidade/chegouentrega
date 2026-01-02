import { headers } from 'next/headers';
import { createTenantPrisma } from '@/lib/prisma';
import { StatsCard } from '@/components/admin/StatsCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDateBR, formatApartment } from '@/lib/utils';
import { StatusBadge } from '@/components/shared/StatusBadge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default async function AdminDashboardPage() {
  const headersList = headers();
  const condominiumId = headersList.get('x-condominium-id');

  if (!condominiumId) {
    return <div>Unauthorized</div>;
  }

  const db = createTenantPrisma(condominiumId);

  // Fetch stats
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [total, pending, delivered, pickedUp, todayCount, recentDeliveries] = await Promise.all([
    db.delivery.count(),
    db.delivery.count({ where: { status: 'PENDING' } }),
    db.delivery.count({ where: { status: 'DELIVERED' } }),
    db.delivery.count({ where: { status: 'PICKED_UP' } }),
    db.delivery.count({ where: { arrivalDate: { gte: startOfToday } } }),
    db.delivery.findMany({
      take: 10,
      orderBy: { arrivalDate: 'desc' },
      include: { apartment: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Visão geral do gerenciamento de entregas
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total de Entregas"
          value={total}
          icon="📦"
          description="Todas as entregas registradas"
        />
        <StatsCard
          title="Pendentes"
          value={pending}
          icon="⏳"
          description="Aguardando retirada"
        />
        <StatsCard
          title="Entregues"
          value={delivered}
          icon="📬"
          description="Prontas para retirada"
        />
        <StatsCard
          title="Retiradas"
          value={pickedUp}
          icon="✅"
          description="Concluídas"
        />
      </div>

      {/* Recent Deliveries */}
      <Card>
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
            <p className="text-sm text-muted-foreground text-center py-8">
              Nenhuma entrega registrada ainda.
            </p>
          ) : (
            <div className="space-y-4">
              {recentDeliveries.map((delivery) => (
                <div
                  key={delivery.id}
                  className="flex items-center justify-between border-b border-border last:border-0 pb-4 last:pb-0"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium">
                      {delivery.trackingNumber}
                    </p>
                    <p className="text-sm text-muted-foreground">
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
                    <span className="text-sm text-muted-foreground">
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

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Adicionar Entrega</CardTitle>
            <CardDescription>
              Registre uma nova entrega no sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/admin/deliveries/new">
              <Button className="w-full">Nova Entrega</Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Gerenciar Apartamentos</CardTitle>
            <CardDescription>
              Adicione ou edite apartamentos do condomínio
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/admin/apartments">
              <Button variant="outline" className="w-full">
                Ver Apartamentos
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
