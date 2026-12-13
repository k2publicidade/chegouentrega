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
  semiannualPrice: number;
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
    status: string;
    currentPlan: Plan;
    billingPeriod: 'monthly' | 'semiannual' | 'annual';
    currentPeriodEnd: Date;
  } | null;
  availablePlans: Plan[];
}

type FlowStep = 'select' | 'preview' | 'processing';

export function UpgradeFlow({ currentSubscription, availablePlans }: UpgradeFlowProps) {
  const router = useRouter();
  const [step, setStep] = useState<FlowStep>('select');
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [selectedBillingPeriod, setSelectedBillingPeriod] = useState<'monthly' | 'semiannual' | 'annual'>(
    currentSubscription?.billingPeriod || 'monthly'
  );
  const [loading, setLoading] = useState(false);

  const currentPlanIndex = currentSubscription
    ? availablePlans.findIndex((p) => p.id === currentSubscription.planId)
    : -1;

  const handleSelectPlan = (plan: Plan) => {
    setSelectedPlan(plan);
    // If no current subscription OR in trial, go directly to checkout (no preview needed)
    // Trial users should pay full price, not prorated amount
    if (!currentSubscription || currentSubscription.status === 'TRIAL') {
      handleConfirmUpgrade(plan);
    } else {
      setStep('preview');
    }
  };

  const handleConfirmUpgrade = async (planToUpgrade?: Plan) => {
    const plan = planToUpgrade || selectedPlan;
    if (!plan) return;

    setLoading(true);
    try {
      const response = await fetch('/api/admin/billing/upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: plan.id,
          billingPeriod: selectedBillingPeriod,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao fazer upgrade');
      }

      const data = await response.json();

      // Check if it's an immediate upgrade (success: true) or needs checkout
      if (data.success) {
        // Immediate upgrade - show success with invoice details
        const invoiceAmount = new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL',
        }).format(data.invoice.amount);

        toast.success(
          `Upgrade realizado! Uma fatura de ${invoiceAmount} foi gerada e será cobrada no próximo ciclo.`,
          { duration: 5000 }
        );

        router.push('/admin/billing');
        router.refresh();
      } else if (data.checkoutUrl) {
        // Redirect to Stripe Checkout for new subscription
        window.location.href = data.checkoutUrl;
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
      <div className="space-y-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => router.push('/admin/billing')}
          className="gap-2 text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para Billing
        </Button>

        {/* Billing Period Toggle - Redesigned with 3 options */}
        <div className="bg-gradient-to-br from-blue-50 via-white to-indigo-50 rounded-3xl p-4 sm:p-8 border border-blue-100 shadow-sm">
          <div className="max-w-3xl mx-auto">
            <h3 className="text-lg font-black text-slate-900 mb-2 text-center">
              Escolha o Período de Pagamento
            </h3>
            <p className="text-sm text-slate-500 text-center mb-6">
              Economize até 25% com o plano anual
            </p>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <button
                onClick={() => setSelectedBillingPeriod('monthly')}
                className={`p-3 md:p-4 rounded-2xl border-2 transition-all duration-200 ${
                  selectedBillingPeriod === 'monthly'
                    ? 'border-blue-600 bg-blue-50 shadow-md'
                    : 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm'
                }`}
              >
                <div className="text-center">
                  <div className={`text-sm font-bold uppercase tracking-wider mb-1 ${
                    selectedBillingPeriod === 'monthly' ? 'text-blue-600' : 'text-slate-500'
                  }`}>
                    Mensal
                  </div>
                  <div className={`text-xs ${
                    selectedBillingPeriod === 'monthly' ? 'text-blue-600' : 'text-slate-400'
                  }`}>
                    Pague mensalmente
                  </div>
                </div>
              </button>
              <button
                onClick={() => setSelectedBillingPeriod('semiannual')}
                className={`p-3 md:p-4 rounded-2xl border-2 transition-all duration-200 relative ${
                  selectedBillingPeriod === 'semiannual'
                    ? 'border-purple-600 bg-purple-50 shadow-md'
                    : 'border-slate-200 bg-white hover:border-purple-300 hover:shadow-sm'
                }`}
              >
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-500 to-violet-500 text-white border-0 text-xs">
                  Economize 15%
                </Badge>
                <div className="text-center">
                  <div className={`text-sm font-bold uppercase tracking-wider mb-1 ${
                    selectedBillingPeriod === 'semiannual' ? 'text-purple-600' : 'text-slate-500'
                  }`}>
                    Semestral
                  </div>
                  <div className={`text-xs ${
                    selectedBillingPeriod === 'semiannual' ? 'text-purple-600' : 'text-slate-400'
                  }`}>
                    A cada 6 meses
                  </div>
                </div>
              </button>
              <button
                onClick={() => setSelectedBillingPeriod('annual')}
                className={`p-3 md:p-4 rounded-2xl border-2 transition-all duration-200 relative ${
                  selectedBillingPeriod === 'annual'
                    ? 'border-green-600 bg-green-50 shadow-md'
                    : 'border-slate-200 bg-white hover:border-green-300 hover:shadow-sm'
                }`}
              >
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 text-xs">
                  Economize 25%
                </Badge>
                <div className="text-center">
                  <div className={`text-sm font-bold uppercase tracking-wider mb-1 ${
                    selectedBillingPeriod === 'annual' ? 'text-green-600' : 'text-slate-500'
                  }`}>
                    Anual
                  </div>
                  <div className={`text-xs ${
                    selectedBillingPeriod === 'annual' ? 'text-green-600' : 'text-slate-400'
                  }`}>
                    Melhor custo-benefício
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Plans Grid - Redesigned */}
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {availablePlans.map((plan, index) => {
            // When no subscription, all plans are selectable
            const isCurrent = currentSubscription ? plan.id === currentSubscription.planId : false;
            const canUpgrade = currentSubscription ? index > currentPlanIndex : true;
            const price = selectedBillingPeriod === 'monthly'
              ? plan.monthlyPrice
              : selectedBillingPeriod === 'semiannual'
              ? plan.semiannualPrice
              : plan.annualPrice;
            const pricePerMonth = selectedBillingPeriod === 'monthly'
              ? price
              : selectedBillingPeriod === 'semiannual'
              ? price / 6
              : price / 12;
            const isRecommended = index === Math.floor(availablePlans.length / 2);

            return (
              <Card
                key={plan.id}
                className={`relative overflow-hidden transition-all duration-300 ${
                  isCurrent
                    ? 'border-2 border-blue-500 shadow-xl shadow-blue-100'
                    : canUpgrade
                    ? 'border-2 border-slate-200 hover:border-blue-400 hover:shadow-2xl hover:-translate-y-1 cursor-pointer'
                    : 'border-2 border-slate-100 opacity-60'
                } ${isRecommended && !isCurrent && canUpgrade ? 'ring-2 ring-orange-500/20' : ''}`}
                onClick={() => canUpgrade && !isCurrent && handleSelectPlan(plan)}
              >
                {/* Top Accent Bar */}
                {(isCurrent || (isRecommended && canUpgrade && !isCurrent)) && (
                  <div className={`h-1.5 w-full ${
                    isCurrent
                      ? 'bg-gradient-to-r from-blue-500 to-blue-600'
                      : 'bg-gradient-to-r from-orange-500 to-pink-500'
                  }`} />
                )}

                {/* Card Content */}
                <div className="p-4 sm:p-6 space-y-6">
                  {/* Badges */}
                  <div className="flex flex-wrap gap-2 min-h-[28px]">
                    {isCurrent && (
                      <Badge className="bg-blue-600 text-white border-0 px-3 py-1">
                        Plano Atual
                      </Badge>
                    )}
                    {isRecommended && !isCurrent && canUpgrade && (
                      <Badge className="bg-gradient-to-r from-orange-500 to-pink-500 text-white border-0 px-3 py-1">
                        ⭐ Recomendado
                      </Badge>
                    )}
                  </div>

                  {/* Plan Name */}
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 mb-2">
                      {plan.name}
                    </h3>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-4xl font-black text-blue-600">
                        {new Intl.NumberFormat('pt-BR', {
                          style: 'currency',
                          currency: 'BRL',
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        }).format(pricePerMonth)}
                      </span>
                      <span className="text-sm text-slate-500 font-semibold">
                        /mês
                      </span>
                    </div>
                    {selectedBillingPeriod === 'semiannual' && (
                      <p className="text-xs text-slate-500 mt-1">
                        {new Intl.NumberFormat('pt-BR', {
                          style: 'currency',
                          currency: 'BRL',
                        }).format(price)} cobrado semestralmente
                      </p>
                    )}
                    {selectedBillingPeriod === 'annual' && (
                      <p className="text-xs text-slate-500 mt-1">
                        {new Intl.NumberFormat('pt-BR', {
                          style: 'currency',
                          currency: 'BRL',
                        }).format(price)} cobrado anualmente
                      </p>
                    )}
                  </div>

                  {/* Limits */}
                  <div className="space-y-3 py-4 border-y border-slate-200">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-600 font-medium">Apartamentos</span>
                      <span className="text-lg font-black text-slate-900">
                        {plan.maxApartments === -1 ? '∞' : plan.maxApartments}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-600 font-medium">Administradores</span>
                      <span className="text-lg font-black text-slate-900">
                        {plan.maxAdmins === -1 ? '∞' : plan.maxAdmins}
                      </span>
                    </div>
                  </div>

                  {/* Features */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Recursos Inclusos
                    </h4>
                    <ul className="space-y-2.5">
                      {plan.features.slice(0, 5).map((feature, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <div className="mt-0.5 p-0.5 rounded-full bg-green-100">
                            <Check className="h-3.5 w-3.5 text-green-600" />
                          </div>
                          <span className="text-sm text-slate-700 leading-snug">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Button */}
                  <div className="pt-2">
                    {isCurrent ? (
                      <Button
                        variant="outline"
                        className="w-full h-auto min-h-12 whitespace-normal font-bold border-2"
                        disabled
                      >
                        Plano Atual
                      </Button>
                    ) : canUpgrade ? (
                      <Button
                        className={`w-full h-auto min-h-12 whitespace-normal font-bold text-white shadow-lg transition-all duration-200 ${
                          isRecommended
                            ? 'bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 shadow-orange-200'
                            : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-blue-200'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectPlan(plan);
                        }}
                      >
                        Selecionar Plano
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        className="w-full h-auto min-h-12 whitespace-normal font-bold"
                        disabled
                      >
                        Downgrade não disponível
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Additional Info */}
        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
          <p className="text-sm text-slate-600 text-center">
            💡 <span className="font-semibold">Dica:</span> Todos os planos incluem suporte prioritário e atualizações gratuitas.
            Você pode fazer upgrade a qualquer momento.
          </p>
        </div>
      </div>
    );
  }

  // Preview Step (only shown when upgrading from existing subscription)
  if (step === 'preview' && selectedPlan && currentSubscription) {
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
          onConfirm={() => handleConfirmUpgrade()}
          onCancel={() => setStep('select')}
          loading={loading}
        />
      </div>
    );
  }

  return null;
}
