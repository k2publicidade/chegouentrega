'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Package, Bell, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pricingConfig } from '@/config/pricing';

export function Hero() {
  return (
    <section className="relative min-h-[60vh] md:min-h-[80vh] flex items-center overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-brand-dark/10 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 py-16 md:py-24 relative z-10">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left Column - Text */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center md:text-left"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Oferta Especial: 20 vagas para Condomínios Fundadores
            </motion.div>

            {/* Headline */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 leading-tight mb-6">
              <span className="text-gradient">{pricingConfig.headline}</span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg md:text-xl text-slate-600 mb-8 max-w-lg mx-auto md:mx-0">
              {pricingConfig.subheadline}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <Link href="/register">
                <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white font-bold shadow-lg shadow-primary/30 tap-feedback">
                  {pricingConfig.founders.cta}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto font-semibold"
                onClick={() => {
                  document.getElementById('tiers')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Ver todos os planos
              </Button>
            </div>

            {/* Microcopy */}
            <p className="mt-6 text-sm text-slate-500">
              {pricingConfig.microcopy}
            </p>
          </motion.div>

          {/* Right Column - Illustration */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="hidden md:block"
          >
            <div className="relative">
              {/* Main Visual */}
              <div className="relative bg-white rounded-2xl shadow-2xl p-8 border border-slate-100">
                {/* Step Cards */}
                <div className="space-y-6">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.4 }}
                    className="flex items-center gap-4 p-4 bg-blue-50 rounded-xl"
                  >
                    <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center shrink-0">
                      <Package className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Porteiro</p>
                      <p className="text-sm text-slate-600">Faz scan do QR code</p>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.6 }}
                    className="flex items-center gap-4 p-4 bg-emerald-50 rounded-xl"
                  >
                    <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center shrink-0">
                      <Bell className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Morador</p>
                      <p className="text-sm text-slate-600">Recebe notificação instantânea</p>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.8 }}
                    className="flex items-center gap-4 p-4 bg-purple-50 rounded-xl"
                  >
                    <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center shrink-0">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Administrador</p>
                      <p className="text-sm text-slate-600">Controla tudo com relatórios</p>
                    </div>
                  </motion.div>
                </div>

                {/* Stats */}
                <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-black text-primary">2h</p>
                    <p className="text-xs text-slate-500">economizadas/dia</p>
                  </div>
                  <div>
                    <p className="text-2xl font-black text-emerald-500">1min</p>
                    <p className="text-xs text-slate-500">para retirar</p>
                  </div>
                  <div>
                    <p className="text-2xl font-black text-purple-500">0</p>
                    <p className="text-xs text-slate-500">extravios</p>
                  </div>
                </div>
              </div>

              {/* Floating Elements */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-4 -right-4 bg-gradient-to-r from-[#037fd2] to-[#0204bf] text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg"
              >
                7 dias grátis
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
