"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import {
  Check, Shield, Clock, Users, ChevronRight, Star, ArrowRight, Menu, X,
  Package, QrCode, Zap, Bell, BarChart3, Smartphone, FileText, Lock, LayoutDashboard
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { ChatWidget } from "@/components/chat";
import { TiersSection } from "@/components/pricing";
import { Hero } from "@/components/landing/Hero";
import { ShimmerButton } from "@/components/ui/shimmer-button";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Funcionalidades", href: "#funcionalidades" },
    { name: "Como Funciona", href: "#como-funciona" },
    { name: "Preços", href: "#precos" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b ${isScrolled
        ? "bg-white/80 backdrop-blur-md border-slate-200/50 py-3"
        : "bg-transparent border-transparent py-5"
        }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="relative">
            <div className="absolute inset-0 bg-blue-500 blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
            <Image
              src="/logo.webp"
              alt="Chegou Entrega"
              width={160}
              height={40}
              className="h-9 w-auto relative z-10"
            />
          </div>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors relative group"
            >
              {link.name}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 group-hover:w-full transition-all duration-300" />
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-4">
          <Link
            href="/resident/login"
            className="text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors"
          >
            Entrar
          </Link>
          <Link href="/register">
            <ShimmerButton className="rounded-full px-6 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 hover:-translate-y-0.5">
              Começar Grátis
            </ShimmerButton>
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 bg-white border-b border-slate-100 shadow-xl p-6 md:hidden flex flex-col gap-4"
          >
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-lg font-medium text-slate-800 py-2 border-b border-slate-50"
              >
                {link.name}
              </Link>
            ))}
            <div className="flex flex-col gap-3 mt-4">
              <Link href="/resident/login" onClick={() => setIsMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full justify-center rounded-xl">Entrar</Button>
              </Link>
              <Link href="/register" onClick={() => setIsMobileMenuOpen(false)}>
                <ShimmerButton className="w-full justify-center rounded-xl">Criar Conta</ShimmerButton>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};



const FeatureCard = ({ children, className = "", lightText = false }: { children: React.ReactNode; className?: string; lightText?: boolean }) => {
  const divRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const handleMouseEnter = () => {
    setOpacity(1);
  };

  const handleMouseLeave = () => {
    setOpacity(0);
  };

  return (
    <motion.div
      ref={divRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -5, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`relative overflow-hidden rounded-3xl p-8 border transition-all duration-300 group hover:shadow-2xl hover:shadow-blue-500/10 ${className}`}
    >
      {/* Spotlight Gradient */}
      <div
        className="pointer-events-none absolute -inset-px opacity-0 transition duration-300 z-0"
        style={{
          opacity,
          background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, ${lightText ? 'rgba(255,255,255,0.15)' : 'rgba(59,130,246,0.1)'}, transparent 40%)`,
        }}
      />

      {/* Relative content container to sit above the absolute gradient */}
      <div className="relative z-10 h-full flex flex-col">
        {children}
      </div>
    </motion.div>
  );
};

const Features = () => {
  const features = [
    {
      title: "Segurança Total",
      description: "QR Code criptografado para cada retirada. Registro fotográfico e assinatura digital garantem 100% de rastreabilidade.",
      icon: <Shield className="w-6 h-6 text-white" />,
      className: "md:col-span-2 bg-gradient-to-br from-blue-600 to-indigo-700 text-white border-transparent",
      lightText: true
    },
    {
      title: "Notificações WhatsApp",
      description: "Alertas automáticos no app que todo mundo já usa. Sem necessidade de instalar nada novo.",
      icon: <Bell className="w-6 h-6 text-blue-600" />,
      className: "bg-white border-slate-200",
      lightText: false
    },
    {
      title: "Dashboard em Tempo Real",
      description: "Métricas de desempenho, volume de entregas e tempos de resposta para o síndico.",
      icon: <BarChart3 className="w-6 h-6 text-indigo-600" />,
      className: "bg-white border-slate-200",
      lightText: false
    },
    {
      title: "App do Morador",
      description: "Interface exclusiva para moradores acompanharem histórico e pendências.",
      icon: <Smartphone className="w-6 h-6 text-sky-600" />,
      className: "md:col-span-2 bg-slate-900 text-white border-slate-800",
      lightText: true
    },
  ];

  return (
    <section id="funcionalidades" className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <Badge variant="outline" className="mb-4 border-blue-200 text-blue-700 bg-blue-50">Recursos Poderosos</Badge>
          <h2 className="text-4xl font-bold text-slate-900 mb-4">Tudo que você precisa para uma gestão moderna</h2>
          <p className="text-slate-600 text-lg">Substitua o caderno de papel por uma solução que agrada porteiros, síndicos e moradores.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature, idx) => (
            <FeatureCard
              key={idx}
              className={feature.className}
              lightText={feature.lightText}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 shadow-sm transition-transform duration-300 group-hover:scale-110 ${feature.lightText ? 'bg-white/10 backdrop-blur-sm' : 'bg-slate-100'}`}>
                {feature.icon}
              </div>
              <h3 className={`text-2xl font-bold mb-3 ${feature.lightText ? 'text-white' : 'text-slate-900'}`}>{feature.title}</h3>
              <p className={`text-lg leading-relaxed ${feature.lightText ? 'text-white/80' : 'text-slate-600'}`}>{feature.description}</p>

              {feature.lightText && (
                <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-white/5 rounded-full blur-3xl group-hover:bg-white/10 transition-colors duration-500" />
              )}
            </FeatureCard>
          ))}
        </div>
      </div>
    </section>
  );
};

const Steps = () => {
  const steps = [
    {
      num: "01",
      title: "Recebimento",
      desc: "O porteiro scaneia a etiqueta ou registra a encomenda em segundos."
    },
    {
      num: "02",
      title: "Notificação",
      desc: "O morador recebe um aviso imediato com código de retirada seguro."
    },
    {
      num: "03",
      title: "Entrega",
      desc: "Baixa automática no sistema com assinatura digital na retirada."
    }
  ];

  return (
    <section id="como-funciona" className="py-24 bg-slate-950 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <Badge variant="outline" className="mb-6 border-blue-500/30 text-blue-400 bg-blue-500/10">Passo a Passo</Badge>
            <h2 className="text-4xl font-bold text-white mb-6">Simplifique a rotina da portaria</h2>
            <p className="text-lg text-slate-400 mb-12">Processo intuitivo que não requer treinamento complexo. Funcionários aprendem a usar em menos de 10 minutos.</p>

            <div className="space-y-8">
              {steps.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.2 }}
                  className="flex gap-6 group"
                >
                  <div className="flex-shrink-0 w-12 h-12 rounded-2xl border border-blue-500/20 bg-blue-500/10 text-blue-400 font-bold flex items-center justify-center text-lg group-hover:bg-blue-500 group-hover:text-white transition-all duration-300 shadow-lg shadow-blue-900/20">
                    {step.num}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">{step.title}</h3>
                    <p className="text-slate-400">{step.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/20 to-indigo-600/20 rounded-[3rem] transform rotate-3 blur-sm" />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-800"
            >
              <div className="bg-slate-950 p-4 flex items-center gap-4 border-b border-slate-800">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <div className="w-3 h-3 rounded-full bg-green-500/80" />
                </div>
                <div className="h-6 w-64 bg-slate-800 rounded-md mx-auto" />
              </div>
              <div className="p-8">
                <div className="space-y-6">
                  <div className="flex justify-between items-center pb-6 border-b border-slate-800">
                    <h4 className="font-semibold text-lg text-white">Últimas Entregas</h4>
                    <Button variant="ghost" size="sm" className="text-blue-400 hover:text-blue-300 hover:bg-slate-800">Ver Todas</Button>
                  </div>
                  {[1, 2, 3].map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:bg-slate-800 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-slate-300">
                          <Package size={20} />
                        </div>
                        <div>
                          <div className="font-medium text-white">Apt {100 + i * 5}</div>
                          <div className="text-xs text-slate-400">Há {i * 15 + 5} min</div>
                        </div>
                      </div>
                      <Badge variant="secondary" className="bg-green-500/10 text-green-400 hover:bg-green-500/20 border-0">Entregue</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

const SocialProof = () => {
  return (
    <section className="py-20 border-y border-slate-100 bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-6 text-center">
        <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-8">Confiança de grandes condomínios</p>
        <div className="flex flex-wrap justify-center items-center gap-12 lg:gap-20 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
          {/* Placeholder Logos - Using text for now but styled properly */}
          <span className="text-xl font-bold font-serif text-slate-800">GrandParc</span>
          <span className="text-xl font-bold font-sans text-slate-800 tracking-tighter">Vila<span className="text-blue-600">Roma</span></span>
          <span className="text-xl font-bold font-mono text-slate-800">Horizon Tower</span>
          <span className="text-xl font-bold font-serif italic text-slate-800">Jardins do Sul</span>
        </div>
      </div>
    </section>
  )
}

const Footer = () => {
  return (
    <footer className="bg-slate-950 text-slate-300 py-16">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-12">
        <div className="col-span-1 md:col-span-2 space-y-6">
          <Image src="/logo.webp" alt="Logo" width={140} height={40} className="brightness-0 invert opacity-90 h-8 w-auto" />
          <p className="max-w-sm text-slate-400 leading-relaxed">
            A revolução na gestão de encomendas para condomínios residenciais e comerciais. Segurança, rapidez e tecnologia.
          </p>
        </div>
        <div>
          <h4 className="font-bold text-white mb-6">Produto</h4>
          <ul className="space-y-4">
            <li><Link href="#funcionalidades" className="hover:text-white transition-colors">Funcionalidades</Link></li>
            <li><Link href="#precos" className="hover:text-white transition-colors">Planos</Link></li>
            <li><Link href="/resident/login" className="hover:text-white transition-colors">Área do Morador</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-white mb-6">Empresa</h4>
          <ul className="space-y-4">
            <li><Link href="#" className="hover:text-white transition-colors">Sobre Nós</Link></li>
            <li><Link href="#" className="hover:text-white transition-colors">Contato</Link></li>
            <li><Link href="#" className="hover:text-white transition-colors">Termos de Uso</Link></li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 mt-16 pt-8 border-t border-slate-800 text-center text-sm text-slate-500">
        &copy; {new Date().getFullYear()} ChegouEntrega. Todos os direitos reservados.
      </div>
    </footer>
  );
};

// --- Main Page Component ---

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      <Navbar />
      <Hero />
      <SocialProof />
      <Features />
      <Steps />

      {/* Pricing Section Wrapper */}
      <section id="precos" className="py-24 px-6 md:px-0 bg-white">
        <div className="max-w-7xl mx-auto mb-16 px-6 text-center">
          <Badge className="bg-blue-50 text-blue-700 border-blue-200 mb-4">Investimento</Badge>
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Planos transparentes
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Sem taxas escondidas. Escolha o melhor para o tamanho do seu condomínio.
          </p>
        </div>
        <TiersSection />
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-slate-50/50 -z-10" />
        <div className="max-w-5xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 rounded-[3rem] p-12 md:p-24 text-center text-white shadow-2xl shadow-blue-900/30 relative overflow-hidden group"
          >
            {/* Animated Background Layers */}
            <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10" />

            {/* Floating Orbs */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-indigo-500/30 rounded-full blur-[100px] group-hover:bg-indigo-400/30 transition-colors duration-1000" />
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 bg-blue-400/30 rounded-full blur-[100px] group-hover:bg-blue-300/30 transition-colors duration-1000" />

            {/* Floating Icons */}
            <motion.div
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-12 left-12 opacity-10 md:opacity-20 pointer-events-none"
            >
              <Package className="w-16 h-16 rotate-12" />
            </motion.div>
            <motion.div
              animate={{ y: [0, 15, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute bottom-12 right-12 opacity-10 md:opacity-20 pointer-events-none"
            >
              <Shield className="w-20 h-20 -rotate-12" />
            </motion.div>

            <div className="relative z-10 max-w-3xl mx-auto">
              <Badge className="mb-6 bg-white/10 text-white border-white/20 backdrop-blur-md px-4 py-1.5 hover:bg-white/20 transition-colors">
                Comece agora mesmo
              </Badge>
              <h2 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight leading-tight text-white drop-shadow-sm">
                Pronto para
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-white"> modernizar </span>
                seu condomínio?
              </h2>
              <p className="text-xl text-blue-100 mb-10 leading-relaxed drop-shadow-sm">
                Junte-se a centenas de síndicos e administradoras que já transformaram a gestão de encomendas com segurança e tecnologia.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link href="/register">
                  <ShimmerButton
                    background="#ffffff"
                    shimmerColor="#2563eb"
                    className="h-16 px-12 text-lg text-blue-700 hover:bg-blue-50 hover:text-blue-800 rounded-full shadow-xl shadow-blue-900/20 font-bold tracking-wide"
                  >
                    Criar Conta Grátis
                    <ArrowRight className="ml-2 w-5 h-5 text-blue-600" />
                  </ShimmerButton>
                </Link>
                <p className="text-sm text-blue-200 mt-4 sm:mt-0 sm:absolute sm:-bottom-12">
                  Sem cartão de crédito • Cancelamento a qualquer momento
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
      <ChatWidget />
    </div>
  );
}
