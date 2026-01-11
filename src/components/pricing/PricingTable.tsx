'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PricingCard } from './PricingCard';
import { BillingPeriodToggle, type BillingPeriod } from './BillingPeriodToggle';
import { FeatureComparison } from './FeatureComparison';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';

export interface Plan {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  semiannualPrice: number | null;
  annualPrice: number;
  maxApartments: number;
  maxAdmins: number;
  features: string[];
  isPopular?: boolean;
}

interface PricingTableProps {
  plans: Plan[];
  onSelectPlan?: (planId: string, billingPeriod: BillingPeriod) => void;
  showComparison?: boolean;
  currentPlanId?: string;
  registerPath?: string;
  className?: string;
}

export function PricingTable({
  plans,
  onSelectPlan,
  showComparison = true,
  currentPlanId,
  registerPath = '/admin/register',
  className,
}: PricingTableProps) {
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>('monthly');
  const router = useRouter();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        setIsAuthenticated(!!user);
      } catch (error) {
        console.error('Erro ao verificar autenticação:', error);
        setIsAuthenticated(false);
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuth();
  }, []);

  const handleSelectPlan = async (planId: string) => {
    if (onSelectPlan) {
      onSelectPlan(planId, billingPeriod);
      return;
    }

    if (isCheckingAuth) {
      return;
    }

    if (isAuthenticated) {
      setIsLoading(true);
      try {
        const response = await fetch('/api/admin/checkout/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            planId,
            billingPeriod,
            mode: 'subscription',
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();

          if (response.status === 401) {
            setIsAuthenticated(false);
            router.push(`${registerPath}?plan=${planId}&period=${billingPeriod}`);
            return;
          }

          throw new Error(errorData.error || 'Erro ao criar checkout');
        }

        const data = await response.json();

        if (data.url) {
          window.location.href = data.url;
        } else {
          throw new Error('URL de checkout não retornada');
        }
      } catch (error) {
        console.error('Erro ao fazer checkout:', error);
        alert(error instanceof Error ? error.message : 'Erro ao criar checkout. Tente novamente.');
      } finally {
        setIsLoading(false);
      }
    } else {
      router.push(`${registerPath}?plan=${planId}&period=${billingPeriod}`);
    }
  };

  // Sort plans by price (lowest to highest)
  const sortedPlans = [...plans].sort(
    (a, b) => a.monthlyPrice - b.monthlyPrice
  );

  // Find the Pro plan (middle tier) to mark as recommended
  const middlePlanIndex = Math.floor(sortedPlans.length / 2);

  return (
    <div className={cn('w-full space-y-12', className)}>
      {/* Billing Period Toggle */}
      <div className="flex justify-center">
        <BillingPeriodToggle
          value={billingPeriod}
          onChange={setBillingPeriod}
        />
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid gap-8 lg:grid-cols-3 lg:gap-6">
        {sortedPlans.map((plan, index) => {
          const isRecommended = index === middlePlanIndex;
          const isCurrentPlan = currentPlanId === plan.id;

          return (
            <PricingCard
              key={plan.id}
              name={plan.name}
              description={plan.description}
              monthlyPrice={plan.monthlyPrice}
              semiannualPrice={plan.semiannualPrice}
              annualPrice={plan.annualPrice}
              billingPeriod={billingPeriod}
              features={plan.features}
              maxApartments={plan.maxApartments}
              maxAdmins={plan.maxAdmins}
              isRecommended={isRecommended}
              isPopular={plan.isPopular ?? isRecommended}
              onSelect={() => handleSelectPlan(plan.id)}
              disabled={isLoading || isCheckingAuth}
              ctaText={
                isLoading
                  ? 'Processando...'
                  : isCurrentPlan
                  ? 'Plano Atual'
                  : billingPeriod === 'monthly'
                  ? 'Começar Trial Grátis'
                  : billingPeriod === 'semiannual'
                  ? 'Assinar Agora (6 meses)'
                  : 'Assinar Agora (12 meses)'
              }
            />
          );
        })}
      </div>

      {/* Feature Comparison Table */}
      {showComparison && (
        <div className="mt-16">
          <FeatureComparison
            plans={sortedPlans.map((plan) => ({
              name: plan.name,
              maxApartments: plan.maxApartments,
              maxAdmins: plan.maxAdmins,
              features: plan.features,
            }))}
          />
        </div>
      )}

      {/* FAQs */}
      <div className="mt-16 mx-auto max-w-3xl space-y-8">
        <h2 className="text-3xl font-bold text-center">
          Perguntas Frequentes
        </h2>

        <div className="space-y-6">
          <div className="space-y-2">
            <h3 className="font-semibold text-lg">
              Como funciona o trial de 7 dias?
            </h3>
            <p className="text-muted-foreground">
              Ao se registrar, você tem 7 dias para experimentar todos os
              recursos do plano escolhido gratuitamente. Não é necessário
              cartão de crédito para começar. Após o período de trial, você
              pode assinar o plano para continuar usando o sistema.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-lg">
              Posso mudar de plano depois?
            </h3>
            <p className="text-muted-foreground">
              Sim! Você pode fazer upgrade ou downgrade do seu plano a
              qualquer momento. Ao fazer upgrade, você paga apenas a diferença
              proporcional ao período restante. Ao fazer downgrade, o crédito
              restante será aplicado ao próximo período.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-lg">
              O que acontece se eu atingir o limite do meu plano?
            </h3>
            <p className="text-muted-foreground">
              Quando você atingir 90% do limite, receberá um aviso sugerindo
              fazer upgrade. Você ainda poderá usar o sistema até atingir
              110% do limite (buffer de segurança). Após isso, será necessário
              fazer upgrade para continuar adicionando novos recursos.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-lg">
              Como funciona a cobrança semestral e anual?
            </h3>
            <p className="text-muted-foreground">
              Ao escolher o plano semestral (6 meses) ou anual (12 meses),
              você paga antecipadamente e recebe um desconto significativo.
              O valor é cobrado uma única vez no início do período escolhido,
              e você economiza até 25% em comparação com o pagamento mensal.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-lg">
              Posso cancelar minha assinatura a qualquer momento?
            </h3>
            <p className="text-muted-foreground">
              Sim, você pode cancelar sua assinatura a qualquer momento sem
              taxas de cancelamento. Se você tiver um plano anual ou
              semestral, continuará tendo acesso até o final do período pago.
              Não oferecemos reembolso proporcional para cancelamentos
              antecipados.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
