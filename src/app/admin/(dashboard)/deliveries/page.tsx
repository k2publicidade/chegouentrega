import Link from 'next/link';
import { createTenantPrisma, prisma } from '@/lib/prisma';
import { DeliveryList } from '@/components/admin/DeliveryList';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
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
    <div className="space-y-8 md:space-y-10 pb-20 pt-16 lg:pt-0 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-6 md:px-1">
        <div className="space-y-1.5">
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            Entregas
          </h1>
          <p className="text-slate-500 font-bold text-sm md:text-base uppercase tracking-widest">
            Gestão de Volumes e Logística
          </p>
        </div>
        <Link href="/admin/deliveries/new">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-[1.2rem] px-8 py-6 font-black uppercase tracking-widest text-[10px] shadow-uplift shadow-blue-100 tap-feedback">
            <Plus className="h-4 w-4 mr-2" />
            Nova Entrega
          </Button>
        </Link>
      </div>

      <div className="bg-white border border-slate-100 shadow-premium rounded-[2.5rem] overflow-hidden">
        <div className="p-4 md:p-8">
          <DeliveryList deliveries={deliveries} />
        </div>
      </div>
    </div>
  );
}
