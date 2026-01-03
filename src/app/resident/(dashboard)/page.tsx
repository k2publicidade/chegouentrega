import { headers } from 'next/headers';
import { createTenantPrisma } from '@/lib/prisma';
import { StatsCard } from '@/components/admin/StatsCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDateBR } from '@/lib/utils';
import { StatusBadge } from '@/components/shared/StatusBadge';
import {
  Package,
  Clock,
  CheckCircle2,
  Home,
} from 'lucide-react';

export default async function ResidentDashboardPage() {
  const headersList = headers();
  const apartmentId = headersList.get('x-apartment-id');
  const condominiumId = headersList.get('x-condominium-id');

  if (!apartmentId || !condominiumId) {
    return <div>Unauthorized</div>;
  }

  const db = createTenantPrisma(condominiumId);

  // Fetch apartment info and deliveries
  const [apartment, totalDeliveries, pendingDeliveries, pickedUpDeliveries, myDeliveries] = await Promise.all([
    db.apartment.findUnique({
      where: { id: apartmentId },
    }),
    db.delivery.count({
      where: { apartmentId },
    }),
    db.delivery.count({
      where: {
        apartmentId,
        status: { in: ['PENDING', 'DELIVERED'] },
      },
    }),
    db.delivery.count({
      where: {
        apartmentId,
        status: 'PICKED_UP',
      },
    }),
    db.delivery.findMany({
      where: { apartmentId },
      orderBy: { arrivalDate: 'desc' },
      take: 20,
    }),
  ]);

  const generateMockTrend = (baseValue: number) => {
    return Array.from({ length: 7 }, (_, i) => ({
      name: `D${i + 1}`,
      value: Math.max(0, baseValue + Math.floor(Math.random() * 5 - 2)),
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Minhas Entregas</h1>
          <p className="text-muted-foreground mt-1">
            {apartment?.block && `Bloco ${apartment.block} - `}
            Apartamento {apartment?.number}
          </p>
        </div>
        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
          <Home className="h-6 w-6 text-primary" />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatsCard
          title="Total de Entregas"
          value={totalDeliveries}
          icon={<Package className="h-4 w-4" />}
          chartData={generateMockTrend(totalDeliveries)}
          className="animate-slide-up"
        />
        <StatsCard
          title="Aguardando Retirada"
          value={pendingDeliveries}
          icon={<Clock className="h-4 w-4" />}
          chartData={generateMockTrend(pendingDeliveries)}
          chartColor="hsl(var(--chart-2))"
          className="animate-slide-up [animation-delay:100ms]"
        />
        <StatsCard
          title="Já Retiradas"
          value={pickedUpDeliveries}
          icon={<CheckCircle2 className="h-4 w-4" />}
          chartData={generateMockTrend(pickedUpDeliveries)}
          chartColor="hsl(var(--chart-4))"
          className="animate-slide-up [animation-delay:200ms]"
        />
      </div>

      {/* My Deliveries List */}
      <Card className="transition-smooth hover:shadow-md">
        <CardHeader>
          <CardTitle>Histórico de Entregas</CardTitle>
          <CardDescription>
            Todas as suas entregas registradas no sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          {myDeliveries.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
              <p className="text-sm text-muted-foreground">
                Nenhuma entrega registrada ainda.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {myDeliveries.map((delivery, index) => (
                <div
                  key={delivery.id}
                  className="flex items-center justify-between border-b border-border/50 last:border-0 pb-3 last:pb-0 animate-slide-left"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium">
                      {delivery.trackingNumber || 'Sem código de rastreio'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {delivery.description || 'Sem descrição'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">
                        {formatDateBR(delivery.arrivalDate)}
                      </p>
                      {delivery.pickupDate && (
                        <p className="text-xs text-muted-foreground">
                          Retirado: {formatDateBR(delivery.pickupDate)}
                        </p>
                      )}
                    </div>
                    <StatusBadge status={delivery.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Package className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">Como funciona?</h3>
              <p className="text-sm text-muted-foreground">
                Quando uma entrega chegar para você, você receberá uma notificação.
                Apresente o QR code gerado para a portaria ao retirar seu pacote.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
