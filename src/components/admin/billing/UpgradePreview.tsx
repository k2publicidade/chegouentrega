'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  TrendingUp,
  Calendar,
  CreditCard,
  Check,
  X,
  Calculator,
  Sparkles,
  Info
} from 'lucide-react';
import { toast } from 'sonner';

interface Plan {
  id: string;
  name: string;
  monthlyPrice: number;
  semiannualPrice: number;
  annualPrice: number;
  maxApartments: number;
  maxAdmins: number;
  features: string[];
}

interface UpgradePreviewProps {
  currentPlan: Plan;
  targetPlan: Plan;
  billingPeriod: 'monthly' | 'semiannual' | 'annual';
  currentPeriodEnd: Date;
  onConfirm?: () => void;
  onCancel?: () => void;
  loading?: boolean;
}

export function UpgradePreview({
  currentPlan,
  targetPlan,
  billingPeriod,
  currentPeriodEnd,
  onConfirm,
  onCancel,
  loading = false,
}: UpgradePreviewProps) {
  const [prorationAmount, setProrationAmount] = useState(0);
  const [daysRemaining, setDaysRemaining] = useState(0);
  const [showCalculation, setShowCalculation] = useState(false);

  useEffect(() => {
    // Calculate proration
    const now = new Date();
    const periodEnd = new Date(currentPeriodEnd);
    const totalDays = 30; // Assuming 30-day billing cycle
    const daysLeft = Math.ceil((periodEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    setDaysRemaining(Math.max(0, daysLeft));

    const currentPrice = billingPeriod === 'monthly'
      ? currentPlan.monthlyPrice
      : billingPeriod === 'semiannual'
      ? currentPlan.semiannualPrice / 6
      : currentPlan.annualPrice / 12;
    const newPrice = billingPeriod === 'monthly'
      ? targetPlan.monthlyPrice
      : billingPeriod === 'semiannual'
      ? targetPlan.semiannualPrice / 6
      : targetPlan.annualPrice / 12;

    const dailyCurrent = currentPrice / totalDays;
    const dailyNew = newPrice / totalDays;

    const creditFromCurrent = dailyCurrent * daysLeft;
    const chargeForNew = dailyNew * daysLeft;

    const proration = Math.max(0, chargeForNew - creditFromCurrent);
    setProrationAmount(proration);
  }, [currentPlan, targetPlan, billingPeriod, currentPeriodEnd]);

  const currentPrice = billingPeriod === 'monthly'
    ? currentPlan.monthlyPrice
    : billingPeriod === 'semiannual'
    ? currentPlan.semiannualPrice
    : currentPlan.annualPrice;
  const newPrice = billingPeriod === 'monthly'
    ? targetPlan.monthlyPrice
    : billingPeriod === 'semiannual'
    ? targetPlan.semiannualPrice
    : targetPlan.annualPrice;
  const savingsPercent = billingPeriod === 'semiannual'
    ? Math.round((1 - (targetPlan.semiannualPrice / (targetPlan.monthlyPrice * 6))) * 100)
    : billingPeriod === 'annual'
    ? Math.round((1 - (targetPlan.annualPrice / (targetPlan.monthlyPrice * 12))) * 100)
    : 0;

  const newFeatures = targetPlan.features.filter(f => !currentPlan.features.includes(f));
  const lostFeatures = currentPlan.features.filter(f => !targetPlan.features.includes(f));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-full">
          <Calculator className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-bold text-blue-900">Preview de Upgrade</span>
        </div>
        <h2 className="text-2xl font-black text-slate-900">
          Revisar Mudança de Plano
        </h2>
        <p className="text-slate-600">
          Veja exatamente o que vai mudar antes de confirmar
        </p>
      </div>

      {/* Plan Comparison */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Current Plan */}
        <Card className="p-6 border-2 border-slate-200 bg-slate-50/50">
          <div className="flex items-start justify-between mb-4">
            <div>
              <Badge variant="outline" className="mb-2">Plano Atual</Badge>
              <h3 className="font-bold text-lg text-slate-900">{currentPlan.name}</h3>
            </div>
            <div className="text-right">
              <div className="text-2xl font-black text-slate-600">
                {new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL'
                }).format(currentPrice)}
              </div>
              <div className="text-xs text-slate-500 font-semibold">
                /{billingPeriod === 'monthly' ? 'mês' : billingPeriod === 'semiannual' ? 'semestre' : 'ano'}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Limites</div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-slate-600">Apartamentos:</span>
                <span className="ml-1 font-bold text-slate-900">
                  {currentPlan.maxApartments === -1 ? '∞' : currentPlan.maxApartments}
                </span>
              </div>
              <div>
                <span className="text-slate-600">Admins:</span>
                <span className="ml-1 font-bold text-slate-900">
                  {currentPlan.maxAdmins === -1 ? '∞' : currentPlan.maxAdmins}
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* New Plan */}
        <Card className="p-6 border-2 border-green-300 bg-green-50/50 relative overflow-hidden">
          <div className="absolute top-0 right-0">
            <div className="bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl">
              UPGRADE
            </div>
          </div>

          <div className="flex items-start justify-between mb-4">
            <div>
              <Badge className="mb-2 bg-green-600">Novo Plano</Badge>
              <h3 className="font-bold text-lg text-slate-900">{targetPlan.name}</h3>
            </div>
            <div className="text-right">
              <div className="text-2xl font-black text-green-600">
                {new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL'
                }).format(newPrice)}
              </div>
              <div className="text-xs text-slate-500 font-semibold">
                /{billingPeriod === 'monthly' ? 'mês' : billingPeriod === 'semiannual' ? 'semestre' : 'ano'}
              </div>
              {savingsPercent > 0 && (
                <Badge variant="secondary" className="mt-1 bg-green-100 text-green-700">
                  Economize {savingsPercent}%
                </Badge>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Limites</div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-slate-600">Apartamentos:</span>
                <span className="ml-1 font-bold text-green-700">
                  {targetPlan.maxApartments === -1 ? '∞' : targetPlan.maxApartments}
                </span>
              </div>
              <div>
                <span className="text-slate-600">Admins:</span>
                <span className="ml-1 font-bold text-green-700">
                  {targetPlan.maxAdmins === -1 ? '∞' : targetPlan.maxAdmins}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Features Diff */}
      {(newFeatures.length > 0 || lostFeatures.length > 0) && (
        <Card className="p-6">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-600" />
            Mudanças de Recursos
          </h3>

          <div className="grid md:grid-cols-2 gap-6">
            {newFeatures.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-green-600 uppercase tracking-wider flex items-center gap-1">
                  <Check className="h-3 w-3" />
                  Novos Recursos ({newFeatures.length})
                </div>
                <ul className="space-y-2">
                  {newFeatures.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {lostFeatures.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-red-600 uppercase tracking-wider flex items-center gap-1">
                  <X className="h-3 w-3" />
                  Recursos Removidos ({lostFeatures.length})
                </div>
                <ul className="space-y-2">
                  {lostFeatures.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <X className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-500 line-through">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Billing Details */}
      <Card className="p-6 bg-blue-50 border-2 border-blue-200">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-blue-600" />
            <h3 className="font-bold text-slate-900">Detalhes de Cobrança</h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowCalculation(!showCalculation)}
            className="text-blue-600 hover:text-blue-700 hover:bg-blue-100"
          >
            <Info className="h-4 w-4 mr-1" />
            {showCalculation ? 'Ocultar' : 'Ver'} Cálculo
          </Button>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-500" />
              <span className="text-slate-600">Dias restantes no período</span>
            </div>
            <span className="font-bold text-slate-900">{daysRemaining} dias</span>
          </div>

          {showCalculation && (
            <div className="pl-6 space-y-2 text-xs border-l-2 border-blue-300">
              <div className="flex justify-between">
                <span className="text-slate-600">Crédito do plano atual:</span>
                <span className="font-mono text-slate-900">
                  -{new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  }).format((currentPrice / 30) * daysRemaining)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Custo do novo plano (proporcional):</span>
                <span className="font-mono text-slate-900">
                  +{new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  }).format((newPrice / 30) * daysRemaining)}
                </span>
              </div>
              <div className="border-t border-blue-300 pt-2"></div>
            </div>
          )}

          <div className="flex items-center justify-between p-3 bg-white rounded-lg border-2 border-blue-300">
            <span className="font-bold text-slate-900">Cobrança imediata (prorata):</span>
            <span className="text-2xl font-black text-blue-600">
              {new Intl.NumberFormat('pt-BR', {
                style: 'currency',
                currency: 'BRL'
              }).format(prorationAmount)}
            </span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">Próxima cobrança (período completo):</span>
            <span className="font-bold text-slate-900">
              {new Intl.NumberFormat('pt-BR', {
                style: 'currency',
                currency: 'BRL'
              }).format(newPrice)}
            </span>
          </div>

          <div className="text-xs text-slate-500 pt-2 border-t border-blue-200">
            💡 A cobrança proporcional garante que você pague apenas pelos dias restantes do período atual no novo plano.
          </div>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          variant="outline"
          size="lg"
          onClick={onCancel}
          disabled={loading}
          className="flex-1 rounded-xl"
        >
          Cancelar
        </Button>
        <Button
          size="lg"
          onClick={onConfirm}
          disabled={loading}
          className="flex-1 rounded-xl bg-green-600 hover:bg-green-700"
        >
          <TrendingUp className="h-5 w-5 mr-2" />
          {loading ? 'Processando...' : `Confirmar Upgrade - ${new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
          }).format(prorationAmount)}`}
        </Button>
      </div>

      {/* Important Note */}
      <div className="text-center text-xs text-slate-500 pt-2">
        <span className="font-semibold">🔒 Transação segura via Stripe</span>
        {' • '}
        <span>Cancele a qualquer momento</span>
        {' • '}
        <span>Suporte 24/7</span>
      </div>
    </div>
  );
}
