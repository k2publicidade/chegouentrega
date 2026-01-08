'use client';

import { useState } from 'react';
import { ArrowUpCircle, Sparkles, TrendingUp, Check } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlanComparisonModal } from './PlanComparisonModal';
import type { BillingPeriod } from '@/components/pricing/BillingPeriodToggle';
import { cn } from '@/lib/utils';

interface Plan {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  semiannualPrice: number | null;
  annualPrice: number;
  maxApartments: number;
  maxAdmins: number;
  features: string[];
  isActive: boolean;
}

interface CurrentSubscription {
  planId: string;
  planName: string;
  billingPeriod: BillingPeriod;
  status: string;
}

interface UpgradeSectionProps {
  currentSubscription: CurrentSubscription;
  plans: Plan[];
  onUpgrade: (planId: string, billingPeriod: BillingPeriod) => Promise<void>;
  className?: string;
}

export function UpgradeSection({
  currentSubscription,
  plans,
  onUpgrade,
  className,
}: UpgradeSectionProps) {
  const [showComparison, setShowComparison] = useState(false);
  const [isUpgrading, setIsUpgrading] = useState(false);

  // Sort plans by price to determine if there are upgrades available
  const sortedPlans = [...plans]
    .filter((p) => p.isActive)
    .sort((a, b) => a.monthlyPrice - b.monthlyPrice);

  const currentPlanIndex = sortedPlans.findIndex(
    (p) => p.id === currentSubscription.planId
  );
  const currentPlan = sortedPlans[currentPlanIndex];
  const nextPlan = sortedPlans[currentPlanIndex + 1];
  const isTopTier = currentPlanIndex === sortedPlans.length - 1;

  const handleUpgrade = async (planId: string, billingPeriod: BillingPeriod) => {
    try {
      setIsUpgrading(true);
      await onUpgrade(planId, billingPeriod);
      setShowComparison(false);
    } catch (error) {
      console.error('Upgrade error:', error);
    } finally {
      setIsUpgrading(false);
    }
  };

  if (!currentPlan) {
    return null;
  }

  // If already on top tier, show success message
  if (isTopTier) {
    return (
      <Card className={cn('border-green-200 bg-green-50/50', className)}>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="rounded-full bg-green-100 p-3">
              <Check className="h-6 w-6 text-green-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg">Você está no Melhor Plano!</h3>
              <p className="text-sm text-muted-foreground">
                Você já tem acesso a todos os recursos premium do CondomTrack.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className={cn('border-border/50 shadow-sm', className)}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Upgrade de Plano
              </CardTitle>
              <CardDescription>
                Desbloqueie mais recursos e capacidade
              </CardDescription>
            </div>
            <Badge variant="outline" className="bg-gradient-to-r from-blue-50 to-indigo-50">
              <Sparkles className="h-3 w-3 mr-1" />
              Disponível
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Current Plan Info */}
          <div className="rounded-lg border bg-card p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <p className="text-sm text-muted-foreground">Plano Atual:</p>
                  <Badge>{currentPlan.name}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Apartamentos</p>
                    <p className="font-semibold">
                      {currentPlan.maxApartments === -1 ? 'Ilimitado' : currentPlan.maxApartments}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Administradores</p>
                    <p className="font-semibold">
                      {currentPlan.maxAdmins === -1 ? 'Ilimitado' : currentPlan.maxAdmins}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Next Plan Preview */}
          {nextPlan && (
            <div className="rounded-lg border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
              <div className="flex items-start gap-4">
                <div className="rounded-full bg-blue-100 p-2 shrink-0">
                  <ArrowUpCircle className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold mb-2">
                    Próximo Nível: {nextPlan.name}
                  </h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    {nextPlan.description}
                  </p>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="rounded-lg bg-white/50 p-2">
                      <p className="text-xs text-muted-foreground">Apartamentos</p>
                      <p className="font-semibold text-sm">
                        {nextPlan.maxApartments === -1 ? 'Ilimitado' : nextPlan.maxApartments}
                        {nextPlan.maxApartments > currentPlan.maxApartments && (
                          <span className="text-green-600 text-xs ml-1">
                            (+{nextPlan.maxApartments - currentPlan.maxApartments})
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="rounded-lg bg-white/50 p-2">
                      <p className="text-xs text-muted-foreground">Administradores</p>
                      <p className="font-semibold text-sm">
                        {nextPlan.maxAdmins === -1 ? 'Ilimitado' : nextPlan.maxAdmins}
                        {nextPlan.maxAdmins > currentPlan.maxAdmins && (
                          <span className="text-green-600 text-xs ml-1">
                            (+{nextPlan.maxAdmins - currentPlan.maxAdmins})
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <p className="text-xs font-semibold text-muted-foreground">
                      Recursos Adicionais:
                    </p>
                    <div className="grid grid-cols-1 gap-1">
                      {nextPlan.features.slice(0, 3).map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs">
                          <Check className="h-3 w-3 text-green-600 shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                      onClick={() => handleUpgrade(nextPlan.id, currentSubscription.billingPeriod)}
                      disabled={isUpgrading}
                    >
                      {isUpgrading ? 'Processando...' : 'Fazer Upgrade Agora'}
                      {!isUpgrading && <ArrowUpCircle className="ml-2 h-4 w-4" />}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowComparison(true)}
                    >
                      Ver Todos os Planos
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Compare All Plans Button */}
          {!nextPlan && (
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setShowComparison(true)}
            >
              Comparar Todos os Planos
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Plan Comparison Modal */}
      <PlanComparisonModal
        open={showComparison}
        onOpenChange={setShowComparison}
        plans={plans}
        currentPlanId={currentSubscription.planId}
        currentBillingPeriod={currentSubscription.billingPeriod}
        onUpgrade={handleUpgrade}
        isLoading={isUpgrading}
      />
    </>
  );
}
