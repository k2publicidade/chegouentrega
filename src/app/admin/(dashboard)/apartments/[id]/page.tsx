import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { createTenantPrisma } from '@/lib/prisma';
import { ApartmentForm } from '@/components/admin/ApartmentForm';

interface EditApartmentPageProps {
  params: {
    id: string;
  };
}

export default async function EditApartmentPage({ params }: EditApartmentPageProps) {
  const headersList = headers();
  const condominiumId = headersList.get('x-condominium-id');

  if (!condominiumId) {
    return <div>Unauthorized</div>;
  }

  const db = createTenantPrisma(condominiumId);

  // Fetch apartment
  const apartment = await db.apartment.findUnique({
    where: { id: params.id },
  });

  if (!apartment) {
    notFound();
  }

  const initialValues = {
    number: apartment.number,
    block: apartment.block || '',
    residentName: apartment.residentName || '',
    residentEmail: apartment.residentEmail || '',
    residentPhone: apartment.residentPhone || '',
  };

  return (
    <div className="max-w-2xl">
      <ApartmentForm apartmentId={params.id} initialValues={initialValues} />
    </div>
  );
}
