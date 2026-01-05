'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, MessageCircle, Shield, Clock, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pricingConfig } from '@/config/pricing';

const trustBadges = [
  { icon: Shield, text: 'Dados criptografados' },
  { icon: Clock, text: 'Suporte rápido' },
  { icon: CreditCard, text: 'Pagamento seguro' },
];

export function CTAFooter() {
  return (
    <section className="py-16 md:py-24 bg-gradient-to-br from-brand-dark to-brand-light relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto text-center"
        >
          {/* Headline */}
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white mb-6">
            Pronto para acabar com os problemas de entrega?
          </h2>

          <p className="text-lg md:text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Junte-se aos condomínios que já economizam 2 horas por dia e eliminaram 100% dos extravios.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Link href="/register">
              <Button
                size="lg"
                className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white font-bold shadow-lg shadow-primary/30 tap-feedback px-8"
              >
                {pricingConfig.founders.cta}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>

            <Button
              size="lg"
              className="w-full sm:w-auto bg-white hover:bg-white/90 text-[#037fd2] font-bold shadow-lg shadow-white/20 tap-feedback px-8"
              onClick={() => {
                document.getElementById('tiers')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Ver planos detalhados
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>

          {/* Microcopy */}
          <p className="text-sm text-slate-400 mb-12">
            {pricingConfig.microcopy}
          </p>

          {/* Trust Badges */}
          <div className="flex flex-wrap justify-center gap-6 md:gap-10">
            {trustBadges.map((badge, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="flex items-center gap-2 text-slate-400"
              >
                <badge.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{badge.text}</span>
              </motion.div>
            ))}
          </div>

          {/* WhatsApp Link */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, delay: 0.4 }}
            className="mt-12 pt-8 border-t border-white/10"
          >
            <p className="text-slate-400 mb-4">
              Prefere falar com alguém?
            </p>
            <a
              href={pricingConfig.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-full font-semibold transition-colors shadow-lg"
            >
              <MessageCircle className="w-5 h-5" />
              Fale conosco no WhatsApp
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
