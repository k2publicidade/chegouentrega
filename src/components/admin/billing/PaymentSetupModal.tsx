'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  CreditCard,
  ArrowRight,
  X,
  Calendar,
  DollarSign,
  Lock,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface PaymentSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  planName: string;
  planId: string;
  billingPeriod: string;
  trialEndDate: Date | null;
  daysRemaining: number;
  monthlyPrice?: number;
}

export function PaymentSetupModal({
  isOpen,
  onClose,
  planName,
  planId,
  billingPeriod,
  trialEndDate,
  daysRemaining,
  monthlyPrice,
}: PaymentSetupModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState(false);

  const handleSetupPayment = async () => {
    setIsLoading(true);
    setCheckoutError(false);
    try {
      const response = await fetch('/api/admin/checkout/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, billingPeriod, mode: 'subscription' }),
      });
      if (!response.ok) throw new Error();
      const { url } = await response.json();
      if (new URL(url).origin !== 'https://checkout.stripe.com') throw new Error();
      window.location.assign(url);
    } catch {
      setCheckoutError(true);
      setIsLoading(false);
    }
  };

  const getUrgencyLevel = () => {
    if (daysRemaining <= 3) return 'critical';
    if (daysRemaining <= 7) return 'warning';
    return 'info';
  };

  const urgencyLevel = getUrgencyLevel();

  const urgencyConfig = {
    critical: {
      icon: <AlertTriangle className="h-12 w-12 text-red-600" />,
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      badgeColor: 'bg-red-100 text-red-800',
      badgeText: 'URGENTE',
    },
    warning: {
      icon: <AlertTriangle className="h-12 w-12 text-orange-600" />,
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200',
      badgeColor: 'bg-orange-100 text-orange-800',
      badgeText: 'ATENÇÃO',
    },
    info: {
      icon: <CreditCard className="h-12 w-12 text-blue-600" />,
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      badgeColor: 'bg-blue-100 text-blue-800',
      badgeText: 'IMPORTANTE',
    },
  };

  const config = urgencyConfig[urgencyLevel];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[calc(100%-1.5rem)] max-w-2xl max-h-[90dvh] grid-cols-1 overflow-y-auto overscroll-contain rounded-xl p-4 sm:p-6 [overflow-wrap:anywhere]">
        <DialogHeader className="pr-9 text-left">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className={`hidden sm:block rounded-lg ${config.bgColor} p-3`}>
                {config.icon}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <DialogTitle className="text-xl sm:text-2xl font-semibold">
                    Configure seu pagamento
                  </DialogTitle>
                  <Badge className={config.badgeColor}>
                    {config.badgeText}
                  </Badge>
                </div>
                <DialogDescription className="text-base">
                  Para continuar usando o Chegou Entrega sem interrupções
                </DialogDescription>
              </div>
            </div>

          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Status Banner */}
          <div className={`rounded-lg border p-4 ${config.bgColor} ${config.borderColor}`}>
            <div className="flex items-center gap-3">
              {urgencyLevel === 'critical' && (
                <AlertTriangle className="h-6 w-6 text-red-600 shrink-0" />
              )}
              <div className="space-y-1">
                <p className="font-semibold text-slate-900">
                  {urgencyLevel === 'critical'
                    ? `Seu teste termina em ${daysRemaining} dia(s)!`
                    : `Seu teste termina em ${daysRemaining} dias`}
                </p>
                <p className="text-sm text-slate-700">
                  {trialEndDate &&
                    `Data de expiração: ${trialEndDate.toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    })}`}
                </p>
              </div>
            </div>
          </div>

          {/* Current Plan Info */}
          <div className="rounded-lg border border-slate-200 p-4 space-y-3">
            <h4 className="font-semibold text-slate-900">Seu Plano Atual</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Plano:</span>
                <span className="font-semibold">{planName}</span>
              </div>
              {monthlyPrice && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Valor mensal:</span>
                  <span className="font-semibold">
                    {monthlyPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}/mês
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Why Setup Payment */}
          <div className="space-y-3">
            <h4 className="font-semibold text-slate-900">Por que configurar agora?</h4>
            <div className="space-y-2 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <Lock className="h-5 w-5 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Evite interrupções</p>
                  <p className="text-slate-600">
                    Configure o pagamento antes que seu trial expire para garantir acesso contínuo ao sistema
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Cobrança automática</p>
                  <p className="text-slate-600">
                    Após configurar, as cobranças serão feitas automaticamente no cartão cadastrado
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <DollarSign className="h-5 w-5 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Sem surpresas</p>
                  <p className="text-slate-600">
                    Confira o valor e a data da primeira cobrança no Stripe antes de confirmar.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* What Happens if Not Setup */}
          {urgencyLevel === 'critical' && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-4 space-y-2">
              <h4 className="font-semibold text-red-900">
                O que acontece se não configurar?
              </h4>
              <ul className="space-y-1 text-sm text-red-800">
                <li className="flex items-start gap-2">
                  <div className="rounded-full bg-red-200 w-1.5 h-1.5 mt-2 shrink-0" />
                  <span>
                    Seu acesso ao Chegou Entrega será suspenso após o trial
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="rounded-full bg-red-200 w-1.5 h-1.5 mt-2 shrink-0" />
                  <span>
                    Você não poderá registrar novas entregas
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="rounded-full bg-red-200 w-1.5 h-1.5 mt-2 shrink-0" />
                  <span>
                    Moradores não receberão notificações
                  </span>
                </li>
              </ul>
            </div>
          )}

          {/* Security Notice */}
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
            <div className="flex items-start gap-3">
              <Lock className="h-5 w-5 text-slate-600 shrink-0 mt-0.5" />
              <div className="space-y-1 text-sm text-slate-700">
                <p className="font-semibold">Pagamento Seguro</p>
                <p className="text-slate-600">
                  Seus dados de cartão são processados com segurança pelo Stripe, a plataforma líder em pagamentos online. O Chegou Entrega não armazena informações sensíveis do seu cartão.
                </p>
              </div>
            </div>
          </div>
        </div>

        {checkoutError && (
          <p role="alert" className="text-sm text-red-700">
            Não foi possível abrir o pagamento. Tente novamente ou entre em contato com o suporte.
          </p>
        )}
        <DialogFooter className="flex-col sm:flex-row gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="w-full sm:w-auto h-auto min-h-11 whitespace-normal"
          >
            Configurar Depois
          </Button>
          <Button
            onClick={handleSetupPayment}
            disabled={isLoading}
            className="w-full sm:w-auto h-auto min-h-11 whitespace-normal"
          >
            {isLoading ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Processando...
              </>
            ) : (
              <>
                <CreditCard className="mr-2 h-4 w-4" />
                Continuar no Stripe
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
