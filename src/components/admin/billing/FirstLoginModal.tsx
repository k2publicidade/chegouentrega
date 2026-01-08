'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles, Crown, Zap, ArrowRight, X } from 'lucide-react';

interface FirstLoginModalProps {
  planName: string;
  trialEndDate: Date;
}

export function FirstLoginModal({ planName, trialEndDate }: FirstLoginModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Verificar se é o primeiro login via URL param
    const isFirstLogin = searchParams.get('firstLogin') === 'true';

    // Verificar se já viu o modal anteriormente
    const hasSeenWelcome = localStorage.getItem('hasSeenWelcomeModal');

    if (isFirstLogin || !hasSeenWelcome) {
      // Mostrar modal imediatamente (sem delay)
      setIsOpen(true);

      // Se veio via URL, limpar o parâmetro para manter URL limpa
      if (isFirstLogin) {
        const url = new URL(window.location.href);
        url.searchParams.delete('firstLogin');
        router.replace(url.pathname + url.search);
      }
    }
  }, [searchParams, router]);

  const handleClose = () => {
    localStorage.setItem('hasSeenWelcomeModal', 'true');
    setIsOpen(false);
  };

  const handleViewPlans = () => {
    localStorage.setItem('hasSeenWelcomeModal', 'true');
    setIsOpen(false);
    router.push('/admin/billing');
  };

  const daysRemaining = Math.ceil(
    (trialEndDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </button>

        <DialogHeader>
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center">
              <Sparkles className="h-8 w-8 text-white" />
            </div>
          </div>
          <DialogTitle className="text-center text-2xl">
            🎉 Bem-vindo ao Chegou Entrega!
          </DialogTitle>
          <DialogDescription className="text-center text-base">
            Seu trial gratuito está ativo e pronto para uso
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Trial Status */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-green-900 text-lg">Plano {planName}</h3>
                <p className="text-sm text-green-700">Trial gratuito de 7 dias</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-black text-green-600">{daysRemaining}</div>
                <div className="text-xs text-green-700 uppercase font-bold">
                  dias restantes
                </div>
              </div>
            </div>
            <p className="text-xs text-green-600">
              ✅ Sem cartão de crédito necessário • ✅ Cancele a qualquer momento
            </p>
          </div>

          {/* Features */}
          <div>
            <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Zap className="h-5 w-5 text-blue-600" />
              O que você pode fazer agora:
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
                <div className="font-semibold text-blue-900 text-sm">📦 Entregas</div>
                <div className="text-xs text-blue-700 mt-1">Registre e gerencie</div>
              </div>
              <div className="bg-purple-50 rounded-lg p-3 border border-purple-100">
                <div className="font-semibold text-purple-900 text-sm">🏢 Apartamentos</div>
                <div className="text-xs text-purple-700 mt-1">Cadastre moradores</div>
              </div>
              <div className="bg-amber-50 rounded-lg p-3 border border-amber-100">
                <div className="font-semibold text-amber-900 text-sm">📧 Notificações</div>
                <div className="text-xs text-amber-700 mt-1">Email automático</div>
              </div>
              <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-100">
                <div className="font-semibold text-emerald-900 text-sm">📊 Relatórios</div>
                <div className="text-xs text-emerald-700 mt-1">Análises completas</div>
              </div>
            </div>
          </div>

          {/* Upgrade CTA */}
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 border-2 border-purple-200 rounded-xl p-6">
            <div className="flex items-start gap-3">
              <Crown className="h-6 w-6 text-purple-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h4 className="font-bold text-purple-900 mb-2">
                  Quer mais? Explore nossos planos premium
                </h4>
                <p className="text-sm text-purple-700 mb-4">
                  Desbloqueie recursos avançados, entregas ilimitadas e suporte prioritário.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={handleViewPlans}
                    className="bg-purple-600 hover:bg-purple-700 text-white gap-2"
                  >
                    Ver Planos e Preços
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    onClick={handleClose}
                    variant="outline"
                    className="border-purple-300 text-purple-700 hover:bg-purple-50"
                  >
                    Continuar com Trial
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Info */}
          <p className="text-xs text-center text-gray-500">
            💡 Você pode visualizar planos e fazer upgrade a qualquer momento em{' '}
            <button
              onClick={handleViewPlans}
              className="text-blue-600 hover:underline font-semibold"
            >
              Configurações → Planos e Cobrança
            </button>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
