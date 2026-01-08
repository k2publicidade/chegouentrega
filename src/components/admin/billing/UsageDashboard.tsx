'use client';

import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Building2,
  Users,
  Package,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Info,
  BarChart3
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface UsageMetric {
  label: string;
  icon: React.ReactNode;
  current: number;
  limit: number | null; // null = unlimited
  unit: string;
}

interface UsageDashboardProps {
  planName: string;
  metrics: {
    apartments: { current: number; limit: number };
    admins: { current: number; limit: number };
    deliveries?: { current: number; limit: number };
  };
  billingPeriod: string;
  renewalDate?: Date;
}

export function UsageDashboard({
  planName,
  metrics,
  billingPeriod,
  renewalDate,
}: UsageDashboardProps) {
  const router = useRouter();

  const usageMetrics: UsageMetric[] = [
    {
      label: 'Apartamentos',
      icon: <Building2 className="h-5 w-5" />,
      current: metrics.apartments.current,
      limit: metrics.apartments.limit > 0 ? metrics.apartments.limit : null,
      unit: 'unidades',
    },
    {
      label: 'Administradores',
      icon: <Users className="h-5 w-5" />,
      current: metrics.admins.current,
      limit: metrics.admins.limit > 0 ? metrics.admins.limit : null,
      unit: 'usuários',
    },
  ];

  if (metrics.deliveries) {
    usageMetrics.push({
      label: 'Entregas este mês',
      icon: <Package className="h-5 w-5" />,
      current: metrics.deliveries.current,
      limit: metrics.deliveries.limit > 0 ? metrics.deliveries.limit : null,
      unit: 'entregas',
    });
  }

  const getUsagePercentage = (current: number, limit: number | null): number => {
    if (limit === null) return 0;
    return Math.min((current / limit) * 100, 100);
  };

  const getUsageStatus = (percentage: number): {
    color: string;
    bgColor: string;
    borderColor: string;
    status: string;
    icon: React.ReactNode;
    message: string;
  } => {
    if (percentage >= 100) {
      return {
        color: 'text-red-700',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-300',
        status: 'LIMITE ATINGIDO',
        icon: <AlertTriangle className="h-4 w-4" />,
        message: 'Upgrade necessário para continuar',
      };
    }
    if (percentage >= 90) {
      return {
        color: 'text-red-600',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200',
        status: 'CRÍTICO',
        icon: <AlertTriangle className="h-4 w-4" />,
        message: 'Apenas 10% restante - considere upgrade',
      };
    }
    if (percentage >= 75) {
      return {
        color: 'text-amber-600',
        bgColor: 'bg-amber-50',
        borderColor: 'border-amber-200',
        status: 'ATENÇÃO',
        icon: <Info className="h-4 w-4" />,
        message: '25% restante - planeje expansion',
      };
    }
    return {
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      status: 'SAUDÁVEL',
      icon: <CheckCircle2 className="h-4 w-4" />,
      message: 'Uso dentro dos limites',
    };
  };

  const getProgressColor = (percentage: number): string => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 75) return 'bg-amber-500';
    return 'bg-blue-500';
  };

  // Check if any metric is critical
  const hasCriticalUsage = usageMetrics.some(metric => {
    if (metric.limit === null) return false;
    const percentage = getUsagePercentage(metric.current, metric.limit);
    return percentage >= 75;
  });

  const getOverallStatus = () => {
    const percentages = usageMetrics
      .filter(m => m.limit !== null)
      .map(m => getUsagePercentage(m.current, m.limit!));

    if (percentages.length === 0) return getUsageStatus(0);

    const maxPercentage = Math.max(...percentages);
    return getUsageStatus(maxPercentage);
  };

  const overallStatus = getOverallStatus();

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card className={`border-2 ${overallStatus.borderColor} ${overallStatus.bgColor}`}>
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="h-6 w-6 text-slate-700" />
                <h2 className="text-xl font-black text-slate-900">Dashboard de Uso</h2>
              </div>
              <p className="text-sm text-slate-600">
                Plano <span className="font-bold">{planName}</span> • {billingPeriod === 'monthly' ? 'Mensal' : 'Anual'}
              </p>
            </div>
            <Badge
              className={`${overallStatus.bgColor} ${overallStatus.color} border-2 ${overallStatus.borderColor}`}
            >
              {overallStatus.icon}
              <span className="ml-1">{overallStatus.status}</span>
            </Badge>
          </div>

          {hasCriticalUsage && (
            <div className={`p-4 rounded-xl border-2 ${overallStatus.borderColor} ${overallStatus.bgColor}`}>
              <div className="flex items-start gap-3">
                <div className={`rounded-full p-2 ${overallStatus.color} bg-white/50`}>
                  {overallStatus.icon}
                </div>
                <div className="flex-1">
                  <p className={`font-bold text-sm ${overallStatus.color} mb-1`}>
                    {overallStatus.message}
                  </p>
                  <p className="text-xs text-slate-600">
                    Faça upgrade agora para evitar interrupções no serviço
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => router.push('/admin/billing/upgrade')}
                  className="whitespace-nowrap"
                >
                  <TrendingUp className="h-4 w-4 mr-1" />
                  Upgrade
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Usage Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {usageMetrics.map((metric, index) => {
          const percentage = getUsagePercentage(metric.current, metric.limit);
          const status = getUsageStatus(percentage);
          const isUnlimited = metric.limit === null;

          return (
            <Card
              key={index}
              className={`p-6 border-2 ${
                isUnlimited
                  ? 'border-purple-200 bg-purple-50/30'
                  : percentage >= 75
                  ? status.borderColor
                  : 'border-slate-200'
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${
                    isUnlimited
                      ? 'bg-purple-100 text-purple-600'
                      : percentage >= 75
                      ? `${status.bgColor} ${status.color}`
                      : 'bg-blue-100 text-blue-600'
                  }`}>
                    {metric.icon}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {metric.label}
                    </p>
                  </div>
                </div>
                {!isUnlimited && percentage >= 75 && (
                  <Badge
                    variant="outline"
                    className={`${status.bgColor} ${status.color} border-2 ${status.borderColor} text-xs`}
                  >
                    {status.icon}
                  </Badge>
                )}
              </div>

              {/* Usage Number */}
              <div className="mb-4">
                <div className="flex items-baseline gap-2">
                  <span className={`text-3xl font-black ${
                    isUnlimited
                      ? 'text-purple-600'
                      : percentage >= 90
                      ? 'text-red-600'
                      : percentage >= 75
                      ? 'text-amber-600'
                      : 'text-blue-600'
                  }`}>
                    {metric.current}
                  </span>
                  {metric.limit !== null && (
                    <span className="text-lg font-bold text-slate-400">
                      / {metric.limit}
                    </span>
                  )}
                  {isUnlimited && (
                    <Badge variant="secondary" className="bg-purple-100 text-purple-700 ml-2">
                      Ilimitado
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-slate-500 font-semibold mt-1">
                  {metric.unit}
                </p>
              </div>

              {/* Progress Bar */}
              {!isUnlimited && (
                <>
                  <Progress
                    value={percentage}
                    className="h-3 mb-2"
                    indicatorClassName={getProgressColor(percentage)}
                  />

                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-bold ${status.color}`}>
                      {Math.round(percentage)}% usado
                    </span>
                    <span className="text-slate-500 font-semibold">
                      {metric.limit! - metric.current} restantes
                    </span>
                  </div>

                  {/* Warning Message */}
                  {percentage >= 75 && (
                    <div className={`mt-3 p-2 rounded-lg ${status.bgColor} border ${status.borderColor}`}>
                      <p className={`text-xs font-semibold ${status.color} flex items-center gap-1`}>
                        {status.icon}
                        {percentage >= 100
                          ? 'Limite atingido!'
                          : percentage >= 90
                          ? 'Quase no limite'
                          : 'Próximo do limite'}
                      </p>
                    </div>
                  )}
                </>
              )}
            </Card>
          );
        })}
      </div>

      {/* Renewal Info */}
      {renewalDate && (
        <Card className="p-4 bg-slate-50 border-slate-200">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 text-slate-500" />
              <span className="text-slate-600">
                Os limites são renovados em:{' '}
                <span className="font-bold text-slate-900">
                  {new Date(renewalDate).toLocaleDateString('pt-BR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
              </span>
            </div>
            {metrics.deliveries && (
              <span className="text-xs text-slate-500">
                {Math.ceil((new Date(renewalDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))} dias restantes
              </span>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
