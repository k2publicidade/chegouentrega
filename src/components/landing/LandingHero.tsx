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
    <section className="relative overflow-hidden bg-paper pb-20 pt-32 sm:pt-40 lg:pb-28">
      {/* O caderno de portaria que o produto aposenta: pautas ao fundo, sumindo para baixo */}
      <div
        aria-hidden
        className="ce-ruled pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black_30%,transparent_90%)]"
      />

      <div className={cn(container, "relative grid items-center gap-16 lg:grid-cols-12 lg:gap-10")}>
        <div className="lg:col-span-7">
          <p className={cn(eyebrow, "ce-enter-fade text-slate-500")}>Gestão de encomendas para condomínios</p>

          <h1
            className="ce-enter mt-6 font-display text-[clamp(3.25rem,10vw,6.5rem)] font-semibold leading-[0.92] tracking-[-0.04em] text-ink"
            style={enter(0, 16)}
          >
            Chegou.
            <br />
            Avisou.
            <br />
            <span className="text-primary">Entregou.</span>
          </h1>

          <p
            className="ce-enter mt-8 max-w-xl text-pretty text-lg leading-relaxed text-slate-600 sm:text-xl"
            style={enter(80, 10)}
          >
            A portaria registra a encomenda em segundos, o morador é avisado na hora e confirma a retirada
            com um QR Code único. Sem caderno, sem pacote perdido.
          </p>

          <div className="ce-enter mt-10 flex flex-col gap-3 sm:flex-row sm:items-center" style={enter(140, 8)}>
            <Link href="/register" className={ctaPrimary}>
              Começar grátis
              <ArrowRight className={ctaArrow} aria-hidden />
            </Link>
            <Link href="#como-funciona" className={ctaGhost}>
              Ver como funciona
            </Link>
          </div>

          <p className="ce-enter-fade mt-6 text-sm text-slate-500" style={enter(200)}>
            7 dias grátis · Sem cartão de crédito · Cancele quando quiser
          </p>
        </div>

        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <DeliveryTicket />
        </div>
      </div>
    </section>
  );
}
