import Link from "next/link";
import { Check, Shield, Clock, Users, ChevronRight, Star, ArrowRight, Menu, X } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 overflow-x-hidden selection:bg-blue-200 selection:text-blue-900">

      {/* Navigation */}
      <nav className="fixed w-full z-50 glass border-b border-white/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 text-white p-2 rounded-lg">
                <Shield className="w-6 h-6" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-700">
                Chegou Entrega
              </span>
            </div>

            <div className="hidden md:flex items-center space-x-8">
              <Link href="#features" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Funcionalidades</Link>
              <Link href="#solutions" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Soluções</Link>
              <Link href="#testimonials" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Depoimentos</Link>
            </div>

            <div className="flex items-center gap-4">
              <Link href="/resident/login" className="hidden md:block text-slate-600 hover:text-blue-600 font-medium transition-colors">
                Entrar
              </Link>
              <Link
                href="/register"
                className="px-6 py-2.5 bg-blue-600 text-white rounded-full font-semibold shadow-lg hover:bg-blue-700 hover:shadow-blue-500/30 transition-all hover:-translate-y-0.5"
              >
                Começar Grátis
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-100/50 via-transparent to-transparent" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" />
        <div className="absolute top-40 right-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse delay-100" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-700 font-medium text-sm mb-8 animate-fade-in-up">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              A Revolução na Logística de Condomínios
            </div>

            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-slate-900 mb-8 animate-fade-in-up delay-100 text-balance">
              O Fim da <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Confusão</span> nas Encomendas
            </h1>

            <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-in-up delay-200 text-balance">
              Digitalize sua portaria, elimine planilhas de papel e garanta segurança total com nosso sistema inteligente de gestão de entregas via QR Code.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up delay-300">
              <Link
                href="/register"
                className="w-full sm:w-auto px-8 py-4 bg-blue-600 text-white rounded-xl font-bold text-lg shadow-xl hover:bg-blue-700 hover:shadow-blue-500/25 transition-all hover:-translate-y-1 flex items-center justify-center gap-2"
              >
                Criar Conta Grátis <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="#demo"
                className="w-full sm:w-auto px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold text-lg hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center gap-2"
              >
                Ver Demonstração
              </Link>
            </div>

            <p className="mt-6 text-sm text-slate-500 animate-fade-in-up delay-300 flex items-center justify-center gap-2">
              <Check className="w-4 h-4 text-green-500" /> Instalação em 2 minutos
              <span className="h-1 w-1 bg-slate-300 rounded-full" />
              <Check className="w-4 h-4 text-green-500" /> Sem compromisso
            </p>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-12 border-y border-slate-200 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-8">
            Condomínios em todo o Brasil confiam no Chegou Entrega
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center opacity-60">
            {/* Placeholder Logos */}
            <div className="flex items-center justify-center gap-2 text-xl font-bold text-slate-400">
              <div className="w-8 h-8 bg-slate-200 rounded-lg"></div> Vila Roma
            </div>
            <div className="flex items-center justify-center gap-2 text-xl font-bold text-slate-400">
              <div className="w-8 h-8 bg-slate-200 rounded-lg"></div> Jardins
            </div>
            <div className="flex items-center justify-center gap-2 text-xl font-bold text-slate-400">
              <div className="w-8 h-8 bg-slate-200 rounded-lg"></div> Grand Parc
            </div>
            <div className="flex items-center justify-center gap-2 text-xl font-bold text-slate-400">
              <div className="w-8 h-8 bg-slate-200 rounded-lg"></div> Horizon
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Tudo que sua portaria precisa</h2>
            <p className="text-xl text-slate-600">Simples, poderoso e seguro.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Shield className="w-8 h-8 text-blue-600" />}
              title="Segurança Máxima"
              description="Retirada apenas com QR Code único e criptografado. Acabe com entregas erradas ou extraviadas."
            />
            <FeatureCard
              icon={<Clock className="w-8 h-8 text-purple-600" />}
              title="Notificações Instantâneas"
              description="Moradores recebem alertas no WhatsApp e E-mail assim que a encomenda chega na portaria."
            />
            <FeatureCard
              icon={<Users className="w-8 h-8 text-indigo-600" />}
              title="Gestão Simplificada"
              description="Dashboard completo para porteiros e síndicos. Controle total do fluxo de entrada e saída."
            />
          </div>
        </div>
      </section>

      {/* How it Works / Benefits */}
      <section id="solutions" className="py-24 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,_rgba(59,130,246,0.15),transparent_50%)]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6">Adeus ao "Caderninho" da Portaria</h2>
              <p className="text-slate-300 text-lg mb-8 leading-relaxed">
                Transforme a experiência dos moradores e a rotina dos porteiros. Nosso sistema automatiza o registro de encomendas com leitura de etiquetas e disparo de avisos.
              </p>

              <ul className="space-y-4">
                {[
                  "Registro fotográfico da encomenda",
                  "Assinatura digital na retirada",
                  "Histórico completo pesquisável",
                  "Suporte 24/7 para sua equipe"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4 text-blue-400" />
                    </div>
                    <span className="text-slate-200">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-blue-500 blur-3xl opacity-20 animate-pulse" />
              <div className="relative bg-slate-800 border border-slate-700 rounded-2xl p-8 shadow-2xl transform md:rotate-3 hover:rotate-0 transition-all duration-500">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-slate-700/50 rounded-lg">
                    <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">📦</div>
                    <div>
                      <div className="text-sm font-medium text-white">Encomenda Retirada</div>
                      <div className="text-xs text-slate-400">Apt 302 - Ricardo Silva</div>
                    </div>
                    <div className="ml-auto text-xs text-slate-400">Agora</div>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-slate-700/50 rounded-lg">
                    <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-400">🔔</div>
                    <div>
                      <div className="text-sm font-medium text-white">Notificação Enviada</div>
                      <div className="text-xs text-slate-400">Apt 104 - Ana Clara</div>
                    </div>
                    <div className="ml-auto text-xs text-slate-400">2 min</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-12 md:p-20 shadow-2xl relative overflow-hidden">

            {/* Decorative circles */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-black/10 rounded-full blur-3xl" />

            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 relative z-10">
              Pronto para modernizar seu condomínio?
            </h2>
            <p className="text-blue-100 text-xl mb-10 max-w-2xl mx-auto relative z-10">
              Junte-se a centenas de condomínios que já eliminaram o caos das entregas.
            </p>

            <Link
              href="/register"
              className="inline-block px-10 py-4 bg-white text-blue-700 rounded-full font-bold text-lg shadow-lg hover:bg-blue-50 hover:scale-105 transition-all w-full md:w-auto relative z-10"
            >
              Começar Teste Grátis
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-50 pt-20 pb-10 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-blue-600 text-white p-1.5 rounded-lg">
                  <Shield className="w-5 h-5" />
                </div>
                <span className="text-xl font-bold text-slate-900">Chegou Entrega</span>
              </div>
              <p className="text-slate-500 leading-relaxed max-w-sm">
                A plataforma mais completa para gestão de encomendas em condomínios residenciais e comerciais. Segurança e praticidade em primeiro lugar.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 mb-4">Produto</h4>
              <ul className="space-y-3 text-slate-600">
                <li><Link href="#" className="hover:text-blue-600">Funcionalidades</Link></li>
                <li><Link href="#" className="hover:text-blue-600">Para Síndicos</Link></li>
                <li><Link href="#" className="hover:text-blue-600">Para Porteiros</Link></li>
                <li><Link href="#" className="hover:text-blue-600">Planos</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 mb-4">Legal</h4>
              <ul className="space-y-3 text-slate-600">
                <li><Link href="#" className="hover:text-blue-600">Privacidade</Link></li>
                <li><Link href="#" className="hover:text-blue-600">Termos de Uso</Link></li>
                <li><Link href="#" className="hover:text-blue-600">Contato</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-200 text-center text-slate-500 text-sm">
            © {new Date().getFullYear()} Chegou Entrega. Todos os direitos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-8 bg-white rounded-2xl border border-slate-100 shadow-lg hover:shadow-xl transition-shadow hover:-translate-y-1 duration-300">
      <div className="w-14 h-14 bg-slate-50 rounded-xl flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
      <p className="text-slate-600 leading-relaxed">
        {description}
      </p>
    </div>
  );
}
