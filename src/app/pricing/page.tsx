'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import {
  Hero,
  FoundersBanner,
  TiersSection,
  HowItWorks,
  FAQ,
  CTAFooter,
} from '@/components/pricing';
import { ChatWidget } from '@/components/chat';

export default function PricingPage() {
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
                { label: "Funcionalidades", href: "/#features" },
                { label: "Preços", href: "/pricing" },
                { label: "Soluções", href: "/#solutions" },
                { label: "Depoimentos", href: "/#depoimentos" },
              ].map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * i }}
                >
                  <Link
                    href={item.href}
                    className={`font-semibold transition-colors ${
                      item.href === '/pricing'
                        ? 'text-blue-600'
                        : 'text-slate-600 hover:text-blue-600'
                    }`}
                  >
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
                  <Link onClick={() => setIsMenuOpen(false)} href="/#features" className="block text-lg font-bold text-slate-900 hover:text-blue-600 transition-colors">Funcionalidades</Link>
                  <Link onClick={() => setIsMenuOpen(false)} href="/pricing" className="block text-lg font-bold text-blue-600 transition-colors">Preços</Link>
                  <Link onClick={() => setIsMenuOpen(false)} href="/#solutions" className="block text-lg font-bold text-slate-900 hover:text-blue-600 transition-colors">Soluções</Link>
                  <Link onClick={() => setIsMenuOpen(false)} href="/#depoimentos" className="block text-lg font-bold text-slate-900 hover:text-blue-600 transition-colors">Depoimentos</Link>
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

      {/* Main Content */}
      <main className="pt-16 md:pt-20">
        <Hero />
        <FoundersBanner />
        <TiersSection />
        <HowItWorks />
        <FAQ />
        <CTAFooter />
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 md:gap-12">
            {/* Brand */}
            <div className="md:col-span-2">
              <Link href="/" className="inline-block mb-4">
                <Image
                  src="/logo.webp"
                  alt="Chegou Entrega"
                  width={140}
                  height={35}
                  className="h-10 w-auto grayscale opacity-50 contrast-125"
                />
              </Link>
              <p className="text-slate-400 text-sm max-w-md">
                Sistema de gestão de entregas para condomínios. Economize tempo,
                elimine extravios e ofereça melhor experiência para os moradores.
              </p>
            </div>

            {/* Links */}
            <div>
              <h4 className="font-bold mb-4">Produto</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <Link href="/#features" className="hover:text-white transition-colors">
                    Funcionalidades
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-white transition-colors">
                    Preços
                  </Link>
                </li>
                <li>
                  <Link href="/#solutions" className="hover:text-white transition-colors">
                    Para Síndicos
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
            <p>© {new Date().getFullYear()} Chegou Entrega. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>

      {/* Chat Widget */}
      <ChatWidget />
    </div>
  );
}
