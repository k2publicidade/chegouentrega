'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { pricingConfig } from '@/config/pricing';
import { cn } from '@/lib/utils';

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="py-16 md:py-24 bg-slate-50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
            <HelpCircle className="w-4 h-4" />
            Perguntas frequentes
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-4">
            Tire suas dúvidas
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            As perguntas mais comuns sobre o Chegou Entrega
          </p>
        </motion.div>

        {/* FAQ List */}
        <div className="max-w-3xl mx-auto space-y-4">
          {pricingConfig.faq.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <Collapsible
                open={openIndex === index}
                onOpenChange={(open) => setOpenIndex(open ? index : null)}
              >
                <div
                  className={cn(
                    'bg-white rounded-xl border transition-all duration-200',
                    openIndex === index
                      ? 'border-primary shadow-md ring-2 ring-primary/10'
                      : 'border-slate-200 hover:border-slate-300'
                  )}
                >
                  <CollapsibleTrigger className="w-full">
                    <div className="flex items-center justify-between p-5 text-left">
                      <span
                        className={cn(
                          'font-semibold transition-colors',
                          openIndex === index ? 'text-primary' : 'text-slate-900'
                        )}
                      >
                        {item.question}
                      </span>
                      <ChevronDown
                        className={cn(
                          'w-5 h-5 text-slate-400 transition-transform duration-200 shrink-0 ml-4',
                          openIndex === index && 'rotate-180 text-primary'
                        )}
                      />
                    </div>
                  </CollapsibleTrigger>

                  <CollapsibleContent>
                    <AnimatePresence>
                      {openIndex === index && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="px-5 pb-5 pt-0">
                            <div className="pt-3 border-t border-slate-100">
                              <p className="text-slate-600 leading-relaxed">
                                {item.answer}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CollapsibleContent>
                </div>
              </Collapsible>
            </motion.div>
          ))}
        </div>

        {/* Contact CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-12 text-center"
        >
          <p className="text-slate-600 mb-4">
            Não encontrou sua pergunta?
          </p>
          <a
            href={pricingConfig.whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-primary font-semibold hover:underline"
          >
            Fale conosco no WhatsApp
            <span className="text-lg">💬</span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
