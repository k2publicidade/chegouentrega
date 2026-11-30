import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";
import { container, ctaArrow, ctaInverse, eyebrow } from "./styles";

export function ClosingCta() {
  return (
    <section className="bg-ink py-24 text-white sm:py-32">
      <Reveal className={container}>
        <p className={cn(eyebrow, "text-ink-muted")}>Comece hoje</p>
        <h2 className="mt-5 max-w-4xl font-display text-[clamp(2.75rem,8vw,6rem)] font-semibold leading-[0.95] tracking-[-0.04em] text-balance">
          Aposente o caderno da portaria.
        </h2>
        <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center">
          <Link href="/register" className={ctaInverse}>
            Criar conta grátis
            <ArrowRight className={ctaArrow} aria-hidden />
          </Link>
          <p className="text-sm text-ink-muted">7 dias grátis · Sem cartão de crédito</p>
        </div>
      </Reveal>
    </section>
  );
}

const columns = [
  {
    title: "Produto",
    links: [
      { name: "Como funciona", href: "#como-funciona" },
      { name: "Recursos", href: "#funcionalidades" },
      { name: "Planos", href: "#precos" },
    ],
  },
  {
    title: "Acesso",
    links: [
      { name: "Portal do morador", href: "/resident/login" },
      { name: "Painel do síndico", href: "/admin/login" },
      { name: "Criar conta", href: "/register" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-paper py-16">
      <div className={cn(container, "grid gap-12 md:grid-cols-12")}>
        <div className="md:col-span-6">
          <Image src="/logo.webp" alt="Chegou Entrega" width={160} height={40} className="h-8 w-auto" />
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-slate-600">
            Gestão de encomendas para condomínios: registro na portaria, aviso ao morador e retirada confirmada
            por QR Code.
          </p>
        </div>

        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="md:col-span-3">
            <p className={cn(eyebrow, "text-slate-400")}>{column.title}</p>
            <ul className="mt-5 space-y-3">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="ce-link text-[15px] text-slate-600 transition-colors duration-150 hover:text-ink"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className={cn(container, "mt-16")}>
        <p className="tabular border-t border-line pt-6 font-mono text-xs text-slate-400">
          © {new Date().getFullYear()} Chegou Entrega. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  );
}
