'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { BillingPeriod } from './BillingPeriodToggle';

interface PlanFeature {
  text: string;
  included: boolean;
}

export interface PricingCardProps {
  name: string;
  description: string;
  monthlyPrice: number;
  semiannualPrice?: number | null;
  annualPrice: number;
  billingPeriod: BillingPeriod;
  features: string[];
  maxApartments: number;
  maxAdmins: number;
  isRecommended?: boolean;
  isPopular?: boolean;
  onSelect: () => void;
  ctaText?: string;
  className?: string;
  disabled?: boolean;
}

export function PricingCard({
  name,
  description,
  monthlyPrice,
  semiannualPrice,
  annualPrice,
  billingPeriod,
  features,
  maxApartments,
  maxAdmins,
  isRecommended = false,
  isPopular = false,
  onSelect,
  ctaText = 'Começar Trial Grátis',
  className,
  disabled = false,
}: PricingCardProps) {
  const getPrice = () => {
    switch (billingPeriod) {
      case 'monthly':
        return monthlyPrice;
      case 'semiannual':
        return semiannualPrice || monthlyPrice * 6;
      case 'annual':
        return annualPrice;
    }
  };

  const getMonthlyEquivalent = () => {
    const totalPrice = getPrice();
    switch (billingPeriod) {
      case 'monthly':
        return totalPrice;
      case 'semiannual':
        return totalPrice / 6;
      case 'annual':
        return totalPrice / 12;
    }
  };

  const getPeriodLabel = () => {
    switch (billingPeriod) {
      case 'monthly':
        return '/mês';
      case 'semiannual':
        return '/6 meses';
      case 'annual':
        return '/ano';
    }
  };

  const price = getPrice();
  const monthlyEquivalent = getMonthlyEquivalent();
  const periodLabel = getPeriodLabel();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
    }).format(value);
  };

  return (
    <Card
      className={cn(
        'relative flex flex-col',
        isRecommended && 'border-2 border-primary shadow-lg',
        className
      )}
    >
      {isPopular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <span className="inline-flex items-center rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-1 text-xs font-semibold text-white shadow-md">
            Mais Popular
          </span>
        </div>
      )}

      <CardHeader className={cn(isPopular && 'pt-8')}>
        <CardTitle className="text-2xl">{name}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>

      <CardContent className="flex-1 space-y-6">
        {/* Pricing */}
        <div className="space-y-2">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold tracking-tight">
              {formatCurrency(price)}
            </span>
            <span className="text-muted-foreground">{periodLabel}</span>
          </div>
          {billingPeriod !== 'monthly' && (
            <p className="text-sm text-muted-foreground">
              Equivalente a {formatCurrency(monthlyEquivalent)}/mês
            </p>
          )}
        </div>

        {/* Limits */}
        <div className="space-y-2 border-t pt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Apartamentos</span>
            <span className="font-semibold">
              {maxApartments < 0 ? 'Ilimitado' : maxApartments}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Administradores</span>
            <span className="font-semibold">
              {maxAdmins < 0 ? 'Ilimitado' : maxAdmins}
            </span>
          </div>
        </div>

        {/* Features */}
        <div className="space-y-3 border-t pt-4">
          {features.map((feature, index) => (
            <div key={index} className="flex items-start gap-3">
              <Check className="h-5 w-5 shrink-0 text-green-600 dark:text-green-400" />
              <span className="text-sm">{feature}</span>
            </div>
          ))}
        </div>
      </CardContent>

      <CardFooter>
        <Button
          onClick={onSelect}
          className="w-full"
          variant={isRecommended ? 'default' : 'outline'}
          size="lg"
          disabled={disabled}
        >
          {ctaText}
        </Button>
      </CardFooter>
    </Card>
  );
}
