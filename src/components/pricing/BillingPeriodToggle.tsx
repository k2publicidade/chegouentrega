'use client';

import { cn } from '@/lib/utils';

export type BillingPeriod = 'monthly' | 'semiannual' | 'annual';

interface BillingPeriodToggleProps {
  value: BillingPeriod;
  onChange: (period: BillingPeriod) => void;
  className?: string;
}

const PERIODS: { value: BillingPeriod; label: string; discount?: string }[] = [
  { value: 'monthly', label: 'Mensal' },
  { value: 'semiannual', label: 'Semestral', discount: 'Economize 15%' },
  { value: 'annual', label: 'Anual', discount: 'Economize 25%' },
];

export function BillingPeriodToggle({
  value,
  onChange,
  className,
}: BillingPeriodToggleProps) {
  return (
    <div className={cn('flex w-full min-w-0 max-w-sm flex-col items-center gap-3', className)}>
      <div className="grid w-full grid-cols-[1fr_1.25fr_1fr] gap-1 rounded-lg bg-muted p-1">
        {PERIODS.map((period) => (
          <button
            type="button"
            aria-pressed={value === period.value}
            key={period.value}
            onClick={() => onChange(period.value)}
            className={cn(
              'relative min-h-11 px-1 py-2 text-xs sm:text-sm font-medium transition-all duration-200',
              'rounded-md',
              value === period.value
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {period.label}
          </button>
        ))}
      </div>
      {value !== 'monthly' && (
        <p className="text-sm text-muted-foreground animate-in fade-in slide-in-from-top-1 duration-200">
          {PERIODS.find((p) => p.value === value)?.discount}
        </p>
      )}
    </div>
  );
}
