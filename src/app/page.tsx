"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Check, Shield, Clock, Users, ChevronRight, Star, ArrowRight, Menu, X, Package, QrCode, Zap, Bell, BarChart3, Smartphone, FileText } from "lucide-react";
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
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as any }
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

  const features = [
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Segurança Total",
      description: "QR Code único e criptografado para cada entrega. Eliminamos 100% dos extravios.",
      gradient: "from-blue-500 to-blue-600"
    },
    {
      icon: <Bell className="w-6 h-6" />,
      title: "Notificação Instantânea",
      description: "Moradores recebem alertas em tempo real via WhatsApp, Email e SMS.",
      gradient: "from-blue-600 to-blue-700"
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Dashboard Inteligente",
      description: "Relatórios automáticos e insights para otimizar a gestão do condomínio.",
      gradient: "from-blue-700 to-blue-800"
    },
    {
      icon: <Smartphone className="w-6 h-6" />,
      title: "App Residente",
      description: "Acompanhe suas entregas direto do celular com interface intuitiva.",
      gradient: "from-sky-500 to-blue-600"
    },
    {
      icon: <FileText className="w-6 h-6" />,
      title: "Comprovação Digital",
      description: "Assinatura digital e registro fotográfico de todas as movimentações.",
      gradient: "from-blue-500 to-sky-600"
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Setup em 5 Minutos",
      description: "Implantação rápida sem necessidade de treinamento extensivo.",
      gradient: "from-cyan-500 to-blue-600"
    },
  ];

  const stats = [
    { value: "80%", label: "Redução no tempo de atendimento" },
    { value: "500+", label: "Condomínios ativos" },
    { value: "99.9%", label: "Entregas rastreadas" },
    { value: "24/7", label: "Suporte disponível" }
  ];

  const steps = [
    {
      number: "01",
      title: "Porteiro registra a entrega",
      description: "Sistema gera QR Code único e envia notificação automática ao morador"
    },
    {
      number: "02",
      title: "Morador recebe o alerta",
      description: "WhatsApp, email ou SMS com informações completas da encomenda"
    },
    {
      number: "03",
      title: "Retirada segura com QR Code",
      description: "Confirmação digital e registro de data/hora para auditoria completa"
    }
  ];

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">

      {/* Background Pattern */}
      <div className="fixed inset-0 -z-10 opacity-[0.015]">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgb(3, 127, 210) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      {/* Navigation */}
      <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? "bg-white/80 backdrop-blur-xl border-b border-slate-200/50 shadow-sm" : "bg-transparent"}`}>
        <div className="max-w-7xl mx-auto px-6 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link href="/" className="flex items-center gap-2">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Image
                  src="/logo.webp"
                  alt="Chegou Entrega"
                  width={160}
                  height={40}
                  priority
                  className="h-10 w-auto"
                />
              </motion.div>
            </Link>

            <div className="hidden md:flex items-center space-x-8">
              {[
                { label: "Funcionalidades", href: "#funcionalidades" },
                { label: "Como Funciona", href: "#como-funciona" },
                { label: "Preços", href: "#precos" },
              ].map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * i, duration: 0.5 }}
                >
                  <Link
                    href={item.href}
                    className="text-slate-700 hover:text-blue-600 font-medium transition-colors relative group"
                  >
                    {item.label}
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 group-hover:w-full transition-all duration-300" />
                  </Link>
                </motion.div>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/resident/login"
                className="hidden md:block text-slate-700 hover:text-blue-600 font-medium transition-colors"
              >
                Entrar
              </Link>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <Link
                  href="/register"
                  className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/40 hover:-translate-y-0.5 transition-all duration-200"
                >
                  Começar Grátis
                </Link>
              </motion.div>

              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-2 text-slate-700 hover:text-blue-600 transition-colors"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 md:hidden"
                onClick={() => setIsMenuOpen(false)}
              />
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed top-0 right-0 h-full w-80 bg-white z-50 shadow-2xl md:hidden"
              >
                <div className="p-6 flex justify-between items-center border-b border-slate-100">
                  <Image src="/logo.webp" alt="Chegou Entrega" width={140} height={35} className="h-8 w-auto" />
                  <button onClick={() => setIsMenuOpen(false)} className="p-2 text-slate-400 hover:text-slate-600">
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <div className="p-6 space-y-6">
                  <Link onClick={() => setIsMenuOpen(false)} href="#funcionalidades" className="block text-lg font-semibold text-slate-900 hover:text-blue-600 transition-colors">Funcionalidades</Link>
                  <Link onClick={() => setIsMenuOpen(false)} href="#como-funciona" className="block text-lg font-semibold text-slate-900 hover:text-blue-600 transition-colors">Como Funciona</Link>
                  <Link onClick={() => setIsMenuOpen(false)} href="#precos" className="block text-lg font-semibold text-slate-900 hover:text-blue-600 transition-colors">Preços</Link>
                  <div className="pt-6 border-t border-slate-100 space-y-4">
                    <Link onClick={() => setIsMenuOpen(false)} href="/resident/login" className="block text-lg font-semibold text-slate-600">Entrar</Link>
                    <Link onClick={() => setIsMenuOpen(false)} href="/register" className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold text-center block shadow-xl">Começar Grátis</Link>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Gradient Orbs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto relative">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge className="mb-6 bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 px-4 py-1.5 text-sm font-semibold">
                <Zap className="w-3.5 h-3.5 mr-1.5" />
                Solução completa para gestão de entregas
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.6 }}
              className="text-5xl md:text-7xl font-bold mb-6 leading-tight tracking-tight"
            >
              <span className="bg-gradient-to-r from-blue-600 via-blue-700 to-blue-600 bg-clip-text text-transparent">
                Elimine 80% do Tempo
              </span>
              <br />
              <span className="text-slate-900">Gasto com Entregas</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="text-xl md:text-2xl text-slate-600 mb-8 leading-relaxed max-w-3xl mx-auto"
            >
              Sistema inteligente que transforma a portaria do seu condomínio em um hub logístico profissional.
              <span className="text-blue-600 font-semibold"> Zero papel, máxima segurança.</span>
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
            >
              <Link href="/register">
                <button className="group relative px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold text-lg shadow-xl shadow-blue-500/30 hover:shadow-2xl hover:shadow-blue-500/40 hover:-translate-y-1 transition-all duration-200 overflow-hidden">
                  <span className="relative z-10 flex items-center gap-2">
                    Começar Grátis - 7 Dias
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-blue-800 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              </Link>
              <button
                onClick={() => document.getElementById('como-funciona')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 border-2 border-slate-200 text-slate-700 hover:border-blue-600 hover:text-blue-600 rounded-xl font-semibold text-lg transition-all duration-200 hover:shadow-lg"
              >
                Ver Demonstração
              </button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto"
            >
              {stats.map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent mb-2">
                    {stat.value}
                  </div>
                  <div className="text-sm text-slate-600 font-medium">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="mt-20 relative max-w-5xl mx-auto"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-blue-600/20 to-transparent blur-3xl" />
            <div className="relative bg-white rounded-2xl shadow-2xl shadow-blue-500/10 border border-slate-200/50 p-2">
              <div className="bg-gradient-to-br from-slate-50 to-white rounded-xl p-8 border border-slate-100">
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                      <Package className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-slate-900">Nova Entrega Registrada</div>
                      <div className="text-sm text-slate-500">Apt 402 • Bloco B • Agora</div>
                    </div>
                    <Badge className="bg-green-50 text-green-700 border-green-200">Notificado</Badge>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-white rounded-lg border border-slate-200 shadow-sm opacity-60">
                    <div className="w-12 h-12 bg-gradient-to-br from-sky-500 to-blue-600 rounded-lg flex items-center justify-center">
                      <QrCode className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-slate-900">QR Code Gerado</div>
                      <div className="text-sm text-slate-500">Apt 115 • Bloco A • 5 min atrás</div>
                    </div>
                    <Badge className="bg-blue-50 text-blue-700 border-blue-200">Pendente</Badge>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-16 border-y border-slate-100 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-6">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center text-xs font-semibold text-slate-400 uppercase tracking-wider mb-8"
          >
            Condomínios que confiam no ChegouEntrega
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-wrap justify-center items-center gap-12"
          >
            {["Vila Roma", "Grand Parc", "Edifício Jardins", "Horizon Tower"].map((name, i) => (
              <div key={i} className="text-lg font-bold text-slate-300 hover:text-slate-600 transition-colors">
                {name}
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="funcionalidades" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 bg-blue-50 text-blue-700 border-blue-200">Recursos</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              Tudo que sua portaria precisa
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Sistema completo e intuitivo, projetado para facilitar a rotina de todos
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {features.map((feature, i) => (
              <motion.div
                key={i}
                variants={itemVariants}
                className="group p-8 bg-white rounded-2xl border border-slate-200 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300"
              >
                <div className={`w-14 h-14 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How it Works */}
      <section id="como-funciona" className="py-24 px-6 bg-gradient-to-br from-blue-600 to-blue-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }} />
        </div>

        <div className="max-w-7xl mx-auto relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 bg-white/10 text-white border-white/20">Como Funciona</Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Simples, rápido e seguro
            </h2>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Três passos para revolucionar a gestão de entregas do seu condomínio
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative"
              >
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
                  <div className="text-6xl font-bold text-white/20 mb-4">{step.number}</div>
                  <h3 className="text-2xl font-bold mb-3">{step.title}</h3>
                  <p className="text-blue-100">{step.description}</p>
                </div>
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                    <ChevronRight className="w-8 h-8 text-white/30" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-16 text-center"
          >
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-700 rounded-xl font-semibold text-lg shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-200"
            >
              Experimentar Agora
              <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Pricing */}
      <section id="precos" className="py-24 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 bg-blue-50 text-blue-700 border-blue-200">Planos</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              Preços transparentes que cabem no seu bolso
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Comece grátis e evolua conforme as necessidades do seu condomínio
            </p>
          </motion.div>

          <TiersSection />

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-700 transition-colors group"
            >
              Ver comparação completa de planos
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative bg-gradient-to-br from-blue-600 to-blue-700 rounded-3xl p-12 md:p-16 text-center text-white overflow-hidden"
          >
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />

            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                Pronto para revolucionar <br className="hidden md:block" />
                sua portaria?
              </h2>
              <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                Junte-se a centenas de condomínios que já eliminaram o caos das entregas
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/register"
                  className="px-8 py-4 bg-white text-blue-700 rounded-xl font-semibold text-lg shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-200"
                >
                  Começar Grátis Agora
                </Link>
                <Link
                  href="#como-funciona"
                  className="px-8 py-4 border-2 border-white/30 text-white hover:bg-white/10 rounded-xl font-semibold text-lg transition-all duration-200"
                >
                  Ver Como Funciona
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-2">
              <Image
                src="/logo.webp"
                alt="Chegou Entrega"
                width={140}
                height={35}
                className="h-10 w-auto mb-6 brightness-0 invert opacity-90"
              />
              <p className="text-slate-400 leading-relaxed max-w-sm">
                Transformando portarias em hubs logísticos inteligentes e seguros para o futuro dos condomínios.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Produto</h4>
              <ul className="space-y-3 text-slate-400">
                <li><Link href="#funcionalidades" className="hover:text-white transition-colors">Funcionalidades</Link></li>
                <li><Link href="#precos" className="hover:text-white transition-colors">Preços</Link></li>
                <li><Link href="#como-funciona" className="hover:text-white transition-colors">Como Funciona</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Suporte</h4>
              <ul className="space-y-3 text-slate-400">
                <li><Link href="#" className="hover:text-white transition-colors">Central de Ajuda</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Contato</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Privacidade</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 text-center text-slate-400 text-sm">
            © {new Date().getFullYear()} ChegouEntrega. Todos os direitos reservados.
          </div>
        </div>
      </footer>

      <ChatWidget />
    </div>
  );
}
