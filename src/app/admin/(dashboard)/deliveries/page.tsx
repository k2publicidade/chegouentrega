import { headers } from 'next/headers';
import Link from 'next/link';
import { createTenantPrisma } from '@/lib/prisma';
import { DeliveryList } from '@/components/admin/DeliveryList';
import { Button } from '@/components/ui/button';

export default async function DeliveriesPage() {
  const headersList = headers();
  const condominiumId = headersList.get('x-condominium-id');

  if (!condominiumId) {
    return <div>Unauthorized</div>;
  }

  const db = createTenantPrisma(condominiumId);

  // Fetch deliveries with apartment data
  const deliveries = await db.delivery.findMany({
    include: {
      apartment: true,
    },
    orderBy: { arrivalDate: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Entregas</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie as entregas do condomínio
          </p>
        </div>
        <Link href="/admin/deliveries/new">
          <Button>Nova Entrega</Button>
        </Link>
      </div>

      <DeliveryList deliveries={deliveries} />
    </div>
  );
}
