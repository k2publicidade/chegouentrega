'use client';

import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, Package, Clock, Zap } from 'lucide-react';

interface CondominiumStatsProps {
  stats: {
    weeklyDeliveries: number;
    avgPickupTimeFormatted: string;
    comparison?: string | null;
  } | null;
  isLoading?: boolean;
}

export function CondominiumStats({ stats, isLoading }: CondominiumStatsProps) {
  if (isLoading) {
    return (
      <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
        <CardContent className="p-4">
          <div className="animate-pulse space-y-3">
            <div className="h-5 w-40 bg-green-200 rounded"></div>
            <div className="space-y-2">
              <div className="h-4 w-32 bg-green-100 rounded"></div>
              <div className="h-4 w-36 bg-green-100 rounded"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!stats) return null;

  return (
    <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
      <CardContent className="p-4">
        <h4 className="font-bold text-green-900 mb-3 flex items-center gap-2">
          <TrendingUp className="h-4 w-4" />
          Seu Condominio Esta Semana
        </h4>

        <div className="space-y-2 text-sm text-green-800">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Package className="h-4 w-4 text-green-600" />
              Total de entregas:
            </span>
            <strong>{stats.weeklyDeliveries}</strong>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-green-600" />
              Tempo medio de retirada:
            </span>
            <strong>{stats.avgPickupTimeFormatted || '-'}</strong>
          </div>

          {stats.comparison && (
            <div className="pt-2 mt-2 border-t border-green-200">
              <div className="flex items-center gap-2 text-green-600 font-medium">
                <Zap className="h-4 w-4" />
                <span>Voce: {stats.comparison}</span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
