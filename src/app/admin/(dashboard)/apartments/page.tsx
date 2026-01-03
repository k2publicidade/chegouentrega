import Link from 'next/link';
import { createTenantPrisma } from '@/lib/prisma';
import { ApartmentList } from '@/components/admin/ApartmentList';
import { Button } from '@/components/ui/button';
import { getAdminContext } from '@/lib/auth-context';
import { redirect } from 'next/navigation';
import { Plus } from 'lucide-react';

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
    <div className="space-y-8 md:space-y-10 pb-20 pt-16 lg:pt-0 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-1">
        <div className="space-y-1.5">
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            Apartamentos
          </h1>
          <p className="text-slate-500 font-bold text-sm md:text-base uppercase tracking-widest">
            Gestão de Unidades e Moradores
          </p>
        </div>
        <Link href="/admin/apartments/new">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-[1.2rem] px-8 py-6 font-black uppercase tracking-widest text-[10px] shadow-uplift shadow-blue-100 tap-feedback">
            <Plus className="h-4 w-4 mr-2" />
            Novo Unidade
          </Button>
        </Link>
      </div>

      <div className="bg-white border border-slate-100 shadow-premium rounded-[2.5rem] overflow-hidden">
        <div className="p-4 md:p-8">
          <ApartmentList apartments={apartments} />
        </div>
      </div>
    </div>
  );
}
