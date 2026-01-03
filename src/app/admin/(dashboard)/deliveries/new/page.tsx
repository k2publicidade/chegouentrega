import { createTenantPrisma } from '@/lib/prisma';
import { DeliveryForm } from '@/components/admin/DeliveryForm';
import { getAdminContext } from '@/lib/auth-context';
import { redirect } from 'next/navigation';

export default async function NewDeliveryPage() {
  const context = await getAdminContext();

  if (!context) {
    redirect('/admin/login');
  }

  const db = createTenantPrisma(context.condominiumId);

  // Fetch apartments for the select dropdown
  const apartments = await db.apartment.findMany({
    where: { active: true },
    select: {
      id: true,
      number: true,
      block: true,
    },
    orderBy: [{ block: 'asc' }, { number: 'asc' }],
  });

  return (
    <div className="max-w-2xl">
      <DeliveryForm apartments={apartments} />
    </div>
  );
}
