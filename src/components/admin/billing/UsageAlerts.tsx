'use client';

import { AlertTriangle, CheckCircle, Home, Users, Package, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface UsageAlert {
  resource: string;
  icon: React.ElementType;
  current: number;
  limit: number;
  unit: string;
}

interface UsageAlertsProps {
  apartmentCount: number;
  maxApartments: number;
  adminCount: number;
  maxAdmins: number;
  deliveryCount?: number;
  onUpgradeClick?: () => void;
  className?: string;
}

export function UsageAlerts({
  apartmentCount,
  maxApartments,
  adminCount,
  maxAdmins,
  deliveryCount = 0,
  onUpgradeClick,
  className,
}: UsageAlertsProps) {
  const alerts: UsageAlert[] = [
    {
      resource: 'Apartamentos',
      icon: Home,
      current: apartmentCount,
      limit: maxApartments === -1 ? Infinity : maxApartments,
      unit: 'apartamentos',
    },
    {
      resource: 'Administradores',
      icon: Users,
      current: adminCount,
      limit: maxAdmins === -1 ? Infinity : maxAdmins,
      unit: 'admins',
    },
    {
      resource: 'Entregas (mês)',
      icon: Package,
      current: deliveryCount,
      limit: Infinity, // No limit for deliveries
      unit: 'entregas',
    },
  ];

  const getUsagePercentage = (current: number, limit: number): number => {
    if (limit === Infinity) return 0;
    return Math.min((current / limit) * 100, 100);
  };

  const getAlertLevel = (percentage: number): 'success' | 'warning' | 'alert' | 'critical' => {
    if (percentage >= 100) return 'critical';
    if (percentage >= 90) return 'alert';
    if (percentage >= 75) return 'warning';
    return 'success';
  };

  const getAlertColors = (level: 'success' | 'warning' | 'alert' | 'critical') => {
    switch (level) {
      case 'success':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          icon: 'text-green-600',
          progress: 'bg-green-600',
          text: 'text-green-900',
          badge: 'bg-green-100 text-green-800',
        };
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          icon: 'text-yellow-600',
          progress: 'bg-yellow-600',
          text: 'text-yellow-900',
          badge: 'bg-yellow-100 text-yellow-800',
        };
      case 'alert':
        return {
          bg: 'bg-orange-50',
          border: 'border-orange-200',
          icon: 'text-orange-600',
          progress: 'bg-orange-600',
          text: 'text-orange-900',
          badge: 'bg-orange-100 text-orange-800',
        };
      case 'critical':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          icon: 'text-red-600',
          progress: 'bg-red-600',
          text: 'text-red-900',
          badge: 'bg-red-100 text-red-800',
        };
    }
  };

  const getAlertMessage = (level: 'success' | 'warning' | 'alert' | 'critical', resource: string) => {
    switch (level) {
      case 'success':
        return 'Uso normal';
      case 'warning':
        return `Atenção: ${resource} em 75-90%`;
      case 'alert':
        return `Alerta: ${resource} próximo do limite`;
      case 'critical':
        return `Limite atingido: ${resource}`;
    }
  };

  // Check if any alerts need attention
  const hasWarnings = alerts.some((alert) => {
    const percentage = getUsagePercentage(alert.current, alert.limit);
    const level = getAlertLevel(percentage);
    return level !== 'success';
  });

  const criticalAlerts = alerts.filter((alert) => {
    const percentage = getUsagePercentage(alert.current, alert.limit);
    return getAlertLevel(percentage) === 'critical';
  });

  return (
    <Card className={cn('border-border/50 shadow-sm', className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              {hasWarnings ? (
                <AlertTriangle className="h-5 w-5 text-orange-600" />
              ) : (
                <CheckCircle className="h-5 w-5 text-green-600" />
              )}
              Alertas de Uso
            </CardTitle>
            <CardDescription>
              {hasWarnings
                ? 'Alguns recursos estão próximos do limite'
                : 'Todos os recursos dentro dos limites'}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Alert Cards */}
        <div className="grid grid-cols-1 gap-4">
          {alerts.map((alert) => {
            const percentage = getUsagePercentage(alert.current, alert.limit);
            const level = getAlertLevel(percentage);
            const colors = getAlertColors(level);
            const Icon = alert.icon;
            const isUnlimited = alert.limit === Infinity;

            return (
              <div
                key={alert.resource}
                className={cn(
                  'rounded-lg border p-4 transition-all',
                  colors.bg,
                  colors.border
                )}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className={cn('rounded-full p-2 shrink-0', colors.badge)}>
                    <Icon className={cn('h-5 w-5', colors.icon)} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <h4 className="font-semibold">{alert.resource}</h4>
                        <p className="text-sm text-muted-foreground">
                          {isUnlimited ? (
                            <>
                              <span className="font-semibold">{alert.current}</span> {alert.unit}
                              <span className="ml-1 text-xs">(ilimitado)</span>
                            </>
                          ) : (
                            <>
                              <span className="font-semibold">{alert.current}</span> de{' '}
                              <span className="font-semibold">{alert.limit}</span> {alert.unit}
                            </>
                          )}
                        </p>
                      </div>
                      {!isUnlimited && (
                        <span
                          className={cn(
                            'text-xs font-medium px-2 py-1 rounded-full',
                            colors.badge
                          )}
                        >
                          {percentage.toFixed(0)}%
                        </span>
                      )}
                    </div>

                    {/* Progress Bar */}
                    {!isUnlimited && (
                      <div className="space-y-1">
                        <Progress
                          value={percentage}
                          className="h-2"
                          indicatorClassName={colors.progress}
                        />
                        <p className="text-xs text-muted-foreground">
                          {getAlertMessage(level, alert.resource)}
                        </p>
                      </div>
                    )}

                    {/* Action for critical alerts */}
                    {level === 'critical' && onUpgradeClick && (
                      <div className="mt-3 pt-3 border-t border-current/10">
                        <p className="text-xs text-red-800 mb-2">
                          Você atingiu o limite de {alert.unit}. Faça upgrade para continuar.
                        </p>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={onUpgradeClick}
                          className="h-8"
                        >
                          <TrendingUp className="mr-2 h-3 w-3" />
                          Fazer Upgrade
                        </Button>
                      </div>
                    )}

                    {/* Warning for alert level */}
                    {level === 'alert' && onUpgradeClick && (
                      <div className="mt-3 pt-3 border-t border-current/10">
                        <p className="text-xs text-orange-800 mb-2">
                          Você está próximo do limite. Considere fazer upgrade.
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={onUpgradeClick}
                          className="h-8 border-orange-300 hover:bg-orange-100"
                        >
                          Ver Planos
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary for critical alerts */}
        {criticalAlerts.length > 0 && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-red-900">Ação Necessária</p>
                <p className="text-sm text-red-800 mt-1">
                  Você atingiu o limite de{' '}
                  {criticalAlerts.map((a) => a.resource.toLowerCase()).join(' e ')}.
                  Faça upgrade do seu plano para continuar adicionando mais recursos.
                </p>
                {onUpgradeClick && (
                  <Button
                    className="mt-3 bg-red-600 hover:bg-red-700"
                    onClick={onUpgradeClick}
                  >
                    Fazer Upgrade Agora
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Success message when all is good */}
        {!hasWarnings && (
          <div className="rounded-lg bg-green-50 border border-green-200 p-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-green-900">Tudo nos Conformes</p>
                <p className="text-sm text-green-800">
                  Você está usando seus recursos de forma eficiente. Continue assim!
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
