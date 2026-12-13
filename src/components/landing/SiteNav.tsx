"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { EASE_OUT } from "@/components/shared/MotionProvider";
import { container, ctaGhost, ctaPrimary } from "./styles";

const links = [
  { name: "Como funciona", href: "#como-funciona" },
  { name: "Recursos", href: "#funcionalidades" },
  { name: "Planos", href: "#precos" },
];

export function SiteNav() {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Um sentinela de 1px no topo da página diz se já rolamos — sem listener de scroll.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <div ref={sentinelRef} aria-hidden className="pointer-events-none absolute left-0 top-0 h-4 w-px" />

      <header
        className={cn(
          // Só cor, borda e blur mudam ao rolar; a altura é fixa (nada de animar padding).
          "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-200 ease-out",
          scrolled || open
            ? "border-line bg-paper/85 backdrop-blur-md"
            : "border-transparent bg-transparent"
        )}
      >
        <nav aria-label="Principal" className={cn(container, "flex h-16 items-center justify-between")}>
          <Link href="/" aria-label="Chegou Entrega — início" className="-ml-1 rounded-md p-1">
            <Image
              src="/logo.webp"
              alt="Chegou Entrega"
              width={160}
              height={40}
              priority
              className="h-11 w-auto"
            />
          </Link>

          <ul className="hidden items-center gap-8 lg:flex">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="ce-link text-sm text-slate-600 transition-colors duration-150 hover:text-ink"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>

          <div className="hidden items-center gap-6 lg:flex">
            <Link
              href="/resident/login"
              className="ce-link text-sm text-slate-600 transition-colors duration-150 hover:text-ink"
            >
              Morador
            </Link>
            <Link href="/admin/login" className="ce-link text-sm font-medium text-ink">Portaria</Link>
            <Link href="/register" className={cn(ctaPrimary, "h-10 px-4 text-sm")}>
              Começar grátis
            </Link>
          </div>

          <button
            type="button"
            className="-mr-2 flex h-10 w-10 items-center justify-center rounded-md text-ink transition-transform duration-150 ease-out active:scale-[0.97] lg:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </nav>

        {/* O painel desce de trás da barra e volta pelo mesmo caminho; sai mais rápido do que entra. */}
        <AnimatePresence>
          {open && (
            <motion.div
              id="menu-mobile"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT } }}
              exit={{ opacity: 0, y: -8, transition: { duration: 0.15, ease: EASE_OUT } }}
              className="border-t border-line bg-paper lg:hidden"
            >
              <div className={cn(container, "flex flex-col gap-1 pb-6 pt-3")}>
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="border-b border-line py-3.5 font-display text-2xl font-medium tracking-[-0.02em] text-ink"
                  >
                    {link.name}
                  </Link>
                ))}
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Link href="/resident/login" onClick={() => setOpen(false)} className={ctaGhost}>
                    Morador
                  </Link>
                  <Link href="/admin/login" onClick={() => setOpen(false)} className={ctaGhost}>Portaria</Link>
                  <Link href="/register" onClick={() => setOpen(false)} className={cn(ctaPrimary, "col-span-2")}>
                    Começar grátis
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
