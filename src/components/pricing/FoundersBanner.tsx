'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Gift, Check, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pricingConfig } from '@/config/pricing';

export function FoundersBanner() {
  return (
    <section className="py-12 md:py-16 bg-gradient-to-r from-[#037fd2] via-[#0356a8] to-[#0204bf]">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto"
        >
          <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 md:p-12 border border-white/20">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              {/* Left - Content */}
              <div>
                {/* Icon & Title */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <Gift className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-black text-white">
                    {pricingConfig.founders.title}
                  </h2>
                </div>

                {/* Description */}
                <p className="text-white/90 text-lg mb-6">
                  {pricingConfig.founders.description}
                </p>

                {/* Benefits */}
                <ul className="space-y-3 mb-8">
                  {pricingConfig.founders.benefits.map((benefit, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className="flex items-center gap-3"
                    >
                      <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center shrink-0">
                        <Check className="w-4 h-4 text-[#037fd2]" />
                      </div>
                      <span className="text-white font-medium">{benefit}</span>
                    </motion.li>
                  ))}
                </ul>

                {/* CTA */}
                <Link href="/register">
                  <Button
                    size="lg"
                    className="w-full md:w-auto bg-white text-[#037fd2] hover:bg-white/90 font-bold shadow-xl tap-feedback"
                  >
                    {pricingConfig.founders.cta}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>

              {/* Right - Urgency */}
              <div className="text-center md:text-right">
                <motion.div
                  animate={{ scale: [1, 1.02, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="inline-block bg-white rounded-2xl p-6 shadow-xl text-center"
                >
                  <div className="flex items-center justify-center gap-2 text-[#037fd2] mb-2">
                    <Clock className="w-5 h-5" />
                    <span className="font-bold text-sm uppercase tracking-wide">Vagas Limitadas</span>
                  </div>

                  <div className="text-5xl md:text-6xl font-black text-slate-900 mb-2">
                    {pricingConfig.founders.limit}
                  </div>

                  <p className="text-slate-600 font-medium">
                    condomínios restantes
                  </p>

                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <p className="text-sm text-slate-500">
                      Válido até <span className="font-bold text-slate-700">{pricingConfig.founders.deadline}</span>
                    </p>
                  </div>
                </motion.div>

                {/* Trust Badge */}
                <p className="mt-4 text-white/80 text-sm">
                  Dinheiro de volta em 7 dias se não gostar
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
