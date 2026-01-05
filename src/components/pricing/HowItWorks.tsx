'use client';

import { motion } from 'framer-motion';
import { ScanLine, Bell, ShieldCheck, ArrowRight } from 'lucide-react';

const steps = [
  {
    icon: ScanLine,
    title: 'PORTEIRO',
    subtitle: 'Scan QR',
    description: 'Registra na plataforma com um simples scan',
    color: 'blue',
    bgColor: 'bg-blue-500',
    lightBgColor: 'bg-blue-50',
    textColor: 'text-blue-600',
  },
  {
    icon: Bell,
    title: 'MORADOR',
    subtitle: 'Recebe notificação',
    description: 'Vem buscar em 1 minuto',
    color: 'emerald',
    bgColor: 'bg-emerald-500',
    lightBgColor: 'bg-emerald-50',
    textColor: 'text-emerald-600',
  },
  {
    icon: ShieldCheck,
    title: 'VOCÊ',
    subtitle: 'Controla tudo',
    description: 'Dorme tranquilo (sem extravio)',
    color: 'purple',
    bgColor: 'bg-purple-500',
    lightBgColor: 'bg-purple-50',
    textColor: 'text-purple-600',
  },
];

export function HowItWorks() {
  return (
    <section className="py-16 md:py-24 bg-white">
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
            Como funciona (em 3 passos)
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Simples como enviar uma mensagem no WhatsApp
          </p>
        </motion.div>

        {/* Steps */}
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connector Lines (Desktop) */}
            <div className="hidden md:block absolute top-1/2 left-1/4 right-1/4 h-0.5 bg-slate-200 -translate-y-8" />

            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="relative"
              >
                {/* Arrow (Mobile) */}
                {index < steps.length - 1 && (
                  <div className="md:hidden flex justify-center my-4">
                    <ArrowRight className="w-6 h-6 text-slate-300 rotate-90" />
                  </div>
                )}

                {/* Step Card */}
                <div className={`${step.lightBgColor} rounded-2xl p-6 md:p-8 text-center relative`}>
                  {/* Step Number */}
                  <div className="absolute -top-3 -right-3 w-8 h-8 bg-slate-900 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {index + 1}
                  </div>

                  {/* Icon */}
                  <div className={`w-16 h-16 ${step.bgColor} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                    <step.icon className="w-8 h-8 text-white" />
                  </div>

                  {/* Content */}
                  <h3 className={`text-xs font-black uppercase tracking-widest ${step.textColor} mb-1`}>
                    {step.title}
                  </h3>
                  <p className="text-xl font-bold text-slate-900 mb-2">
                    {step.subtitle}
                  </p>
                  <p className="text-sm text-slate-600">
                    {step.description}
                  </p>
                </div>

                {/* Arrow (Desktop) */}
                {index < steps.length - 1 && (
                  <div className="hidden md:flex absolute top-1/2 -right-4 -translate-y-4 z-10">
                    <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md border border-slate-100">
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mt-16 max-w-3xl mx-auto"
        >
          <div className="bg-slate-50 rounded-2xl p-8">
            <div className="grid grid-cols-3 gap-8 text-center">
              <div>
                <p className="text-3xl md:text-4xl font-black text-slate-900">-2h</p>
                <p className="text-sm text-slate-500 mt-1">tempo do porteiro/dia</p>
              </div>
              <div>
                <p className="text-3xl md:text-4xl font-black text-emerald-500">100%</p>
                <p className="text-sm text-slate-500 mt-1">entregas rastreadas</p>
              </div>
              <div>
                <p className="text-3xl md:text-4xl font-black text-primary">0</p>
                <p className="text-sm text-slate-500 mt-1">reclamações</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
