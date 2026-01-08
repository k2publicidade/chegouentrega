'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Sparkles, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { TrialBanner } from '@/components/onboarding/TrialBanner';
import { OnboardingChecklist } from '@/components/onboarding/OnboardingChecklist';

interface OnboardingStatus {
  apartmentCount: number;
  residentCount: number;
  deliveryCount: number;
  progress: number;
  isComplete: boolean;
}

interface SubscriptionData {
  planName: string;
  status: string;
  trialEnd: string;
  daysRemaining: number;
}

export default function OnboardingPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [onboardingStatus, setOnboardingStatus] = useState<OnboardingStatus | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOnboardingData();
  }, []);

  const fetchOnboardingData = async () => {
    try {
      setIsLoading(true);

      // Fetch onboarding status
      const statusResponse = await fetch('/api/admin/onboarding');
      if (!statusResponse.ok) {
        throw new Error('Erro ao carregar status de onboarding');
      }
      const statusData = await statusResponse.json();
      setOnboardingStatus(statusData);

      // Fetch subscription data
      const subResponse = await fetch('/api/admin/subscription');
      if (subResponse.ok) {
        const subData = await subResponse.json();

        // Calculate days remaining
        const trialEndDate = new Date(subData.trialEnd);
        const now = new Date();
        const diffTime = trialEndDate.getTime() - now.getTime();
        const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        setSubscription({
          planName: subData.plan?.name || 'Plano',
          status: subData.status,
          trialEnd: subData.trialEnd,
          daysRemaining: Math.max(0, daysRemaining),
        });
      }
    } catch (err) {
      console.error('Error fetching onboarding data:', err);
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center space-y-4">
            <p className="text-red-600">{error}</p>
            <button
              onClick={() => router.push('/admin')}
              className="text-primary hover:underline"
            >
              Ir para Dashboard
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4 animate-slide-down">
          <div className="flex justify-center">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg">
              <Building2 className="h-9 w-9 text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
              Bem-vindo ao CondomTrack!
            </h1>
            <p className="text-lg text-muted-foreground">
              Sua jornada começa aqui. Vamos configurar tudo para você.
            </p>
          </div>
        </div>

        {/* Trial Banner */}
        {subscription && subscription.status === 'TRIAL' && (
          <div className="animate-slide-up">
            <TrialBanner
              daysRemaining={subscription.daysRemaining}
              planName={subscription.planName}
            />
          </div>
        )}

        {/* Welcome Card */}
        <Card className="border-border/50 shadow-xl animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <CardContent className="p-8">
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-blue-100 p-3 shrink-0">
                <Sparkles className="h-6 w-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-3">
                  Comece sua Experiência Gratuita
                </h2>
                <p className="text-muted-foreground mb-4">
                  Durante os próximos {subscription?.daysRemaining || 7} dias, você tem acesso completo a todos os recursos do plano{' '}
                  <span className="font-semibold text-foreground">{subscription?.planName}</span>.
                  Sem custos, sem compromisso.
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-900 mb-2">
                    O que você pode fazer agora:
                  </h3>
                  <ul className="space-y-2 text-sm text-blue-800">
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-0.5">✓</span>
                      <span>Cadastrar apartamentos do seu condomínio</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-0.5">✓</span>
                      <span>Adicionar moradores e configurar acessos</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-0.5">✓</span>
                      <span>Registrar entregas e gerar QR codes</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-0.5">✓</span>
                      <span>Acessar relatórios e estatísticas em tempo real</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Onboarding Checklist */}
        {onboardingStatus && (
          <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <OnboardingChecklist
              apartmentCount={onboardingStatus.apartmentCount}
              residentCount={onboardingStatus.residentCount}
              deliveryCount={onboardingStatus.deliveryCount}
            />
          </div>
        )}

        {/* Additional Help Card */}
        <Card className="border-border/50 shadow-xl animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <CardContent className="p-6">
            <div className="text-center space-y-3">
              <h3 className="font-semibold text-lg">Precisa de Ajuda?</h3>
              <p className="text-sm text-muted-foreground">
                Nossa equipe está disponível para auxiliar você em qualquer etapa do processo.
                Entre em contato conosco se tiver dúvidas.
              </p>
              <div className="flex flex-wrap gap-3 justify-center pt-2">
                <a
                  href="mailto:suporte@condomtrack.com"
                  className="text-sm text-primary hover:underline font-medium"
                >
                  suporte@condomtrack.com
                </a>
                <span className="text-muted-foreground">•</span>
                <a
                  href="tel:+5511999999999"
                  className="text-sm text-primary hover:underline font-medium"
                >
                  (11) 99999-9999
                </a>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
