import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/prisma';
import { PricingTable } from '@/components/pricing/PricingTable';

// Force dynamic rendering to fetch latest plans
export const dynamic = 'force-dynamic';

type PlanData = {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  semiannualPrice: number | null;
  annualPrice: number;
  maxApartments: number;
  maxAdmins: number;
  features: string[];
};

async function getActivePlans(): Promise<PlanData[]> {
  try {
    // Try to fetch from Stripe API endpoint (includes real-time prices)
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/public/plans`, {
      cache: 'no-store', // Always fetch fresh prices
    });

    if (response.ok) {
      const data = await response.json();
      return data.plans;
    } else {
      throw new Error('Failed to fetch from Stripe API');
    }
  } catch (error) {
    console.error('Error fetching Stripe prices, falling back to database:', error);

    // Fallback to database prices if Stripe API fails
    const plans = await prisma.subscriptionPlan.findMany({
      where: {
        isActive: true,
        OR: [
          { stripeMonthlyPriceId: { not: null } },
          { stripeSemiannualPriceId: { not: null } },
          { stripeAnnualPriceId: { not: null } },
        ],
      },
      orderBy: { displayOrder: 'asc' },
      select: {
        id: true,
        name: true,
        description: true,
        monthlyPrice: true,
        semiannualPrice: true,
        annualPrice: true,
        maxApartments: true,
        maxAdmins: true,
        features: true,
      },
    });

    return plans;
  }
}

export default async function PricingPage() {
  const plans = await getActivePlans();

  // Mark middle plan (Pro) as popular
  const plansWithPopular = plans.map((plan, index) => ({
    ...plan,
    isPopular: index === Math.floor(plans.length / 2),
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/logo.webp"
                alt="CondomTrack"
                width={160}
                height={40}
                priority
                quality={90}
                className="max-w-[130px] md:max-w-[160px] h-auto w-auto"
              />
            </Link>

            <div className="hidden md:flex items-center space-x-8">
              <Link
                href="/#features"
                className="text-slate-600 hover:text-blue-600 font-medium transition-colors"
              >
                Funcionalidades
              </Link>
              <Link
                href="/pricing"
                className="text-blue-600 font-semibold"
              >
                Preços
              </Link>
              <Link
                href="/#faq"
                className="text-slate-600 hover:text-blue-600 font-medium transition-colors"
              >
                FAQ
              </Link>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/admin/login"
                className="hidden md:block text-slate-600 hover:text-blue-600 font-medium transition-colors"
              >
                Entrar
              </Link>
              <Link
                href="/admin/register"
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-semibold shadow-sm hover:bg-blue-700 hover:shadow-md transition-all"
              >
                Começar Grátis
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Planos para Todo
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                {' '}Tamanho de Condomínio
              </span>
            </h1>
            <p className="text-xl text-slate-600 mb-4">
              Experimente todos os recursos gratuitamente por 7 dias.
            </p>
            <p className="text-lg text-slate-500">
              Sem cartão de crédito. Sem compromisso. Cancele quando quiser.
            </p>
          </div>

          {/* Pricing Table */}
          <PricingTable plans={plansWithPopular} showComparison />
        </div>
      </section>

      {/* Trust Badge Section */}
      <section className="py-16 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">
              Por que escolher o CondomTrack?
            </h2>
            <p className="text-slate-600 text-lg">
              A solução mais completa para gestão de entregas em condomínios
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-lg mb-2">Fácil de Usar</h3>
              <p className="text-slate-600">
                Interface intuitiva que qualquer pessoa consegue usar sem
                treinamento
              </p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-100 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-blue-600"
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
              <h3 className="font-semibold text-lg mb-2">100% Seguro</h3>
              <p className="text-slate-600">
                Seus dados protegidos com criptografia e backup automático
              </p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-100 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-purple-600"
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
              <h3 className="font-semibold text-lg mb-2">Suporte Dedicado</h3>
              <p className="text-slate-600">
                Nossa equipe está sempre pronta para ajudar você
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Pronto para simplificar a gestão de entregas?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Comece seu trial gratuito de 7 dias hoje mesmo. Sem cartão de
            crédito necessário.
          </p>
          <Link
            href="/admin/register"
            className="inline-block px-8 py-4 bg-white text-blue-600 rounded-lg font-bold text-lg shadow-lg hover:shadow-xl hover:scale-105 transition-all"
          >
            Começar Trial Grátis
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <Image
                src="/logo.webp"
                alt="CondomTrack"
                width={140}
                height={35}
                className="h-10 w-auto grayscale opacity-50 contrast-125 mb-4"
              />
              <p className="text-slate-400 text-sm max-w-md">
                Sistema de gestão de entregas para condomínios. Economize
                tempo, elimine extravios e ofereça melhor experiência para os
                moradores.
              </p>
            </div>

            <div>
              <h4 className="font-bold mb-4">Produto</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <Link
                    href="/#features"
                    className="hover:text-white transition-colors"
                  >
                    Funcionalidades
                  </Link>
                </li>
                <li>
                  <Link
                    href="/pricing"
                    className="hover:text-white transition-colors"
                  >
                    Preços
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">Suporte</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Central de Ajuda
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Privacidade
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Termos de Uso
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-slate-800 text-center text-sm text-slate-500">
            <p>
              © {new Date().getFullYear()} CondomTrack. Todos os direitos
              reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
