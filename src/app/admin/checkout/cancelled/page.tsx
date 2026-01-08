'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { XCircle, ArrowLeft, CreditCard } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function CheckoutCancelledPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-slate-100 p-3">
              <XCircle className="h-12 w-12 text-slate-600" />
            </div>
          </div>
          <CardTitle className="text-3xl">Checkout Cancelado</CardTitle>
          <CardDescription className="text-lg">
            Você cancelou o processo de pagamento
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Information Message */}
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-6 space-y-3">
            <h3 className="font-semibold text-slate-900">
              O que isso significa?
            </h3>
            <ul className="space-y-2 text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <div className="rounded-full bg-slate-200 w-1.5 h-1.5 mt-2 shrink-0" />
                <span>
                  Nenhuma cobrança foi realizada no seu cartão
                </span>
              </li>
              <li className="flex items-start gap-2">
                <div className="rounded-full bg-slate-200 w-1.5 h-1.5 mt-2 shrink-0" />
                <span>
                  Você pode tentar novamente a qualquer momento
                </span>
              </li>
              <li className="flex items-start gap-2">
                <div className="rounded-full bg-slate-200 w-1.5 h-1.5 mt-2 shrink-0" />
                <span>
                  Se teve algum problema, nossa equipe pode ajudar
                </span>
              </li>
            </ul>
          </div>

          {/* Why Choose Us */}
          <div className="space-y-3">
            <h3 className="font-semibold">Por que assinar agora?</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex gap-3">
                <div className="rounded-lg bg-blue-100 p-2 h-fit">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-medium text-sm">Trial de 7 dias grátis</h4>
                  <p className="text-xs text-muted-foreground">
                    Teste todos os recursos sem custo
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="rounded-lg bg-green-100 p-2 h-fit">
                  <svg
                    className="h-5 w-5 text-green-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <div>
                  <h4 className="font-medium text-sm">Sem compromisso</h4>
                  <p className="text-xs text-muted-foreground">
                    Cancele quando quiser
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="rounded-lg bg-purple-100 p-2 h-fit">
                  <svg
                    className="h-5 w-5 text-purple-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </div>
                <div>
                  <h4 className="font-medium text-sm">100% Seguro</h4>
                  <p className="text-xs text-muted-foreground">
                    Pagamento via Stripe
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="rounded-lg bg-orange-100 p-2 h-fit">
                  <svg
                    className="h-5 w-5 text-orange-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"
                    />
                  </svg>
                </div>
                <div>
                  <h4 className="font-medium text-sm">Suporte dedicado</h4>
                  <p className="text-xs text-muted-foreground">
                    Equipe sempre disponível
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button
              onClick={() => router.push('/pricing')}
              className="flex-1"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Ver Planos Novamente
            </Button>
            <Button
              onClick={() => router.push('/admin')}
              variant="outline"
              className="flex-1"
            >
              Voltar ao Dashboard
            </Button>
          </div>

          {/* Help Section */}
          <div className="text-center pt-4 border-t space-y-2">
            <p className="text-sm text-muted-foreground">
              Teve algum problema durante o checkout?
            </p>
            <Link
              href="#"
              className="text-sm text-blue-600 hover:text-blue-700 hover:underline inline-block"
            >
              Fale com nosso suporte →
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
