'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { BillingPeriodToggle, type BillingPeriod } from '@/components/pricing/BillingPeriodToggle';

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
}

interface PlanSelectorProps {
  plans: Plan[];
  selectedPlanId?: string;
  selectedBillingPeriod?: BillingPeriod;
  onPlanSelect: (planId: string, billingPeriod: BillingPeriod) => void;
  className?: string;
}

export function PlanSelector({
  plans,
  selectedPlanId,
  selectedBillingPeriod = 'monthly',
  onPlanSelect,
  className,
}: PlanSelectorProps) {
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>(selectedBillingPeriod);
  const [selectedId, setSelectedId] = useState<string | undefined>(selectedPlanId);

  const handlePlanSelect = (planId: string) => {
    setSelectedId(planId);
    onPlanSelect(planId, billingPeriod);
  };

  const handleBillingPeriodChange = (period: BillingPeriod) => {
    setBillingPeriod(period);
    if (selectedId) {
      onPlanSelect(selectedId, period);
    }
  };

  const getPrice = (plan: Plan) => {
    switch (billingPeriod) {
      case 'monthly':
        return plan.monthlyPrice;
      case 'semiannual':
        return plan.semiannualPrice || plan.monthlyPrice * 6;
      case 'annual':
        return plan.annualPrice;
    }
  };

  const getMonthlyEquivalent = (plan: Plan) => {
    const totalPrice = getPrice(plan);
    switch (billingPeriod) {
      case 'monthly':
        return totalPrice;
      case 'semiannual':
        return totalPrice / 6;
      case 'annual':
        return totalPrice / 12;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
    }).format(value);
  };

  // Sort plans by price
  const sortedPlans = [...plans].sort((a, b) => a.monthlyPrice - b.monthlyPrice);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Escolha seu Plano</h2>
        <p className="text-muted-foreground">
          Comece com <strong>7 dias grátis</strong> e cancele quando quiser
        </p>
      </div>

      {/* Billing Period Toggle */}
      <div className="flex justify-center">
        <BillingPeriodToggle value={billingPeriod} onChange={handleBillingPeriodChange} />
      </div>

      {/* Plans Grid */}
      <div className="grid gap-4 md:grid-cols-3">
        {sortedPlans.map((plan, index) => {
          const isSelected = selectedId === plan.id;
          const isRecommended = index === Math.floor(sortedPlans.length / 2);
          const price = getPrice(plan);
          const monthlyEquivalent = getMonthlyEquivalent(plan);

          return (
            <Card
              key={plan.id}
              className={cn(
                'relative cursor-pointer transition-all hover:shadow-md',
                isSelected && 'border-2 border-blue-600 shadow-lg',
                isRecommended && !isSelected && 'border-blue-200'
              )}
              onClick={() => handlePlanSelect(plan.id)}
            >
              {isRecommended && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white">
                    Recomendado
                  </span>
                </div>
              )}

              {isSelected && (
                <div className="absolute top-3 right-3">
                  <div className="rounded-full bg-blue-600 p-1">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                </div>
              )}

              <CardHeader className={cn(isRecommended && 'pt-6')}>
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription className="text-sm">{plan.description}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Pricing */}
                <div className="space-y-1">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold">{formatCurrency(price)}</span>
                    <span className="text-sm text-muted-foreground">
                      {billingPeriod === 'monthly' ? '/mês' : billingPeriod === 'semiannual' ? '/6 meses' : '/ano'}
                    </span>
                  </div>
                  {billingPeriod !== 'monthly' && (
                    <p className="text-xs text-muted-foreground">
                      Equivalente a {formatCurrency(monthlyEquivalent)}/mês
                    </p>
                  )}
                </div>

                {/* Limits */}
                <div className="space-y-1 border-t pt-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Apartamentos</span>
                    <span className="font-semibold">
                      {plan.maxApartments < 0 ? 'Ilimitado' : plan.maxApartments}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Administradores</span>
                    <span className="font-semibold">
                      {plan.maxAdmins < 0 ? 'Ilimitado' : plan.maxAdmins}
                    </span>
                  </div>
                </div>

                {/* Top Features (show first 3) */}
                <div className="space-y-2 border-t pt-3">
                  {plan.features.slice(0, 3).map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 shrink-0 text-green-600 mt-0.5" />
                      <span className="text-muted-foreground">{feature}</span>
                    </div>
                  ))}
                  {plan.features.length > 3 && (
                    <p className="text-xs text-muted-foreground">
                      +{plan.features.length - 3} recursos adicionais
                    </p>
                  )}
                </div>

                {/* Select Button */}
                <Button
                  className="w-full"
                  variant={isSelected ? 'default' : 'outline'}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlanSelect(plan.id);
                  }}
                >
                  {isSelected ? 'Selecionado' : 'Selecionar'}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Trial Info */}
      <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 text-center">
        <p className="text-sm text-blue-900">
          <strong>Trial de 7 dias grátis</strong> - Sem cartão de crédito necessário agora.
          Você só será cobrado após o período de trial.
        </p>
      </div>
    </div>
  );
}
