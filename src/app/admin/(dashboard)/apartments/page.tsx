import Link from 'next/link';
import { createTenantPrisma } from '@/lib/prisma';
import { ApartmentList } from '@/components/admin/ApartmentList';
import { Button } from '@/components/ui/button';
import { getAdminContext } from '@/lib/auth-context';
import { redirect } from 'next/navigation';

export default async function ApartmentsPage() {
  const context = await getAdminContext();

  if (!context) {
    redirect('/admin/login');
  }

  const db = createTenantPrisma(context.condominiumId);

  // Fetch apartments with delivery count
  const apartments = await db.apartment.findMany({
    where: { active: true },
    include: {
      _count: {
        select: { deliveries: true },
      },
    },
    orderBy: [{ block: 'asc' }, { number: 'asc' }],
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Apartamentos</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie os apartamentos do condomínio
          </p>
        </div>
        <Link href="/admin/apartments/new">
          <Button>Novo Apartamento</Button>
        </Link>
      </div>

      <ApartmentList apartments={apartments} />
    </div>
  );
}
