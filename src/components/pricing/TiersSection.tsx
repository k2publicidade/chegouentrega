'use client';

import { motion } from 'framer-motion';
import { TierCard } from './TierCard';
import { pricingConfig } from '@/config/pricing';

export function TiersSection() {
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
          {pricingConfig.tiers.map((tier, index) => (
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
