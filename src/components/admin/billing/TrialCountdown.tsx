'use client';

import { useEffect, useState } from 'react';
import { Clock, Zap, CreditCard, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';

interface TrialCountdownProps {
  trialEndDate: Date;
  planName: string;
  onUpgrade?: () => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalHours: number;
}

export function TrialCountdown({ trialEndDate, planName, onUpgrade }: TrialCountdownProps) {
  const router = useRouter();
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining>(calculateTimeRemaining());
  const [isExpired, setIsExpired] = useState(false);

  function calculateTimeRemaining(): TimeRemaining {
    const now = new Date().getTime();
    const end = new Date(trialEndDate).getTime();
    const diff = Math.max(0, end - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    const totalHours = Math.floor(diff / (1000 * 60 * 60));

    return { days, hours, minutes, seconds, totalHours };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = calculateTimeRemaining();
      setTimeRemaining(remaining);

      if (remaining.totalHours === 0 && remaining.minutes === 0 && remaining.seconds === 0) {
        setIsExpired(true);
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [trialEndDate]);

  const handleUpgrade = () => {
    if (onUpgrade) {
      onUpgrade();
    } else {
      router.push('/admin/billing/upgrade');
    }
  };

  const trialProgress = Math.min(100, (1 - (timeRemaining.totalHours / (7 * 24))) * 100);
  const isUrgent = timeRemaining.totalHours <= 24;
  const isCritical = timeRemaining.totalHours <= 6;

  if (isExpired) {
    return (
      <Card className="border-red-200 bg-red-50/50">
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className="rounded-full bg-red-100 p-3">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="font-bold text-red-900 text-lg">Trial Expirado</h3>
                <Badge variant="destructive" className="animate-pulse">EXPIRADO</Badge>
              </div>
              <p className="text-sm text-red-700 mb-4">
                Seu período de teste gratuito terminou. Assine agora para continuar usando todos os recursos do plano {planName}.
              </p>
              <Button
                onClick={handleUpgrade}
                className="bg-red-600 hover:bg-red-700"
              >
                <CreditCard className="h-4 w-4 mr-2" />
                Assinar Agora
              </Button>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className={`border-2 transition-all ${
      isCritical
        ? 'border-red-300 bg-red-50/50 animate-pulse'
        : isUrgent
        ? 'border-amber-300 bg-amber-50/50'
        : 'border-blue-300 bg-blue-50/50'
    }`}>
      <div className="p-6 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`rounded-full p-2 ${
              isCritical
                ? 'bg-red-100'
                : isUrgent
                ? 'bg-amber-100'
                : 'bg-blue-100'
            }`}>
              <Clock className={`h-5 w-5 ${
                isCritical
                  ? 'text-red-600'
                  : isUrgent
                  ? 'text-amber-600'
                  : 'text-blue-600'
              }`} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider">
                Trial Gratuito - Plano {planName}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                {isCritical
                  ? '⚠️ URGENTE: Trial terminando em breve!'
                  : isUrgent
                  ? '⏰ Menos de 24h restantes'
                  : '✨ Aproveite todos os recursos grátis'}
              </p>
            </div>
          </div>
          <Badge
            variant={isCritical ? 'destructive' : isUrgent ? 'default' : 'secondary'}
            className={isCritical ? 'animate-bounce' : ''}
          >
            {isCritical ? 'CRÍTICO' : isUrgent ? 'URGENTE' : 'ATIVO'}
          </Badge>
        </div>

        {/* Countdown Display */}
        <div className="grid grid-cols-4 gap-2">
          <div className={`text-center p-3 rounded-xl ${
            isCritical
              ? 'bg-red-100 border-2 border-red-300'
              : isUrgent
              ? 'bg-amber-100 border-2 border-amber-300'
              : 'bg-blue-100 border-2 border-blue-300'
          }`}>
            <div className={`text-3xl font-black ${
              isCritical
                ? 'text-red-700'
                : isUrgent
                ? 'text-amber-700'
                : 'text-blue-700'
            }`}>
              {timeRemaining.days}
            </div>
            <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mt-1">
              Dias
            </div>
          </div>

          <div className={`text-center p-3 rounded-xl ${
            isCritical
              ? 'bg-red-100 border-2 border-red-300'
              : isUrgent
              ? 'bg-amber-100 border-2 border-amber-300'
              : 'bg-blue-100 border-2 border-blue-300'
          }`}>
            <div className={`text-3xl font-black ${
              isCritical
                ? 'text-red-700'
                : isUrgent
                ? 'text-amber-700'
                : 'text-blue-700'
            }`}>
              {String(timeRemaining.hours).padStart(2, '0')}
            </div>
            <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mt-1">
              Horas
            </div>
          </div>

          <div className={`text-center p-3 rounded-xl ${
            isCritical
              ? 'bg-red-100 border-2 border-red-300'
              : isUrgent
              ? 'bg-amber-100 border-2 border-amber-300'
              : 'bg-blue-100 border-2 border-blue-300'
          }`}>
            <div className={`text-3xl font-black ${
              isCritical
                ? 'text-red-700'
                : isUrgent
                ? 'text-amber-700'
                : 'text-blue-700'
            }`}>
              {String(timeRemaining.minutes).padStart(2, '0')}
            </div>
            <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mt-1">
              Min
            </div>
          </div>

          <div className={`text-center p-3 rounded-xl ${
            isCritical
              ? 'bg-red-100 border-2 border-red-300 animate-pulse'
              : isUrgent
              ? 'bg-amber-100 border-2 border-amber-300'
              : 'bg-blue-100 border-2 border-blue-300'
          }`}>
            <div className={`text-3xl font-black ${
              isCritical
                ? 'text-red-700'
                : isUrgent
                ? 'text-amber-700'
                : 'text-blue-700'
            }`}>
              {String(timeRemaining.seconds).padStart(2, '0')}
            </div>
            <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mt-1">
              Seg
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600">
            <span>Progresso do Trial</span>
            <span>{Math.round(trialProgress)}% usado</span>
          </div>
          <Progress
            value={trialProgress}
            className="h-3"
            indicatorClassName={
              isCritical
                ? 'bg-red-500'
                : isUrgent
                ? 'bg-amber-500'
                : 'bg-blue-500'
            }
          />
        </div>

        {/* CTA */}
        <div className={`p-4 rounded-xl ${
          isCritical
            ? 'bg-red-100 border-2 border-red-300'
            : isUrgent
            ? 'bg-amber-100 border-2 border-amber-300'
            : 'bg-blue-100 border-2 border-blue-300'
        }`}>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex-1 text-center sm:text-left">
              <p className={`font-bold text-sm ${
                isCritical
                  ? 'text-red-900'
                  : isUrgent
                  ? 'text-amber-900'
                  : 'text-blue-900'
              }`}>
                {isCritical
                  ? '🚨 Assine agora para não perder acesso!'
                  : isUrgent
                  ? '⚡ Garanta seu desconto agora'
                  : '🎉 Gostou? Assine sem compromisso'}
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Após o trial, apenas{' '}
                <span className="font-black">R$ 99/mês</span> ou{' '}
                <span className="font-black text-green-600">R$ 79/mês no anual</span>
              </p>
            </div>
            <Button
              onClick={handleUpgrade}
              size="lg"
              className={`whitespace-nowrap ${
                isCritical
                  ? 'bg-red-600 hover:bg-red-700 animate-pulse'
                  : isUrgent
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              <Zap className="h-4 w-4 mr-2" />
              {isCritical ? 'Assinar Urgente' : 'Assinar Agora'}
            </Button>
          </div>
        </div>

        {/* Benefits Reminder */}
        {!isUrgent && (
          <div className="text-xs text-slate-500 text-center pt-2 border-t border-slate-200">
            <span className="font-semibold">💳 Sem cartão de crédito necessário durante o trial</span>
            {' • '}
            <span>Cancele a qualquer momento</span>
          </div>
        )}
      </div>
    </Card>
  );
}
