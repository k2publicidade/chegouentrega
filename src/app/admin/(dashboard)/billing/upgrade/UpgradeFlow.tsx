'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Check } from 'lucide-react';
import { toast } from 'sonner';
import { UpgradePreview } from '@/components/admin/billing/UpgradePreview';

interface Plan {
  id: string;
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  maxApartments: number;
  maxAdmins: number;
  features: string[];
}

interface UpgradeFlowProps {
  currentSubscription: {
    id: string;
    planId: string;
    planName: string;
    currentPlan: Plan;
    billingPeriod: 'monthly' | 'annual';
    currentPeriodEnd: Date;
  };
  availablePlans: Plan[];
}

type FlowStep = 'select' | 'preview' | 'processing';

export function UpgradeFlow({ currentSubscription, availablePlans }: UpgradeFlowProps) {
  const router = useRouter();
  const [step, setStep] = useState<FlowStep>('select');
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [selectedBillingPeriod, setSelectedBillingPeriod] = useState<'monthly' | 'annual'>(
    currentSubscription.billingPeriod
  );
  const [loading, setLoading] = useState(false);

  const currentPlanIndex = availablePlans.findIndex(
    (p) => p.id === currentSubscription.planId
  );

  const handleSelectPlan = (plan: Plan) => {
    setSelectedPlan(plan);
    setStep('preview');
  };

  const handleConfirmUpgrade = async () => {
    if (!selectedPlan) return;

    setLoading(true);
    try {
      const response = await fetch('/api/admin/billing/upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newPlanId: selectedPlan.id,
          billingPeriod: selectedBillingPeriod,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao fazer upgrade');
      }

      const { checkoutUrl } = await response.json();

      if (checkoutUrl) {
        // Redirect to Stripe Checkout
        window.location.href = checkoutUrl;
      } else {
        toast.success('Upgrade realizado com sucesso!');
        router.push('/admin/billing');
        router.refresh();
      }
    } catch (error) {
      console.error('Upgrade error:', error);
      toast.error(error instanceof Error ? error.message : 'Erro ao processar upgrade');
      setLoading(false);
    }
  };

  // Plan Selection Step
  if (step === 'select') {
    return (
      <div className="space-y-6">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => router.push('/admin/billing')}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para Billing
        </Button>

        {/* Billing Period Toggle */}
        <Card className="p-6 bg-blue-50 border-blue-200">
          <h3 className="font-bold text-slate-900 mb-4">Período de Cobrança</h3>
          <div className="flex gap-3">
            <Button
              variant={selectedBillingPeriod === 'monthly' ? 'default' : 'outline'}
              onClick={() => setSelectedBillingPeriod('monthly')}
              className="flex-1"
            >
              Mensal
            </Button>
            <Button
              variant={selectedBillingPeriod === 'annual' ? 'default' : 'outline'}
              onClick={() => setSelectedBillingPeriod('annual')}
              className="flex-1"
            >
              Anual
              <Badge variant="secondary" className="ml-2 bg-green-100 text-green-700">
                Economize até 25%
              </Badge>
            </Button>
          </div>
        </Card>

        {/* Plans Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {availablePlans.map((plan, index) => {
            const isCurrent = plan.id === currentSubscription.planId;
            const canUpgrade = index > currentPlanIndex;
            const price = selectedBillingPeriod === 'monthly'
              ? plan.monthlyPrice
              : plan.annualPrice;
            const pricePerMonth = selectedBillingPeriod === 'monthly'
              ? price
              : price / 12;
            const isRecommended = index === Math.floor(availablePlans.length / 2);

            return (
              <Card
                key={plan.id}
                className={`relative p-6 ${
                  isCurrent
                    ? 'border-2 border-blue-500 bg-blue-50/30'
                    : canUpgrade
                    ? 'border-2 border-slate-200 hover:border-blue-300 hover:shadow-lg transition-all cursor-pointer'
                    : 'border-2 border-slate-100 opacity-50'
                }`}
                onClick={() => canUpgrade && !isCurrent && handleSelectPlan(plan)}
              >
                {/* Badges */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex gap-2">
                  {isCurrent && (
                    <Badge className="bg-blue-600">Plano Atual</Badge>
                  )}
                  {isRecommended && !isCurrent && canUpgrade && (
                    <Badge className="bg-gradient-to-r from-orange-500 to-pink-500">
                      Recomendado
                    </Badge>
                  )}
                </div>

                {/* Plan Info */}
                <div className="mt-2 space-y-4">
                  <div className="text-center">
                    <h3 className="text-xl font-black text-slate-900 mb-1">
                      {plan.name}
                    </h3>
                    <div className="text-3xl font-black text-blue-600">
                      {new Intl.NumberFormat('pt-BR', {
                        style: 'currency',
                        currency: 'BRL',
                      }).format(pricePerMonth)}
                    </div>
                    <div className="text-xs text-slate-500 font-semibold">
                      /mês {selectedBillingPeriod !== 'monthly' && '(cobrado anualmente)'}
                    </div>
                  </div>

                  {/* Limits */}
                  <div className="space-y-2 pt-4 border-t border-slate-200">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Apartamentos</span>
                      <span className="font-bold text-slate-900">
                        {plan.maxApartments === -1 ? '∞' : plan.maxApartments}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Administradores</span>
                      <span className="font-bold text-slate-900">
                        {plan.maxAdmins === -1 ? '∞' : plan.maxAdmins}
                      </span>
                    </div>
                  </div>

                  {/* Features */}
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Recursos
                    </div>
                    <ul className="space-y-2">
                      {plan.features.slice(0, 4).map((feature, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs">
                          <Check className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                          <span className="text-slate-700">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Button */}
                  {isCurrent ? (
                    <Button variant="outline" className="w-full" disabled>
                      Plano Atual
                    </Button>
                  ) : canUpgrade ? (
                    <Button
                      className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                      onClick={() => handleSelectPlan(plan)}
                    >
                      Selecionar Plano
                    </Button>
                  ) : (
                    <Button variant="outline" className="w-full" disabled>
                      Downgrade não disponível
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // Preview Step
  if (step === 'preview' && selectedPlan) {
    return (
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => setStep('select')}
          className="gap-2 mb-6"
          disabled={loading}
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para Seleção
        </Button>

        <UpgradePreview
          currentPlan={currentSubscription.currentPlan}
          targetPlan={selectedPlan}
          billingPeriod={selectedBillingPeriod}
          currentPeriodEnd={currentSubscription.currentPeriodEnd}
          onConfirm={handleConfirmUpgrade}
          onCancel={() => setStep('select')}
          loading={loading}
        />
      </div>
    );
  }

  return null;
}
