'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { TierCard } from './TierCard';
import { pricingConfig, PricingTier } from '@/config/pricing';

type StripePlan = {
  id: string;
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  maxApartments: number;
  maxAdmins: number;
  features: string[];
};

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

          // Map Stripe plans to PricingTier format
          const updatedTiers: PricingTier[] = stripePlans.map((plan, index) => {
            const isHighlight = index === Math.floor(stripePlans.length / 2);

            return {
              id: plan.id,
              name: plan.name.toUpperCase(),
              price: plan.monthlyPrice,
              quarterlyPrice: plan.annualPrice / 4, // Approximate quarterly from annual
              description: getDescription(plan.maxApartments),
              features: plan.features,
              cta: plan.monthlyPrice === 0
                ? 'Começar Grátis'
                : `Assinar por R$ ${plan.monthlyPrice.toFixed(2).replace('.', ',')}/mês`,
              badge: isHighlight ? 'MAIS POPULAR' : null,
              highlight: isHighlight,
            };
          });

          setPlans(updatedTiers);
        }
      } catch (error) {
        console.error('Erro ao buscar preços da Stripe:', error);
        // Keep default config prices on error
      } finally {
        setLoading(false);
      }
    }

    fetchStripePrices();
  }, []);

  function getDescription(maxApartments: number): string {
    if (maxApartments <= 50) return 'Para experimentar o sistema sem compromisso';
    if (maxApartments <= 200) return 'Para condomínios de pequeno e médio porte';
    return 'Para grandes condomínios e redes';
  }

  if (loading) {
    return (
      <section id="tiers" className="py-16 md:py-24 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="animate-pulse">
              <div className="h-10 bg-slate-200 rounded w-2/3 mx-auto mb-4"></div>
              <div className="h-6 bg-slate-200 rounded w-1/2 mx-auto mb-12"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-96 bg-slate-200 rounded-3xl"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="tiers" className="py-16 md:py-24 bg-slate-50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12 md:mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-4">
            Escolha o plano ideal para seu condomínio
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Todos os planos incluem suporte e atualizações. Comece com teste grátis de 7 dias.
          </p>
        </motion.div>

        {/* Tiers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto items-start">
          {plans.map((tier, index) => (
            <TierCard key={tier.id} tier={tier} index={index} />
          ))}
        </div>

        {/* Trust Indicators */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-12 text-center"
        >
          <p className="text-sm text-slate-500">
            Sem cartão de crédito para testar • Cancele quando quiser • Sem taxa de cancelamento
          </p>
        </motion.div>
      </div>
    </section>
  );
}
