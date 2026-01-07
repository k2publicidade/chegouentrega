'use client';

import { SubscriptionWithPlan } from '@/types/billing';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CreditCard, Calendar, TrendingUp, ExternalLink, AlertCircle } from 'lucide-react';
import { formatDateBR } from '@/lib/utils';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface SubscriptionCardProps {
  subscription: SubscriptionWithPlan | null;
  condominiumName: string;
}

export function SubscriptionCard({ subscription, condominiumName }: SubscriptionCardProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleManageBilling = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/billing/portal', {
        method: 'POST',
      });

      if (!response.ok) throw new Error('Erro ao abrir portal');

      const { url } = await response.json();
      window.location.href = url;
    } catch (error) {
      toast.error('Erro ao abrir portal de pagamentos');
      setLoading(false);
    }
  };

  const handleUpgrade = () => {
    router.push('/admin/billing/upgrade');
  };

  if (!subscription) {
    return (
      <div className="bg-white border border-slate-100 shadow-premium rounded-[2.5rem] overflow-hidden">
        <div className="p-8 flex flex-col items-center justify-center min-h-[300px] text-center">
          <AlertCircle className="h-12 w-12 text-amber-500 mb-4" />
          <h3 className="text-xl font-black text-slate-900 mb-2">Nenhuma Assinatura Ativa</h3>
          <p className="text-slate-500 mb-6 max-w-md">
            Você precisa de uma assinatura ativa para utilizar o sistema. Escolha um plano para começar.
          </p>
          <Button onClick={handleUpgrade} size="lg" className="rounded-2xl">
            <TrendingUp className="h-4 w-4 mr-2" />
            Escolher Plano
          </Button>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
      ACTIVE: { label: 'Ativa', variant: 'default' },
      TRIAL: { label: 'Período de Teste', variant: 'secondary' },
      SUSPENDED: { label: 'Suspensa', variant: 'destructive' },
      CANCELLED: { label: 'Cancelada', variant: 'outline' },
      EXPIRED: { label: 'Expirada', variant: 'destructive' },
    };

    const config = variants[status] || { label: status, variant: 'outline' as const };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const isTrialOrSuspended = subscription.status === 'TRIAL' || subscription.status === 'SUSPENDED';
  const canUpgrade = subscription.plan.name !== 'Enterprise' && subscription.plan.name !== 'Completo';

  return (
    <div className="bg-white border border-slate-100 shadow-premium rounded-[2.5rem] overflow-hidden">
      {/* Header */}
      <div className="p-6 md:p-8 border-b border-slate-50 bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-black text-slate-900">
                Plano {subscription.plan.name}
              </h2>
              {getStatusBadge(subscription.status)}
            </div>
            <p className="text-slate-600 font-semibold">{condominiumName}</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-black text-blue-600">
              {new Intl.NumberFormat('pt-BR', {
                style: 'currency',
                currency: 'BRL'
              }).format(subscription.plan.monthlyPrice)}
            </div>
            <div className="text-sm text-slate-500 font-bold uppercase tracking-wider">
              por mês
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 md:p-8 space-y-6">
        {/* Trial Warning */}
        {isTrialOrSuspended && (
          <div className={`p-4 rounded-2xl flex items-start gap-3 ${
            subscription.status === 'TRIAL'
              ? 'bg-blue-50 border border-blue-100'
              : 'bg-red-50 border border-red-100'
          }`}>
            <AlertCircle className={`h-5 w-5 mt-0.5 ${
              subscription.status === 'TRIAL' ? 'text-blue-600' : 'text-red-600'
            }`} />
            <div className="flex-1">
              <p className={`font-black text-sm mb-1 ${
                subscription.status === 'TRIAL' ? 'text-blue-900' : 'text-red-900'
              }`}>
                {subscription.status === 'TRIAL' ? 'Período de Teste' : 'Assinatura Suspensa'}
              </p>
              <p className="text-sm text-slate-600">
                {subscription.status === 'TRIAL'
                  ? `Seu período de teste termina em ${formatDateBR(subscription.currentPeriodEnd!)}`
                  : 'Atualize seu método de pagamento para reativar o acesso completo'}
              </p>
            </div>
          </div>
        )}

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <Calendar className="h-5 w-5 text-slate-400 mt-0.5" />
            <div>
              <p className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">
                Período Atual
              </p>
              <p className="font-bold text-slate-900">
                {subscription.currentPeriodStart
                  ? `${formatDateBR(subscription.currentPeriodStart)} - ${formatDateBR(subscription.currentPeriodEnd!)}`
                  : 'N/A'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CreditCard className="h-5 w-5 text-slate-400 mt-0.5" />
            <div>
              <p className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">
                Stripe Customer ID
              </p>
              <p className="font-mono text-xs text-slate-600 break-all">
                {subscription.stripeCustomerId || 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          {canUpgrade && (
            <Button
              onClick={handleUpgrade}
              className="flex-1 rounded-2xl"
              variant="default"
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              Fazer Upgrade
            </Button>
          )}
          <Button
            onClick={handleManageBilling}
            disabled={loading}
            variant="outline"
            className="flex-1 rounded-2xl"
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            {loading ? 'Abrindo...' : 'Gerenciar Pagamentos'}
          </Button>
        </div>
      </div>
    </div>
  );
}
