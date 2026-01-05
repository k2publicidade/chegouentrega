'use client';

import { Check, Star, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { type PricingTier, formatPrice } from '@/config/pricing';
import { cn } from '@/lib/utils';

interface TierCardProps {
  tier: PricingTier;
  index: number;
}

export function TierCard({ tier, index }: TierCardProps) {
  const isHighlighted = tier.highlight;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className={cn(
        'relative',
        isHighlighted && 'md:-mt-4 md:mb-4 z-10'
      )}
    >
      <Card
        className={cn(
          'relative overflow-hidden transition-all duration-300 hover:shadow-xl',
          isHighlighted
            ? 'border-2 border-primary shadow-xl ring-2 ring-primary/20 bg-gradient-to-b from-primary/5 to-transparent'
            : 'border border-slate-200 shadow-md hover:-translate-y-1',
          tier.id === 'complete' && 'bg-slate-900 text-white border-slate-800'
        )}
      >
        {/* Badge */}
        {tier.badge && (
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <Badge className="bg-primary text-white px-4 py-1 text-xs font-bold shadow-lg">
              <Star className="w-3 h-3 mr-1 fill-current" />
              {tier.badge}
            </Badge>
          </div>
        )}

        {/* Premium Icon for COMPLETO */}
        {tier.id === 'complete' && (
          <div className="absolute top-4 right-4">
            <Zap className="w-6 h-6 text-amber-400 fill-amber-400" />
          </div>
        )}

        <CardHeader className={cn('pt-8 pb-4', tier.badge && 'pt-10')}>
          <CardTitle
            className={cn(
              'text-xl font-black tracking-tight',
              tier.id === 'complete' ? 'text-white' : 'text-slate-900'
            )}
          >
            {tier.name}
          </CardTitle>
          <CardDescription
            className={cn(
              'text-sm',
              tier.id === 'complete' ? 'text-slate-400' : 'text-slate-500'
            )}
          >
            {tier.description}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Price */}
          <div className="space-y-1">
            <div className="flex items-baseline gap-1">
              <span
                className={cn(
                  'text-4xl font-black',
                  isHighlighted && 'text-primary',
                  tier.id === 'complete' && 'text-white'
                )}
              >
                {formatPrice(tier.price)}
              </span>
              {tier.price > 0 && (
                <span
                  className={cn(
                    'text-sm font-medium',
                    tier.id === 'complete' ? 'text-slate-400' : 'text-slate-500'
                  )}
                >
                  /mês
                </span>
              )}
            </div>
            {tier.price > 0 && (
              <p
                className={cn(
                  'text-xs',
                  tier.id === 'complete' ? 'text-slate-500' : 'text-slate-400'
                )}
              >
                ou {formatPrice(tier.quarterlyPrice)} trimestral
              </p>
            )}
            {tier.price === 0 && (
              <p className="text-xs text-emerald-600 font-medium">
                Sem compromisso, comece agora
              </p>
            )}
          </div>

          {/* Features */}
          <ul className="space-y-3">
            {tier.features.map((feature, featureIndex) => (
              <li key={featureIndex} className="flex items-start gap-3">
                <Check
                  className={cn(
                    'w-5 h-5 mt-0.5 shrink-0',
                    isHighlighted
                      ? 'text-primary'
                      : tier.id === 'complete'
                      ? 'text-emerald-400'
                      : 'text-emerald-500'
                  )}
                />
                <span
                  className={cn(
                    'text-sm',
                    tier.id === 'complete' ? 'text-slate-300' : 'text-slate-600'
                  )}
                >
                  {feature}
                </span>
              </li>
            ))}
          </ul>

          {/* CTA Button */}
          <Link href="/register" className="block">
            <Button
              className={cn(
                'w-full font-bold transition-all',
                isHighlighted
                  ? 'bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/30'
                  : tier.id === 'complete'
                  ? 'bg-white text-slate-900 hover:bg-slate-100'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              )}
              size="lg"
            >
              {tier.cta}
            </Button>
          </Link>
        </CardContent>
      </Card>
    </motion.div>
  );
}
