import { headers } from 'next/headers';
import { createTenantPrisma } from '@/lib/prisma';
import { DeliveryForm } from '@/components/admin/DeliveryForm';

export default async function NewDeliveryPage() {
  const headersList = headers();
  const condominiumId = headersList.get('x-condominium-id');

  if (!condominiumId) {
    return <div>Unauthorized</div>;
  }

  const db = createTenantPrisma(condominiumId);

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
