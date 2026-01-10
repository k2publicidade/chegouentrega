'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AlertTriangle, RefreshCw, Home, Mail } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface CheckoutErrorPageProps {
  searchParams?: {
    reason?: string;
    message?: string;
  };
}

export default function CheckoutErrorPage({ searchParams }: CheckoutErrorPageProps) {
  const router = useRouter();
  
  const getErrorMessage = () => {
    switch (searchParams?.reason) {
      case 'checkout_failed':
        return 'O pagamento não pode ser processado. Verifique seus dados de cartão ou tente novamente.';
      case 'payment_failed':
        return 'O pagamento foi recusado. Verifique seu cartão de crédito ou use outro método de pagamento.';
      case 'session_expired':
        return 'A sessão de checkout expirou. Por favor, tente novamente.';
      case 'customer_creation_failed':
        return 'Erro ao criar seu cadastro no sistema de pagamento. Tente novamente ou entre em contato com o suporte.';
      case 'plan_not_found':
        return 'O plano selecionado não está mais disponível. Por favor, escolha outro plano.';
      case 'unauthorized':
        return 'Você não está autenticado. Por favor, faça login e tente novamente.';
      case 'invalid_subscription':
        return 'Houve um erro com sua assinatura. Entre em contato com o suporte.';
      default:
        return searchParams?.message || 'Ocorreu um erro inesperado durante o checkout. Tente novamente ou entre em contato com o suporte.';
    }
  };

  const errorTitle = () => {
    switch (searchParams?.reason) {
      case 'payment_failed':
        return 'Pagamento Recusado';
      case 'session_expired':
        return 'Sessão Expirada';
      case 'customer_creation_failed':
      case 'plan_not_found':
        return 'Erro de Configuração';
      case 'unauthorized':
        return 'Erro de Autenticação';
      default:
        return 'Erro no Checkout';
    }
  };

  const handleRetry = () => {
    // Redirecionar para billing para tentar novamente
    router.push('/admin/billing?retry=true');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-red-50/30 to-slate-50 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-red-100 p-3">
              <AlertTriangle className="h-12 w-12 text-red-600" />
            </div>
          </div>
          <CardTitle className="text-3xl">{errorTitle()}</CardTitle>
          <CardDescription className="text-base">
            {getErrorMessage()}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Error Details */}
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-6 space-y-3">
            <h3 className="font-semibold text-slate-900">
              O que pode ter acontecido?
            </h3>
            <ul className="space-y-2 text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <div className="rounded-full bg-slate-300 w-1.5 h-1.5 mt-2 shrink-0" />
                <span>
                  O cartão pode ter sido recusado pelo banco ou estar com limite insuficiente
                </span>
              </li>
              <li className="flex items-start gap-2">
                <div className="rounded-full bg-slate-300 w-1.5 h-1.5 mt-2 shrink-0" />
                <span>
                  Dados do cartão podem estar incorretos
                </span>
              </li>
              <li className="flex items-start gap-2">
                <div className="rounded-full bg-slate-300 w-1.5 h-1.5 mt-2 shrink-0" />
                <span>
                  Conexão pode ter caído durante o processo de pagamento
                </span>
              </li>
              <li className="flex items-start gap-2">
                <div className="rounded-full bg-slate-300 w-1.5 h-1.5 mt-2 shrink-0" />
                <span>
                  Sessão de checkout pode ter expirado por inatividade
                </span>
              </li>
            </ul>
          </div>

          {/* What to do next */}
          <div className="space-y-3">
            <h3 className="font-semibold">O que fazer agora?</h3>
            <div className="space-y-2 text-sm text-slate-700">
              <p>
                1. Verifique os dados do seu cartão de crédito
              </p>
              <p>
                2. Certifique-se de que há limite disponível
              </p>
              <p>
                3. Tente novamente usando o botão abaixo
              </p>
              <p>
                4. Se o problema persistir, entre em contato com o suporte
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button
              onClick={handleRetry}
              className="flex-1"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Tentar Novamente
            </Button>
            <Button
              onClick={() => router.push('/admin/billing')}
              variant="outline"
              className="flex-1"
            >
              <Home className="mr-2 h-4 w-4" />
              Ir para Billing
            </Button>
          </div>

          {/* Support Section */}
          <div className="text-center pt-4 border-t space-y-2">
            <p className="text-sm text-muted-foreground">
              O problema persiste após várias tentativas?
            </p>
            <Link
              href="mailto:suporte@condomtrack.com.br"
              className="text-sm text-blue-600 hover:text-blue-700 hover:underline inline-flex items-center gap-1"
            >
              <Mail className="h-4 w-4" />
              Fale com nosso suporte →
            </Link>
          </div>

          {/* Error Reference */}
          {searchParams?.reason && (
            <div className="text-center pt-2">
              <p className="text-xs text-muted-foreground">
                Código do erro: {searchParams.reason}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
