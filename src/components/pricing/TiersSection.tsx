'use client';

import { useState, useEffect } from 'react';
import { TierCard } from './TierCard';
import { Reveal } from '@/components/landing/Reveal';
import { pricingConfig, PricingTier } from '@/config/pricing';
import { cn } from '@/lib/utils';

type StripePlan = {
  id: string;
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  maxApartments: number | null;
  maxAdmins: number | null;
  features: string[];
};

function getDescription(maxApartments: number | null): string {
  // Sem limite (null, 0 ou negativo) é o plano maior — antes caía na descrição do plano de entrada.
  if (maxApartments === null || maxApartments <= 0 || maxApartments > 200) {
    return 'Para grandes condomínios e redes';
  }
  if (maxApartments <= 50) return 'Para condomínios pequenos começarem sem papel';
  return 'Para condomínios de pequeno e médio porte';
}

// Intervalos que encolhem: o grupo chega como uma onda (total de 120ms).
const delays = [0, 70, 120];

export function TiersSection() {
  const [plans, setPlans] = useState<PricingTier[]>(pricingConfig.tiers);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStripePrices() {
      try {
        const response = await fetch('/api/public/plans');
        if (response.ok) {
          const data = await response.json();
          const stripePlans: StripePlan[] = data.plans;

          const updatedTiers: PricingTier[] = stripePlans.map((plan, index) => {
            const isHighlight = index === Math.floor(stripePlans.length / 2);

            return {
              id: plan.id,
              name: plan.name.toUpperCase(),
              price: plan.monthlyPrice,
              quarterlyPrice: plan.annualPrice / 4,
              description: getDescription(plan.maxApartments),
              features: plan.features,
              cta: plan.monthlyPrice === 0
                ? 'Começar grátis'
                : `Assinar por R$ ${plan.monthlyPrice.toFixed(2).replace('.', ',')}/mês`,
              badge: isHighlight ? 'Mais popular' : null,
              highlight: isHighlight,
            };
          });

          if (updatedTiers.length > 0) setPlans(updatedTiers);
        }
      } catch (error) {
        console.error('Erro ao buscar preços da Stripe:', error);
        // Mantém os preços padrão da configuração
      } finally {
        setLoading(false);
      }
    }

    fetchStripePrices();
  }, []);

  return (
    <section id="precos" className="scroll-mt-16 border-t border-line bg-paper py-24 sm:py-32">
      <div className="mx-auto w-full max-w-6xl px-6">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-slate-500">Planos</p>
          <h2 className="mt-5 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-ink text-balance">
            Preço que cabe na taxa do condomínio.
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-slate-600">
            Todos os planos incluem suporte e atualizações. Teste por 7 dias, sem cartão de crédito.
          </p>
        </Reveal>

        {loading ? (
          // Mesma grade e mesma altura dos cartões: quando os preços chegam, nada pula.
          <div aria-hidden className="mt-16 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <div key={index} className="h-[34rem] animate-pulse rounded-2xl border border-line bg-paper-raised" />
            ))}
          </div>
        ) : (
          <div className={cn('mt-16 grid grid-cols-1 gap-4', plans.length >= 3 ? 'lg:grid-cols-3' : 'md:grid-cols-2')}>
            {plans.map((tier, index) => (
              <Reveal key={tier.id} delay={delays[Math.min(index, delays.length - 1)]} rise={10}>
                <TierCard tier={tier} />
              </Reveal>
            ))}
          </div>
        )}

        <p className="mt-10 text-sm text-slate-500">
          Cancele quando quiser · Sem taxa de cancelamento
        </p>
      </div>
    </section>
  );
}
