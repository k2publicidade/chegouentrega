'use client';

import { useState } from 'react';
import { X, Check, Zap, ArrowRight } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BillingPeriodToggle, type BillingPeriod } from '@/components/pricing/BillingPeriodToggle';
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

interface PlanComparisonModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plans: Plan[];
  currentPlanId: string;
  currentBillingPeriod: BillingPeriod;
  onUpgrade: (planId: string, billingPeriod: BillingPeriod) => void;
  isLoading?: boolean;
}

export function PlanComparisonModal({
  open,
  onOpenChange,
  plans,
  currentPlanId,
  currentBillingPeriod,
  onUpgrade,
  isLoading = false,
}: PlanComparisonModalProps) {
  const [selectedBillingPeriod, setSelectedBillingPeriod] = useState<BillingPeriod>(currentBillingPeriod);

  // Sort plans by price
  const sortedPlans = [...plans]
    .filter((p) => p.isActive)
    .sort((a, b) => a.monthlyPrice - b.monthlyPrice);

  const currentPlan = sortedPlans.find((p) => p.id === currentPlanId);
  const currentPlanIndex = sortedPlans.findIndex((p) => p.id === currentPlanId);

  const getPrice = (plan: Plan, period: BillingPeriod): number => {
    switch (period) {
      case 'monthly':
        return plan.monthlyPrice;
      case 'semiannual':
        return plan.semiannualPrice || plan.monthlyPrice * 6;
      case 'annual':
        return plan.annualPrice;
    }
  };

  const getPricePerMonth = (plan: Plan, period: BillingPeriod): number => {
    const totalPrice = getPrice(plan, period);
    switch (period) {
      case 'monthly':
        return totalPrice;
      case 'semiannual':
        return totalPrice / 6;
      case 'annual':
        return totalPrice / 12;
    }
  };

  const canUpgradeTo = (planIndex: number): boolean => {
    return planIndex > currentPlanIndex;
  };

  const handleUpgrade = (planId: string) => {
    onUpgrade(planId, selectedBillingPeriod);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-1.5rem)] max-w-6xl max-h-[90dvh] grid-cols-1 overflow-y-auto overscroll-contain rounded-xl p-4 sm:p-6 [overflow-wrap:anywhere]">
        <DialogHeader className="pr-9 text-left">
          <DialogTitle className="text-xl sm:text-2xl">Compare planos</DialogTitle>
          <DialogDescription>
            Escolha o plano ideal para o seu condomínio
          </DialogDescription>
        </DialogHeader>

        {/* Billing Period Toggle */}
        <div className="flex justify-center py-4">
          <BillingPeriodToggle
            value={selectedBillingPeriod}
            onChange={setSelectedBillingPeriod}
          />
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {sortedPlans.map((plan, index) => {
            const isCurrent = plan.id === currentPlanId;
            const canUpgrade = canUpgradeTo(index);
            const pricePerMonth = getPricePerMonth(plan, selectedBillingPeriod);
            const totalPrice = getPrice(plan, selectedBillingPeriod);
            const isRecommended = index === Math.floor(sortedPlans.length / 2);

            return (
              <div
                key={plan.id}
                className={cn(
                  'relative min-w-0 rounded-lg border p-4 sm:p-6 transition-all [&_button]:h-auto [&_button]:min-h-11 [&_button]:whitespace-normal',
                  isCurrent && 'border-blue-600 bg-blue-50/50 shadow-lg ring-2 ring-blue-600',
                  !isCurrent && canUpgrade && 'border-border hover:border-blue-300 hover:shadow-md',
                  !isCurrent && !canUpgrade && 'border-border opacity-60'
                )}
              >
                {/* Badges */}
                <div className="absolute -top-3 left-0 right-0 flex justify-center gap-2">
                  {isCurrent && (
                    <Badge className="bg-blue-600">Plano Atual</Badge>
                  )}
                  {isRecommended && !isCurrent && (
                    <Badge className="bg-gradient-to-r from-orange-500 to-pink-500">
                      Recomendado
                    </Badge>
                  )}
                </div>

                {/* Plan Header */}
                <div className="text-center mb-6 mt-2">
                  <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {plan.description}
                  </p>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-baseline justify-center gap-1">
                      <span className="text-3xl font-bold">
                        R$ {pricePerMonth.toFixed(2)}
                      </span>
                      <span className="text-muted-foreground">/mês</span>
                    </div>
                    {selectedBillingPeriod !== 'monthly' && (
                      <p className="text-xs text-muted-foreground">
                        {selectedBillingPeriod === 'semiannual' && 'Cobrado semestralmente'}
                        {selectedBillingPeriod === 'annual' && 'Cobrado anualmente'}
                        {' '}(R$ {totalPrice.toFixed(2)})
                      </p>
                    )}
                  </div>
                </div>

                {/* Limits */}
                <div className="space-y-2 mb-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Apartamentos</span>
                    <span className="font-semibold">
                      {plan.maxApartments === -1 ? 'Ilimitado' : plan.maxApartments}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Administradores</span>
                    <span className="font-semibold">
                      {plan.maxAdmins === -1 ? 'Ilimitado' : plan.maxAdmins}
                    </span>
                  </div>
                </div>

                {/* Features */}
                <div className="space-y-2 mb-6">
                  <p className="text-xs font-semibold text-muted-foreground uppercase">
                    Recursos Incluídos
                  </p>
                  <ul className="space-y-2">
                    {plan.features.slice(0, 5).map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action Button */}
                <div className="mt-auto">
                  {isCurrent && (
                    <Button
                      variant="outline"
                      className="w-full"
                      disabled
                    >
                      Plano Atual
                    </Button>
                  )}
                  {!isCurrent && canUpgrade && (
                    <Button
                      className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                      onClick={() => handleUpgrade(plan.id)}
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        'Processando...'
                      ) : (
                        <>
                          Fazer Upgrade
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  )}
                  {!isCurrent && !canUpgrade && (
                    <Button
                      variant="outline"
                      className="w-full"
                      disabled
                    >
                      Não Disponível
                    </Button>
                  )}
                </div>

                {/* Upgrade benefits */}
                {!isCurrent && canUpgrade && currentPlan && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-start gap-2">
                      <Zap className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                      <div className="text-xs text-green-800 space-y-1">
                        <p className="font-semibold">Benefícios do Upgrade:</p>
                        <ul className="space-y-1">
                          {plan.maxApartments > currentPlan.maxApartments && (
                            <li>
                              • +{plan.maxApartments - currentPlan.maxApartments} apartamentos
                            </li>
                          )}
                          {plan.maxAdmins > currentPlan.maxAdmins && (
                            <li>
                              • +{plan.maxAdmins - currentPlan.maxAdmins} administradores
                            </li>
                          )}
                          {plan.features.length > currentPlan.features.length && (
                            <li>
                              • {plan.features.length - currentPlan.features.length} recursos adicionais
                            </li>
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer Note */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-900">
            <strong>Nota:</strong> Ao fazer upgrade, você será cobrado proporcionalmente
            pelo tempo restante do período atual. O novo plano entrará em vigor imediatamente.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
