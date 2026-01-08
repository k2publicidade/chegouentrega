'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, Sparkles, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TrialBannerProps {
  daysRemaining: number;
  planName: string;
  onDismiss?: () => void;
  className?: string;
}

export function TrialBanner({
  daysRemaining,
  planName,
  onDismiss,
  className,
}: TrialBannerProps) {
  const [isDismissed, setIsDismissed] = useState(false);
  const router = useRouter();

  if (isDismissed) return null;

  const handleDismiss = () => {
    setIsDismissed(true);
    onDismiss?.();
  };

  const handleSubscribe = () => {
    router.push('/admin/billing');
  };

  // Determine urgency level
  const isUrgent = daysRemaining <= 1;
  const isWarning = daysRemaining <= 3;

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg border p-4 shadow-sm',
        isUrgent && 'bg-red-50 border-red-200',
        isWarning && !isUrgent && 'bg-orange-50 border-orange-200',
        !isWarning && 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200',
        className
      )}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-indigo-400 to-blue-400 rounded-full blur-2xl" />
      </div>

      <div className="relative flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          {/* Icon */}
          <div
            className={cn(
              'rounded-full p-2',
              isUrgent && 'bg-red-100',
              isWarning && !isUrgent && 'bg-orange-100',
              !isWarning && 'bg-blue-100'
            )}
          >
            <Sparkles
              className={cn(
                'h-5 w-5',
                isUrgent && 'text-red-600',
                isWarning && !isUrgent && 'text-orange-600',
                !isWarning && 'text-blue-600'
              )}
            />
          </div>

          {/* Message */}
          <div className="flex-1">
            <p className="font-semibold text-sm md:text-base">
              {isUrgent && daysRemaining === 0 && (
                <>
                  <span className="text-red-900">Último dia do seu trial!</span>
                  <span className="ml-2 text-red-700">
                    Assine agora para não perder acesso.
                  </span>
                </>
              )}
              {isUrgent && daysRemaining === 1 && (
                <>
                  <span className="text-red-900">1 dia restante no trial</span>
                  <span className="ml-2 text-red-700">
                    Assine hoje para continuar usando.
                  </span>
                </>
              )}
              {isWarning && !isUrgent && (
                <>
                  <span
                    className={cn(
                      isUrgent && 'text-red-900',
                      isWarning && !isUrgent && 'text-orange-900'
                    )}
                  >
                    {daysRemaining} dias restantes no seu trial
                  </span>
                  <span className="ml-2 text-orange-700">
                    do plano {planName}
                  </span>
                </>
              )}
              {!isWarning && (
                <>
                  <span className="text-blue-900">
                    Trial ativo: {daysRemaining} dias restantes
                  </span>
                  <span className="ml-2 text-blue-700">
                    Explorando o plano {planName} gratuitamente
                  </span>
                </>
              )}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 hidden sm:block">
              {isUrgent
                ? 'Assine agora para manter todos os seus dados e configurações'
                : isWarning
                ? 'Assine antes do fim do trial para não perder acesso'
                : 'Aproveite todos os recursos sem custo durante o período de trial'}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={handleSubscribe}
            className={cn(
              isUrgent && 'bg-red-600 hover:bg-red-700',
              isWarning && !isUrgent && 'bg-orange-600 hover:bg-orange-700',
              !isWarning && 'bg-blue-600 hover:bg-blue-700'
            )}
          >
            <CreditCard className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Assinar Agora</span>
            <span className="sm:hidden">Assinar</span>
          </Button>

          {!isUrgent && (
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDismiss}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Fechar</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
