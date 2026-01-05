'use client';

import { Check, Star, Zap, Crown, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { type PricingTier, formatPrice } from '@/config/pricing';
import { cn } from '@/lib/utils';
import { useEffect, useRef } from 'react';

interface GlowCardProps {
  children: React.ReactNode;
  className?: string;
}

const GlowCard: React.FC<GlowCardProps> = ({ children, className = '' }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncPointer = (e: PointerEvent) => {
      const { clientX: x, clientY: y } = e;

      if (cardRef.current) {
        cardRef.current.style.setProperty('--x', x.toFixed(2));
        cardRef.current.style.setProperty('--xp', (x / window.innerWidth).toFixed(2));
        cardRef.current.style.setProperty('--y', y.toFixed(2));
        cardRef.current.style.setProperty('--yp', (y / window.innerHeight).toFixed(2));
      }
    };

    document.addEventListener('pointermove', syncPointer);
    return () => document.removeEventListener('pointermove', syncPointer);
  }, []);

  const getInlineStyles = () => {
    return {
      '--base': 210,
      '--spread': 200,
      '--radius': '14',
      '--border': '2',
      '--backdrop': 'hsl(0 0% 100% / 0.05)',
      '--backup-border': 'var(--backdrop)',
      '--size': '200',
      '--outer': '1',
      '--border-size': 'calc(var(--border, 2) * 1px)',
      '--spotlight-size': 'calc(var(--size, 150) * 1px)',
      '--hue': 'calc(var(--base) + (var(--xp, 0) * var(--spread, 0)))',
      backgroundImage: `radial-gradient(
        var(--spotlight-size) var(--spotlight-size) at
        calc(var(--x, 0) * 1px)
        calc(var(--y, 0) * 1px),
        hsl(var(--hue, 210) calc(var(--saturation, 100) * 1%) calc(var(--lightness, 70) * 1%) / var(--bg-spot-opacity, 0.1)), transparent
      )`,
      backgroundColor: 'var(--backdrop, transparent)',
      backgroundSize: 'calc(100% + (2 * var(--border-size))) calc(100% + (2 * var(--border-size)))',
      backgroundPosition: '50% 50%',
      backgroundAttachment: 'fixed',
      border: 'var(--border-size) solid var(--backup-border)',
      position: 'relative' as const,
      touchAction: 'none' as const,
    } as React.CSSProperties;
  };

  const beforeAfterStyles = `
    [data-glow]::before,
    [data-glow]::after {
      pointer-events: none;
      content: "";
      position: absolute;
      inset: calc(var(--border-size) * -1);
      border: var(--border-size) solid transparent;
      border-radius: calc(var(--radius) * 1px);
      background-attachment: fixed;
      background-size: calc(100% + (2 * var(--border-size))) calc(100% + (2 * var(--border-size)));
      background-repeat: no-repeat;
      background-position: 50% 50%;
      mask: linear-gradient(transparent, transparent), linear-gradient(white, white);
      mask-clip: padding-box, border-box;
      mask-composite: intersect;
    }

    [data-glow]::before {
      background-image: radial-gradient(
        calc(var(--spotlight-size) * 0.75) calc(var(--spotlight-size) * 0.75) at
        calc(var(--x, 0) * 1px)
        calc(var(--y, 0) * 1px),
        hsl(var(--hue, 210) calc(var(--saturation, 100) * 1%) calc(var(--lightness, 50) * 1%) / var(--border-spot-opacity, 1)), transparent 100%
      );
      filter: brightness(2);
    }

    [data-glow]::after {
      background-image: radial-gradient(
        calc(var(--spotlight-size) * 0.5) calc(var(--spotlight-size) * 0.5) at
        calc(var(--x, 0) * 1px)
        calc(var(--y, 0) * 1px),
        hsl(0 100% 100% / var(--border-light-opacity, 1)), transparent 100%
      );
    }

    [data-glow] [data-glow] {
      position: absolute;
      inset: 0;
      will-change: filter;
      opacity: var(--outer, 1);
      border-radius: calc(var(--radius) * 1px);
      border-width: calc(var(--border-size) * 20);
      filter: blur(calc(var(--border-size) * 10));
      background: none;
      pointer-events: none;
      border: none;
    }

    [data-glow] > [data-glow]::before {
      inset: -10px;
      border-width: 10px;
    }
  `;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: beforeAfterStyles }} />
      <div
        ref={cardRef}
        data-glow
        style={getInlineStyles()}
        className={cn(
          "rounded-2xl relative shadow-2xl backdrop-blur-sm",
          className
        )}
      >
        <div data-glow></div>
        {children}
      </div>
    </>
  );
};

interface TierCardProps {
  tier: PricingTier;
  index: number;
}

export function TierCard({ tier, index }: TierCardProps) {
  const isHighlighted = tier.highlight;

  const getIcon = () => {
    if (tier.id === 'complete') return <Zap className="h-6 w-6" />;
    if (isHighlighted) return <Crown className="h-6 w-6" />;
    return <Sparkles className="h-6 w-6" />;
  };

  const cardContent = (
    <Card
      className={cn(
        'relative overflow-visible h-full flex flex-col transition-all duration-300',
        isHighlighted
          ? 'border-2 border-[#037fd2] shadow-2xl shadow-[#037fd2]/20 bg-gradient-to-br from-[#037fd2] to-[#0204bf]'
          : tier.id === 'complete'
          ? 'bg-slate-900 text-white border-slate-800 border-2 hover:border-slate-700'
          : 'border-2 border-slate-200 shadow-md bg-gradient-to-b from-white to-blue-50 hover:border-[#037fd2]/50'
      )}
    >
      {/* Badge - Posicionado acima do card */}
      {tier.badge && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-20">
          <Badge className="bg-gradient-to-r from-[#037fd2] to-[#0204bf] text-white px-4 py-1.5 text-xs font-bold shadow-lg whitespace-nowrap">
            <Star className="w-3 h-3 mr-1 fill-current" />
            {tier.badge}
          </Badge>
        </div>
      )}

      {/* Premium Icon for COMPLETO */}
      {tier.id === 'complete' && (
        <div className="absolute top-4 right-4">
          <Zap className="w-6 h-6 text-[#037fd2] fill-[#037fd2]" />
        </div>
      )}

      <CardHeader className={cn('pt-10 pb-4', tier.badge && 'pt-12')}>
        {/* Icon Container */}
        <div className={cn(
          "w-14 h-14 rounded-xl flex items-center justify-center mb-4",
          isHighlighted
            ? "bg-white/20 text-white backdrop-blur-sm"
            : tier.id === 'complete'
            ? "bg-gradient-to-br from-[#037fd2] to-[#0204bf] text-white"
            : "bg-gradient-to-br from-[#037fd2] to-[#0204bf] text-white"
        )}>
          {getIcon()}
        </div>

        <CardTitle
          className={cn(
            'text-2xl font-black tracking-tight',
            isHighlighted ? 'text-white' : tier.id === 'complete' ? 'text-white' : 'text-slate-900'
          )}
        >
          {tier.name}
        </CardTitle>
        <CardDescription
          className={cn(
            'text-sm',
            isHighlighted ? 'text-white/80' : tier.id === 'complete' ? 'text-slate-400' : 'text-slate-500'
          )}
        >
          {tier.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6 flex-1 flex flex-col">
        {/* Price */}
        <div className="space-y-1">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex items-baseline gap-2"
          >
            <span
              className={cn(
                'text-5xl font-black',
                isHighlighted ? 'text-white' : tier.id === 'complete' ? 'text-white' : 'text-foreground'
              )}
            >
              {formatPrice(tier.price)}
            </span>
            {tier.price > 0 && (
              <span
                className={cn(
                  'text-sm font-medium',
                  isHighlighted ? 'text-white/70' : tier.id === 'complete' ? 'text-slate-400' : 'text-slate-500'
                )}
              >
                /mês
              </span>
            )}
          </motion.div>
          {tier.price > 0 && (
            <p
              className={cn(
                'text-xs',
                isHighlighted ? 'text-white/60' : tier.id === 'complete' ? 'text-slate-500' : 'text-slate-400'
              )}
            >
              ou {formatPrice(tier.quarterlyPrice)} trimestral
            </p>
          )}
          {tier.price === 0 && (
            <p className={cn(
              'text-xs font-medium',
              isHighlighted ? 'text-white/80' : 'text-emerald-600'
            )}>
              Sem compromisso, comece agora
            </p>
          )}
        </div>

        {/* Features */}
        <ul className="space-y-3 flex-1">
          {tier.features.map((feature, featureIndex) => (
            <motion.li
              key={featureIndex}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + featureIndex * 0.05 }}
              className="flex items-start gap-3"
            >
              <Check
                className={cn(
                  'w-5 h-5 mt-0.5 shrink-0',
                  isHighlighted
                    ? 'text-white'
                    : tier.id === 'complete'
                    ? 'text-emerald-400'
                    : 'text-[#037fd2]'
                )}
              />
              <span
                className={cn(
                  'text-sm',
                  isHighlighted ? 'text-white/90' : tier.id === 'complete' ? 'text-slate-300' : 'text-slate-600'
                )}
              >
                {feature}
              </span>
            </motion.li>
          ))}
        </ul>

        {/* CTA Button */}
        <Link href="/register" className="block mt-auto">
          <Button
            className={cn(
              'w-full font-bold transition-all group relative overflow-hidden',
              isHighlighted
                ? 'bg-white text-[#037fd2] hover:bg-white/90 shadow-lg'
                : tier.id === 'complete'
                ? 'bg-gradient-to-r from-[#037fd2] to-[#0204bf] text-white hover:opacity-90'
                : 'bg-gradient-to-r from-[#037fd2] to-[#0204bf] text-white hover:opacity-90'
            )}
            size="lg"
          >
            <span className="relative z-10">{tier.cta}</span>
            {!isHighlighted && (
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-[#0204bf] to-[#037fd2]"
                initial={{ x: "-100%" }}
                whileHover={{ x: 0 }}
                transition={{ duration: 0.3 }}
              />
            )}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: 0.6,
        delay: index * 0.2,
        type: "spring",
        stiffness: 100
      }}
      whileHover={{
        y: -10,
        transition: { duration: 0.3 }
      }}
      className={cn(
        'relative',
        isHighlighted && 'md:-mt-6 md:mb-6 z-10'
      )}
    >
      {isHighlighted ? (
        <GlowCard className="h-full">
          {cardContent}
        </GlowCard>
      ) : (
        cardContent
      )}
    </motion.div>
  );
}
