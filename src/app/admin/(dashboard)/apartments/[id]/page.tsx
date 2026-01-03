import { notFound, redirect } from 'next/navigation';
import { createTenantPrisma } from '@/lib/prisma';
import { ApartmentForm } from '@/components/admin/ApartmentForm';
import { getAdminContext } from '@/lib/auth-context';

interface EditApartmentPageProps {
  params: {
    id: string;
  };
}

export default async function EditApartmentPage({ params }: EditApartmentPageProps) {
  const context = await getAdminContext();

  if (!context) {
    redirect('/admin/login');
  }

  const db = createTenantPrisma(context.condominiumId);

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
