'use client';

import { Progress } from '@/components/ui/progress';
import { Building2, Users, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

interface UsageCardProps {
  planName: string;
  maxApartments: number;
  maxAdmins: number;
  apartmentCount: number;
  adminCount: number;
}

export function UsageCard({ planName, maxApartments, maxAdmins, apartmentCount, adminCount }: UsageCardProps) {
  const router = useRouter();

  // Convert -1 (unlimited) to null
  const limits = {
    apartments: maxApartments > 0 ? maxApartments : null,
    administrators: maxAdmins > 0 ? maxAdmins : null,
    name: planName,
    description: '',
  };

  const getUsagePercentage = (current: number, limit: number | null): number => {
    if (limit === null) return 0; // Ilimitado
    return Math.min((current / limit) * 100, 100);
  };

  const getUsageColor = (percentage: number): string => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 75) return 'bg-amber-500';
    return 'bg-blue-500';
  };

  const apartmentPercentage = getUsagePercentage(apartmentCount, limits.apartments);
  const adminPercentage = getUsagePercentage(adminCount, limits.administrators);

  return (
    <div className="bg-white border border-slate-100 shadow-premium rounded-[2.5rem] overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-50 bg-slate-50/30">
        <h3 className="text-lg font-black text-slate-900 uppercase tracking-widest text-xs">
          Uso do Plano
        </h3>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6">
        {/* Plan Name */}
        <div className="text-center pb-4 border-b border-slate-100">
          <div className="inline-flex items-center justify-center px-4 py-2 bg-blue-50 rounded-2xl mb-2">
            <span className="text-xs font-black text-blue-600 uppercase tracking-wider">
              Plano {limits.name}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-semibold">
            {limits.description}
          </p>
        </div>

        {/* Apartments Usage */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-slate-400" />
              <span className="text-sm font-black text-slate-700">Apartamentos</span>
            </div>
            <span className="text-sm font-black text-slate-900">
              {apartmentCount}{limits.apartments ? ` / ${limits.apartments}` : ' / ∞'}
            </span>
          </div>
          {limits.apartments !== null && (
            <>
              <Progress
                value={apartmentPercentage}
                className="h-2"
                indicatorClassName={getUsageColor(apartmentPercentage)}
              />
              <p className="text-xs text-slate-500 font-semibold">
                {limits.apartments - apartmentCount > 0
                  ? `${limits.apartments - apartmentCount} apartamentos restantes`
                  : 'Limite atingido'}
              </p>
            </>
          )}
        </div>

        {/* Administrators Usage */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-slate-400" />
              <span className="text-sm font-black text-slate-700">Administradores</span>
            </div>
            <span className="text-sm font-black text-slate-900">
              {adminCount}{limits.administrators ? ` / ${limits.administrators}` : ' / ∞'}
            </span>
          </div>
          {limits.administrators !== null && (
            <>
              <Progress
                value={adminPercentage}
                className="h-2"
                indicatorClassName={getUsageColor(adminPercentage)}
              />
              <p className="text-xs text-slate-500 font-semibold">
                {limits.administrators - adminCount > 0
                  ? `${limits.administrators - adminCount} administradores restantes`
                  : 'Limite atingido'}
              </p>
            </>
          )}
        </div>

        {/* Upgrade CTA */}
        {(apartmentPercentage >= 75 || adminPercentage >= 75) && limits.apartments !== null && (
          <div className="pt-4 border-t border-slate-100">
            <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl space-y-3">
              <p className="text-sm font-black text-slate-900">
                {apartmentPercentage >= 90 || adminPercentage >= 90
                  ? '⚠️ Limite quase atingido!'
                  : '📊 Próximo do limite'}
              </p>
              <p className="text-xs text-slate-600 font-semibold">
                Faça upgrade para continuar adicionando recursos sem interrupções.
              </p>
              <Button
                onClick={() => router.push('/admin/billing/upgrade')}
                className="w-full rounded-2xl"
                size="sm"
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                Fazer Upgrade
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
