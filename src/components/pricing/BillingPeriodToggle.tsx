'use client';

import { useState } from 'react';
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
    <div className={cn('flex flex-col items-center gap-3', className)}>
      <div className="inline-flex items-center gap-2 rounded-lg bg-muted p-1">
        {PERIODS.map((period) => (
          <button
            key={period.value}
            onClick={() => onChange(period.value)}
            className={cn(
              'relative px-4 py-2 text-sm font-medium transition-all duration-200',
              'rounded-md',
              value === period.value
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {period.label}
            {period.discount && value === period.value && (
              <span className="ml-2 text-xs text-green-600 dark:text-green-400">
                {period.discount}
              </span>
            )}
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
