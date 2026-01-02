import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { createTenantPrisma } from '@/lib/prisma';
import { DeliveryDetailsCard } from '@/components/admin/DeliveryDetailsCard';
import { QRCodeDisplay } from '@/components/admin/QRCodeDisplay';
import { generateQRCodeImage } from '@/lib/qrcode';
import { formatApartment } from '@/lib/utils';

interface DeliveryDetailsPageProps {
  params: {
    id: string;
  };
}

export default async function DeliveryDetailsPage({ params }: DeliveryDetailsPageProps) {
  const headersList = headers();
  const condominiumId = headersList.get('x-condominium-id');

  if (!condominiumId) {
    return <div>Unauthorized</div>;
  }

  const db = createTenantPrisma(condominiumId);

  // Fetch delivery with apartment and history
  const delivery = await db.delivery.findUnique({
    where: { id: params.id },
    include: {
      apartment: true,
      history: {
        orderBy: { changeDate: 'desc' },
      },
    },
  });

  if (!delivery) {
    notFound();
  }

  // Generate QR code image
  const qrCodeImage = await generateQRCodeImage(delivery.qrCodeUnique);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Detalhes da Entrega</h1>
        <p className="text-muted-foreground mt-1">
          Visualize e gerencie informações da entrega
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DeliveryDetailsCard delivery={delivery} />
        <QRCodeDisplay
          qrCodeImage={qrCodeImage}
          qrCodeUnique={delivery.qrCodeUnique}
          deliveryInfo={{
            trackingNumber: delivery.trackingNumber,
            apartmentNumber: formatApartment(
              delivery.apartment.number,
              delivery.apartment.block
            ),
          }}
        />
      </div>
    </div>
  );
}
