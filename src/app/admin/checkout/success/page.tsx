'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function CheckoutSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams?.get('session_id');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subscription, setSubscription] = useState<any>(null);

  useEffect(() => {
    if (!sessionId) {
      setError('Sessão de checkout não encontrada');
      setLoading(false);
      return;
    }

    const fetchSubscriptionStatus = async () => {
      try {
        // Fetch current subscription status
        const response = await fetch('/admin/api/billing');
        if (!response.ok) throw new Error('Falha ao buscar status da assinatura');

        const data = await response.json();
        setSubscription(data.subscription);
      } catch (err) {
        console.error('Error fetching subscription:', err);
        // Fallback to basic success if fetch fails (better than showing error)
      } finally {
        setLoading(false);
      }
    };

    // Wait a brief moment for webhook to process (optional but helpful)
    setTimeout(fetchSubscriptionStatus, 2000);
  }, [sessionId]);

  const isUpgrade = subscription?.status === 'ACTIVE' && subscription?.plan?.name !== 'Basic';
  const planName = subscription?.plan?.name || 'Plano Selecionado';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center space-y-4">
              <Loader2 className="h-12 w-12 text-blue-600 animate-spin" />
              <p className="text-lg text-muted-foreground">
                Confirmando seu pagamento...
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Erro</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push('/admin/billing')} className="w-full">
              Ir para Billing
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-green-100 p-3">
              <CheckCircle2 className="h-12 w-12 text-green-600" />
            </div>
          </div>
          <CardTitle className="text-3xl">
            {isUpgrade ? 'Upgrade Confirmado!' : 'Pagamento Confirmado!'}
          </CardTitle>
          <CardDescription className="text-lg">
            {isUpgrade
              ? `Você agora tem acesso a todos os recursos do plano ${planName}`
              : 'Sua assinatura foi ativada com sucesso'
            }
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Success Message */}
          <div className="rounded-lg bg-green-50 border border-green-200 p-6 space-y-3">
            <h3 className="font-semibold text-green-900">
              O que acontece agora?
            </h3>
            <ul className="space-y-2 text-sm text-green-800">
              {isUpgrade ? (
                <>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                    <span>
                      Seu plano foi atualizado para <strong>{planName}</strong>
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                    <span>
                      Novas funcionalidades já estão <strong>liberadas</strong> para uso
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                    <span>
                      Seu limite de administradores e apartamentos foi expandido
                    </span>
                  </li>
                </>
              ) : (
                <>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                    <span>
                      Seu <strong>trial gratuito de 7 dias</strong> começou agora
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                    <span>
                      Você tem acesso completo a todos os recursos do plano escolhido
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                    <span>
                      A primeira cobrança ocorrerá apenas após o término do trial
                    </span>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Next Steps */}
          <div className="space-y-3">
            <h3 className="font-semibold">Próximos Passos</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              {isUpgrade ? (
                <p>Explore as novas funcionalidades no seu painel de controle.</p>
              ) : (
                <>
                  <p>1. Complete o setup inicial do seu condomínio</p>
                  <p>2. Adicione apartamentos e moradores</p>
                  <p>3. Comece a registrar entregas</p>
                </>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            {!isUpgrade && (
              <Button
                onClick={() => router.push('/admin/onboarding')}
                className="flex-1"
              >
                Começar Setup
              </Button>
            )}
            <Button
              onClick={() => router.push('/admin')}
              variant={isUpgrade ? "default" : "outline"}
              className="flex-1"
            >
              Ir para Dashboard
            </Button>
          </div>

          {/* Billing Link */}
          <div className="text-center pt-4 border-t">
            <Link
              href="/admin/billing"
              className="text-sm text-blue-600 hover:text-blue-700 hover:underline"
            >
              Ver detalhes da assinatura →
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
