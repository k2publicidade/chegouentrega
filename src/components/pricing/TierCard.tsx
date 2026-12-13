import Link from 'next/link';
import { Check } from 'lucide-react';
import { type PricingTier, formatPrice } from '@/config/pricing';
import { cn } from '@/lib/utils';

interface TierCardProps {
  tier: PricingTier;
}

/**
 * Cartão de plano.
 *
 * Sem animação própria: quem revela o grupo é a seção (uma entrada por
 * contêiner). O cartão não sobe no hover — o que é clicável aqui é o botão,
 * e é ele que responde ao toque. O plano em destaque se diferencia por
 * superfície (tinta), não por brilho seguindo o cursor.
 */
export function TierCard({ tier }: TierCardProps) {
  const featured = tier.highlight;

  return (
    <article
      className={cn(
        'relative flex h-full flex-col rounded-2xl border p-5 sm:p-8',
        featured ? 'border-ink bg-ink text-white shadow-ticket' : 'border-line bg-paper-raised text-ink'
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-mono text-xs uppercase tracking-[0.18em]">{tier.name}</h3>
        {tier.badge && (
          <span className="rounded-full bg-primary px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white">
            {tier.badge}
          </span>
        )}
      </div>

      <p className="mt-8 flex flex-wrap items-baseline gap-2">
        <span className="tabular font-display text-4xl sm:text-5xl font-semibold tracking-[-0.03em]">
          {formatPrice(tier.price)}
        </span>
        {tier.price > 0 && (
          <span className={cn('text-sm', featured ? 'text-ink-muted' : 'text-slate-500')}>/mês</span>
        )}
      </p>
      <p className={cn('tabular mt-2 text-sm', featured ? 'text-ink-muted' : 'text-slate-500')}>
        {tier.price > 0 ? `ou ${formatPrice(tier.quarterlyPrice)} no trimestre` : 'Sem compromisso, comece agora'}
      </p>

      <p className={cn('mt-6 text-[15px] leading-relaxed', featured ? 'text-white/80' : 'text-slate-600')}>
        {tier.description}
      </p>

      <ul className={cn('mt-8 flex-1 space-y-3 border-t pt-8', featured ? 'border-white/10' : 'border-line')}>
        {tier.features.map((feature) => (
          <li key={feature} className="flex items-start gap-3 text-sm">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden />
            <span className={featured ? 'text-white/90' : 'text-slate-700'}>{feature}</span>
          </li>
        ))}
      </ul>

      <Link
        href="/register"
        className={cn(
          'mt-10 inline-flex h-12 items-center justify-center rounded-[10px] px-5 text-center text-sm font-medium',
          'transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          featured
            ? 'bg-white text-ink hover:bg-slate-100 focus-visible:ring-white focus-visible:ring-offset-ink'
            : 'border border-line bg-paper text-ink hover:border-slate-300 hover:bg-white focus-visible:ring-ink focus-visible:ring-offset-paper'
        )}
      >
        {tier.cta}
      </Link>
    </article>
  );
}
