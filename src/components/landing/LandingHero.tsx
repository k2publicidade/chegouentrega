import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { DeliveryTicket } from "./DeliveryTicket";
import { container, ctaArrow, ctaGhost, ctaPrimary, eyebrow } from "./styles";

/**
 * Entrada do hero — uma onda, não uma fila:
 *
 *   elemento      papel       início   movimento
 *   título        principal   0ms      fade + sobe 16px
 *   rótulo        enfeite     0ms      só fade
 *   parágrafo     apoio       80ms     fade + sobe 10px
 *   botões        apoio       140ms    fade + sobe 8px
 *   observação    enfeite     200ms    só fade
 *   comprovante   apoio       120ms    fade + sobe 20px (ver DeliveryTicket)
 *
 * Os intervalos encolhem (80, 60, 60) e quem importa mais viaja mais.
 * Nada disso bloqueia clique: os botões já respondem enquanto aparecem.
 */
const enter = (delay: number, rise?: number) =>
  ({ "--d": `${delay}ms`, ...(rise !== undefined ? { "--rise": `${rise}px` } : null) }) as CSSProperties;

export function Hero() {
  return (
    <section className="ce-hero relative overflow-hidden pb-16 pt-24 sm:pt-32 lg:pb-24 lg:pt-36">
      <div className={cn(container, "relative grid items-center gap-12 lg:grid-cols-2 lg:gap-14")}>
        <div className="min-w-0">
          <p className={cn(eyebrow, "ce-enter-fade text-slate-500")}>Encomendas em condomínios</p>

          <h1
            className="ce-enter mt-6 font-display text-[clamp(3.6rem,8.2vw,6.8rem)] font-semibold leading-[0.92] tracking-[-0.04em] text-ink"
            style={enter(0, 16)}
          >
            Chegou.
            <br />
            Avisou.
            <br />
            <span className="text-blue-700">Entregou.</span>
          </h1>

          <p
            className="ce-enter mt-6 max-w-md text-pretty text-base leading-relaxed text-slate-600 sm:text-lg"
            style={enter(80, 10)}
          >
            A portaria registra a encomenda. O morador recebe um aviso por e-mail e confirma a retirada com um QR Code.
          </p>

          <div className="ce-enter mt-7 flex flex-wrap gap-3 sm:flex-row sm:items-center" style={enter(140, 8)}>
            <Link href="/register" className={ctaPrimary}>
              Começar grátis
              <ArrowRight className={ctaArrow} aria-hidden />
            </Link>
            <Link href="#como-funciona" className={ctaGhost}>
              Como funciona
            </Link>
          </div>

          <p className="ce-enter-fade mt-4 text-sm text-slate-500" style={enter(200)}>
            7 dias grátis · Sem cartão de crédito
          </p>
        </div>

        <div className="min-w-0">
          <DeliveryTicket />
        </div>
      </div>
    </section>
  );
}
