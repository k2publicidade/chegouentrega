"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Check, Shield, Clock, Users, ChevronRight, Star, ArrowRight, Menu, X, Package, QrCode, Zap } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);

  const heroFeatures = [
    {
      icon: <Package className="w-6 h-6" />,
      title: 'Gestão de Encomendas',
      description: 'Sistema completo para controle de entregas',
    },
    {
      icon: <QrCode className="w-6 h-6" />,
      title: 'QR Code Inteligente',
      description: 'Entrega rápida e segura com código único',
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: 'Segurança Total',
      description: 'Rastreamento completo de todas as encomendas',
    },
  ];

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
      <section className="min-h-screen bg-gradient-to-br from-background via-background to-blue-50/20 flex items-center justify-center px-4 py-20 pt-32">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Badge className="mb-6 bg-[#037fd2]/10 text-[#037fd2] border-[#037fd2]/20 hover:bg-[#037fd2]/20">
                  <Package className="w-3 h-3 mr-1" />
                  Solução Completa para Condomínios
                </Badge>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-5xl md:text-7xl font-bold mb-6 leading-tight"
              >
                <span className="bg-gradient-to-r from-[#0204bf] via-[#037fd2] to-[#0204bf] bg-clip-text text-transparent">
                  Logística Inteligente
                </span>
                <br />
                <span className="text-foreground">para Condomínios</span>
              </motion.h1>

              <motion.h2
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-2xl md:text-3xl font-semibold mb-6 text-foreground"
              >
                O Fim da Confusão nas Encomendas
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="text-lg text-muted-foreground mb-8 max-w-xl"
              >
                Digitalize sua portaria, elimine o papel e garanta segurança total com nosso
                sistema inteligente via QR Code.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex flex-col sm:flex-row gap-4 mb-8"
              >
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link href="/register">
                    <button className="w-full sm:w-auto bg-gradient-to-r from-[#037fd2] to-[#0204bf] hover:from-[#0204bf] hover:to-[#037fd2] text-white shadow-lg shadow-[#037fd2]/30 h-14 px-8 text-lg font-semibold rounded-lg transition-all">
                      Criar Conta Grátis
                    </button>
                  </Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <button
                    onClick={() => document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' })}
                    className="w-full sm:w-auto border-2 border-[#037fd2] text-[#037fd2] hover:bg-[#037fd2] hover:text-white h-14 px-8 text-lg font-semibold rounded-lg transition-all"
                  >
                    Ver Demonstração
                  </button>
                </motion.div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="flex items-center gap-6 flex-wrap"
              >
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-[#037fd2]/10 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-[#037fd2]" />
                  </div>
                  <span className="text-sm font-medium text-foreground">Instalação Expressa</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-[#037fd2]/10 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-[#037fd2]" />
                  </div>
                  <span className="text-sm font-medium text-foreground">14 dias grátis</span>
                </div>
              </motion.div>
            </motion.div>

            {/* Right Content - Feature Cards */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              {/* Decorative gradient background */}
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  rotate: [0, 90, 0],
                }}
                transition={{
                  duration: 20,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="absolute inset-0 bg-gradient-to-r from-[#037fd2]/20 to-[#0204bf]/20 blur-3xl"
              />

              <div className="relative space-y-4">
                {heroFeatures.map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    onHoverStart={() => setHoveredFeature(index)}
                    onHoverEnd={() => setHoveredFeature(null)}
                  >
                    <motion.div
                      animate={{
                        scale: hoveredFeature === index ? 1.05 : 1,
                        x: hoveredFeature === index ? 10 : 0,
                      }}
                      transition={{ duration: 0.3 }}
                    >
                      <Card className="p-6 bg-white/80 backdrop-blur-sm border-border hover:border-[#037fd2]/50 transition-all duration-300 hover:shadow-lg hover:shadow-[#037fd2]/10">
                        <div className="flex items-start gap-4">
                          <motion.div
                            animate={{
                              rotate: hoveredFeature === index ? 360 : 0,
                              scale: hoveredFeature === index ? 1.1 : 1,
                            }}
                            transition={{ duration: 0.6 }}
                            className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-[#037fd2] to-[#0204bf] flex items-center justify-center text-white shadow-lg"
                          >
                            {feature.icon}
                          </motion.div>
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold mb-2 text-foreground">
                              {feature.title}
                            </h3>
                            <p className="text-muted-foreground">{feature.description}</p>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  </motion.div>
                ))}

                {/* Stats Card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                >
                  <Card className="p-6 bg-gradient-to-br from-[#037fd2] to-[#0204bf] border-0 shadow-2xl shadow-[#037fd2]/30">
                    <div className="grid grid-cols-3 gap-4 text-center text-white">
                      <div>
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 1, type: 'spring' }}
                          className="text-3xl font-bold mb-1"
                        >
                          500+
                        </motion.div>
                        <div className="text-sm text-white/80">Condomínios</div>
                      </div>
                      <div>
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 1.1, type: 'spring' }}
                          className="text-3xl font-bold mb-1"
                        >
                          50k+
                        </motion.div>
                        <div className="text-sm text-white/80">Encomendas</div>
                      </div>
                      <div>
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 1.2, type: 'spring' }}
                          className="text-3xl font-bold mb-1"
                        >
                          99.9%
                        </motion.div>
                        <div className="text-sm text-white/80">Precisão</div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              </div>
            </motion.div>
          </div>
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
