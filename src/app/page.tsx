"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Check, Shield, Clock, Users, ChevronRight, Star, ArrowRight, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ChatWidget } from "@/components/chat";
import { TiersSection } from "@/components/pricing";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as any }
  },
};

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-premium-gradient overflow-x-hidden selection:bg-blue-200 selection:text-blue-900">

      {/* Navigation */}
      <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? "glass-premium py-2" : "bg-transparent py-4"}`}>
        <div className="max-w-7xl mx-auto px-6 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2 tap-feedback">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Image
                  src="/logo.webp"
                  alt="Chegou Entrega"
                  width={160}
                  height={40}
                  priority
                  quality={90}
                  className="max-w-[130px] md:max-w-[160px] h-auto w-auto"
                />
              </motion.div>
            </Link>

            <div className="hidden md:flex items-center space-x-8">
              {[
                { label: "Funcionalidades", href: "#funcionalidades" },
                { label: "Preços", href: "/pricing" },
                { label: "Soluções", href: "#soluções" },
                { label: "Depoimentos", href: "#depoimentos" },
              ].map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * i }}
                >
                  <Link href={item.href} className="text-slate-600 hover:text-blue-600 font-semibold transition-colors">
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <Link href="/resident/login" className="hidden md:block text-slate-600 hover:text-blue-600 font-semibold transition-colors">
                Entrar
              </Link>
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", damping: 15 }}
              >
                <Link
                  href="/register"
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-full font-bold shadow-premium hover:bg-blue-700 hover:shadow-uplift transition-all tap-feedback"
                >
                  Começar
                </Link>
              </motion.div>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-2 text-slate-600 hover:text-blue-600 transition-colors tap-feedback"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Sidebar Navigation */}
        <AnimatePresence>
          {isMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] md:hidden"
                onClick={() => setIsMenuOpen(false)}
              />
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed top-0 right-0 h-full w-[280px] bg-white z-[70] shadow-2xl md:hidden flex flex-col"
              >
                <div className="p-6 flex justify-between items-center border-b border-slate-100">
                  <Image
                    src="/logo.webp"
                    alt="Chegou Entrega"
                    width={140}
                    height={35}
                    className="h-8 w-auto"
                  />
                  <button onClick={() => setIsMenuOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 tap-feedback">
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <div className="flex-1 py-8 px-6 space-y-6">
                  <Link onClick={() => setIsMenuOpen(false)} href="#features" className="block text-lg font-bold text-slate-900 hover:text-blue-600 transition-colors">Funcionalidades</Link>
                  <Link onClick={() => setIsMenuOpen(false)} href="#solutions" className="block text-lg font-bold text-slate-900 hover:text-blue-600 transition-colors">Soluções</Link>
                  <Link onClick={() => setIsMenuOpen(false)} href="#testimonials" className="block text-lg font-bold text-slate-900 hover:text-blue-600 transition-colors">Depoimentos</Link>
                  <div className="pt-6 border-t border-slate-100 space-y-4">
                    <Link onClick={() => setIsMenuOpen(false)} href="/resident/login" className="block text-lg font-bold text-slate-600">Entrar</Link>
                    <Link onClick={() => setIsMenuOpen(false)} href="/register" className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-center block shadow-xl shadow-blue-100 tap-feedback">Começar Agora</Link>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-24 pb-16 md:pt-48 md:pb-32 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-100/50 via-transparent to-transparent" />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 left-10 w-48 h-48 md:w-72 md:h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-40 right-10 w-48 h-48 md:w-72 md:h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
        />

        <div className="max-w-7xl mx-auto px-6 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-700 font-bold text-xs md:text-sm mb-8"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Logística Inteligente para Condomínios
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.8 }}
            className="text-4xl sm:text-5xl md:text-7xl font-black tracking-tight text-slate-900 mb-6 text-balance leading-[1.1]"
          >
            O Fim da <span className="text-gradient">Confusão</span> nas Encomendas
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-lg md:text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed text-balance px-4"
          >
            Digitalize sua portaria, elimine o papel e garanta segurança total com nosso sistema inteligente via QR Code.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 px-4"
          >
            <Link
              href="/register"
              className="w-full sm:w-auto px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-lg shadow-uplift hover:bg-blue-700 transition-all tap-feedback flex items-center justify-center gap-2"
            >
              Criar Conta Grátis <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="#demo"
              className="w-full sm:w-auto px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-2xl font-bold text-lg hover:bg-slate-50 transition-all tap-feedback flex items-center justify-center gap-2"
            >
              Ver Demonstração
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 text-sm text-slate-500 font-medium"
          >
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" /> Instalação Expressa
            </div>
            <span className="hidden sm:block h-1 w-1 bg-slate-300 rounded-full" />
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" /> 14 dias grátis
            </div>
          </motion.div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-12 border-y border-slate-100 bg-white/40 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="text-[10px] md:text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-8"
          >
            Condomínios em todo o Brasil já modernizados
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 0.4, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center saturate-0 hover:saturate-100 transition-all duration-700 group"
          >
            <div className="flex items-center justify-center gap-2 text-lg font-black text-slate-400 group-hover:text-slate-600 transition-colors">VILA ROMA</div>
            <div className="flex items-center justify-center gap-2 text-lg font-black text-slate-400 group-hover:text-slate-600 transition-colors">GRAND PARC</div>
            <div className="flex items-center justify-center gap-2 text-lg font-black text-slate-400 group-hover:text-slate-600 transition-colors">JARDINS</div>
            <div className="flex items-center justify-center gap-2 text-lg font-black text-slate-400 group-hover:text-slate-600 transition-colors">HORIZON</div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 md:py-32 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16 md:mb-24 px-4"
          >
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-6 font-display">Tudo que sua portaria precisa</h2>
            <p className="text-lg md:text-xl text-slate-500 font-medium max-w-2xl mx-auto">Interface premium projetada para facilitar a rotina de porteiros e moradores.</p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid md:grid-cols-3 gap-6 md:gap-8 px-2 md:px-0"
          >
            <FeatureCard
              icon={<Shield className="w-7 h-7 text-blue-600" />}
              title="Segurança Máxima"
              description="Retirada exclusivamente via QR Code único criptografado. Dê adeus às entregas erradas."
            />
            <FeatureCard
              icon={<Clock className="w-7 h-7 text-indigo-600" />}
              title="Avisos em Real-time"
              description="Moradores recebem alertas instantâneos via WhatsApp e E-mail assim que o pacote é processado."
            />
            <FeatureCard
              icon={<Users className="w-7 h-7 text-blue-500" />}
              title="Gestão Unificada"
              description="Dashboard completo para síndicos. Controle total de fluxos com relatórios automáticos."
            />
          </motion.div>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="solutions" className="py-20 md:py-32 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,_rgba(59,130,246,0.1),transparent_50%)]" />

        <div className="max-w-7xl mx-auto px-6 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="px-4"
            >
              <div className="inline-block px-4 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-xs font-black uppercase tracking-widest mb-6">
                Fluxo Inteligente
              </div>
              <h2 className="text-3xl md:text-5xl font-black mb-8 leading-tight">
                Modernize seu Condomínio <br className="hidden md:block" /> em Questão de Minutos
              </h2>
              <p className="text-slate-400 text-lg mb-10 leading-relaxed font-medium">
                Transforme a experiênicia de morar e gerenciar. Nosso ecossistema automatiza cada etapa, desde a chegada até a retirada.
              </p>

              <div className="space-y-6">
                {[
                  "Registro fotográfico inteligente",
                  "Assinatura digital comprovada",
                  "Histórico disponível na palma da mão",
                  "Suporte premium especializado"
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    viewport={{ once: true }}
                    className="flex items-center gap-4 group"
                  >
                    <div className="w-10 h-10 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 group-hover:border-blue-500 transition-colors">
                      <Check className="w-5 h-5 text-blue-400" />
                    </div>
                    <span className="text-slate-200 font-bold">{item}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative px-4"
            >
              <div className="absolute inset-0 bg-blue-500 blur-[100px] opacity-10 animate-pulse" />
              <div className="relative bg-slate-800/50 backdrop-blur-xl border border-white/5 rounded-[2.5rem] p-6 shadow-2xl">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-3 h-3 rounded-full bg-rose-500/50" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/50" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/50" />
                </div>
                <div className="space-y-4">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    viewport={{ once: true }}
                    className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center gap-4"
                  >
                    <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-2xl">📦</div>
                    <div>
                      <div className="text-sm font-black text-white">Pacote Retirado</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Apt 402 • Bloco B</div>
                    </div>
                    <div className="ml-auto text-[10px] text-slate-500 font-bold">Agora</div>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    viewport={{ once: true }}
                    className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center gap-4"
                  >
                    <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-2xl">🔔</div>
                    <div>
                      <div className="text-sm font-black text-white">Alerta Enviado</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Apt 115 • Morador Notificado</div>
                    </div>
                    <div className="ml-auto text-[10px] text-slate-500 font-bold">5 min</div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Pricing Preview Section */}
      <section id="pricing" className="py-20 md:py-32 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16 md:mb-20"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 border border-blue-100 rounded-full text-blue-600 text-xs font-black uppercase tracking-widest mb-6">
              Planos e Preços
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-6 font-display">
              Planos que cabem no seu bolso
            </h2>
            <p className="text-lg md:text-xl text-slate-500 font-medium max-w-2xl mx-auto">
              Comece grátis e evolua conforme a necessidade do seu condomínio
            </p>
          </motion.div>

          <TiersSection />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 text-blue-600 font-bold hover:text-blue-700 transition-colors group"
            >
              Ver detalhes completos dos planos
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32 relative overflow-hidden bg-white">
        <div className="max-w-5xl mx-auto px-6 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative bg-blue-600 rounded-[3rem] p-10 md:p-24 shadow-uplift overflow-hidden"
          >
            {/* Visual Flare */}
            <div className="absolute top-0 right-0 -mr-40 -mt-40 w-96 h-96 bg-white/10 rounded-full blur-[80px]" />
            <div className="absolute bottom-0 left-0 -ml-40 -mb-40 w-96 h-96 bg-black/10 rounded-full blur-[80px]" />

            <h2 className="text-3xl md:text-6xl font-black text-white mb-8 relative z-10 leading-tight">
              A Revolução das Entregas <br /> Começa Agora
            </h2>
            <p className="text-blue-100 text-lg md:text-xl mb-12 max-w-2xl mx-auto relative z-10 font-medium">
              Não perca mais tempo com planilhas e reclamações. Experimente o futuro da portaria.
            </p>

            <Link
              href="/register"
              className="inline-block px-12 py-5 bg-white text-blue-700 rounded-2xl font-black text-xl shadow-2xl hover:bg-blue-50 transition-all tap-feedback w-full md:w-auto relative z-10"
            >
              Começar Teste Grátis
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-50 pt-20 pb-12 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-20 text-center md:text-left">
            <div className="col-span-1 md:col-span-2 flex flex-col items-center md:items-start">
              <Image
                src="/logo.webp"
                alt="Chegou Entrega"
                width={140}
                height={35}
                className="h-10 mb-8 w-auto grayscale opacity-50 contrast-125"
              />
              <p className="text-slate-500 font-medium leading-relaxed max-w-xs">
                Transformando portarias em hubs de logística eficientes e seguros para o morador moderno.
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="font-black text-slate-900 uppercase tracking-widest text-xs">Produto</h4>
              <ul className="space-y-3 text-slate-500 font-bold">
                <li><Link href="#" className="hover:text-blue-600 transition-colors">Funcionalidades</Link></li>
                <li><Link href="#" className="hover:text-blue-600 transition-colors">Para Síndicos</Link></li>
                <li><Link href="#" className="hover:text-blue-600 transition-colors">Portaria</Link></li>
                <li><Link href="/pricing" className="hover:text-blue-600 transition-colors">Preços</Link></li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="font-black text-slate-900 uppercase tracking-widest text-xs">Apoio</h4>
              <ul className="space-y-3 text-slate-500 font-bold">
                <li><Link href="#" className="hover:text-blue-600 transition-colors">Privacidade</Link></li>
                <li><Link href="#" className="hover:text-blue-600 transition-colors">Suporte</Link></li>
                <li><Link href="#" className="hover:text-blue-600 transition-colors">Contato</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-200 text-center text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">
            © {new Date().getFullYear()} Chegou Entrega • Built for Excellence
          </div>
        </div>
      </footer>

      {/* Chat Widget */}
      <ChatWidget />
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
      className="p-8 md:p-10 bg-white rounded-[2.5rem] border border-slate-100 shadow-soft hover:shadow-premium transition-all duration-500 group"
    >
      <div className="w-16 h-16 bg-slate-50 rounded-[1.5rem] flex items-center justify-center mb-8 group-hover:bg-blue-50 group-hover:scale-110 transition-all duration-500">
        {icon}
      </div>
      <h3 className="text-xl md:text-2xl font-black text-slate-900 mb-4 tracking-tight">{title}</h3>
      <p className="text-slate-500 leading-relaxed font-medium">
        {description}
      </p>
    </motion.div>
  );
}
