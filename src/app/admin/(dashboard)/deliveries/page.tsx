import Link from 'next/link';
import { createTenantPrisma, prisma } from '@/lib/prisma';
import { DeliveryList } from '@/components/admin/DeliveryList';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function DeliveriesPage() {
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
