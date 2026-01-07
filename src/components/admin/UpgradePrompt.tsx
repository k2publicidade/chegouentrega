'use client';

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
import { TrendingUp, CheckCircle2, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { LimitCheckResult } from '@/config/plans';

interface UpgradePromptProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  limitResult: LimitCheckResult;
  resourceName: string;
  planName?: string;
}

export function UpgradePrompt({
  open,
  onOpenChange,
  limitResult,
  resourceName,
  planName = 'seu plano atual',
}: UpgradePromptProps) {
  const router = useRouter();

  const handleUpgrade = () => {
    onOpenChange(false);
    router.push('/admin/billing');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] rounded-[2rem]">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-12 w-12 rounded-2xl bg-amber-100 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-amber-600" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-black">
                Limite Atingido
              </DialogTitle>
              <Badge variant="outline" className="mt-1">
                {planName}
              </Badge>
            </div>
          </div>
          <DialogDescription className="text-base pt-4">
            {limitResult.message || `Você atingiu o limite de ${resourceName}.`}
          </DialogDescription>
        </DialogHeader>

        {/* Current Usage */}
        <div className="bg-slate-50 rounded-2xl p-4 my-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-black text-slate-700 uppercase tracking-wider">
              Uso Atual
            </span>
            <span className="text-2xl font-black text-slate-900">
              {limitResult.current} / {limitResult.limit === null ? '∞' : limitResult.limit}
            </span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div
              className="bg-amber-500 h-2 rounded-full transition-all"
              style={{
                width: limitResult.limit
                  ? `${Math.min((limitResult.current / limitResult.limit) * 100, 100)}%`
                  : '100%',
              }}
            />
          </div>
        </div>

        {/* Benefits */}
        <div className="space-y-3">
          <h4 className="text-sm font-black text-slate-700 uppercase tracking-wider">
            Com o upgrade você terá:
          </h4>
          <ul className="space-y-2">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-slate-700">
                Limites maiores para {resourceName}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-slate-700">
                Acesso a recursos avançados
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-slate-700">
                Suporte prioritário
              </span>
            </li>
          </ul>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2 pt-4">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-2xl w-full sm:w-auto"
          >
            Agora Não
          </Button>
          <Button
            onClick={handleUpgrade}
            className="rounded-2xl w-full sm:w-auto"
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Ver Planos
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Componente de banner de aviso (soft limit)
 */
interface SoftLimitBannerProps {
  limitResult: LimitCheckResult;
  resourceName: string;
  onUpgrade: () => void;
}

export function SoftLimitBanner({
  limitResult,
  resourceName,
  onUpgrade,
}: SoftLimitBannerProps) {
  if (limitResult.status !== 'SOFT_LIMIT') {
    return null;
  }

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
          <TrendingUp className="h-5 w-5 text-amber-600" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-black text-amber-900 mb-1">
            Você está próximo do limite
          </h3>
          <p className="text-sm text-amber-800 mb-3">
            {limitResult.message || `Você está usando ${limitResult.current} de ${limitResult.limit} ${resourceName}.`}
          </p>
          <Button
            size="sm"
            variant="default"
            onClick={onUpgrade}
            className="rounded-xl"
          >
            <TrendingUp className="h-3 w-3 mr-1.5" />
            Fazer Upgrade
          </Button>
        </div>
      </div>
    </div>
  );
}
