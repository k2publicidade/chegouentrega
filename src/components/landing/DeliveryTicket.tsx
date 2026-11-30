import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { QR_PATH, QR_SIZE } from "./qr";

/**
 * O comprovante do hero: a vida de uma encomenda em três linhas.
 *
 * Coreografia (uma vez por visita, CSS puro — roda no compositor enquanto a
 * página carrega):
 *   120ms   o cartão sobe e aparece junto com o texto do hero
 *   1000ms  "Morador avisado" acende
 *   1700ms  "Retirada confirmada" acende
 *   2250ms  o carimbo ENTREGUE assenta — o único momento de "delight"
 *
 * A primeira etapa já chega acesa: é o estado de onde a história parte.
 * Com "reduzir movimento", tudo aparece junto, sem deslocamento nem atraso.
 */
const steps = [
  { label: "Chegou na portaria", detail: "Registrada pelo porteiro", time: "14:02", delay: null },
  { label: "Morador avisado", detail: "E-mail enviado ao Apto 402", time: "14:02", delay: 1000 },
  { label: "Retirada confirmada", detail: "QR Code lido pelo morador", time: "18:47", delay: 1700 },
] as const;

const delayStyle = (ms: number | null): CSSProperties | undefined =>
  ms === null ? undefined : ({ "--d": `${ms}ms` } as CSSProperties);

export function DeliveryTicket({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="Exemplo de comprovante: encomenda do apartamento 402 registrada às 14h02, morador avisado por e-mail e retirada confirmada por QR Code às 18h47."
      className={cn("ce-enter w-full max-w-[26rem]", className)}
      style={{ "--d": "120ms", "--rise": "20px" } as CSSProperties}
    >
      {/* A leve inclinação fica num invólucro próprio para não brigar com a animação de entrada */}
      <div
        aria-hidden
        className="relative rounded-2xl border border-line bg-paper-raised shadow-ticket lg:-rotate-1"
      >
        <div className="flex items-baseline justify-between px-6 pt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
          <span>Comprovante de entrega</span>
          <span className="tabular text-slate-500">Nº 2048</span>
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 px-6 py-5">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">Destino</dt>
            <dd className="mt-1 text-[15px] font-medium text-ink">Apto 402 · Bloco B</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">Volume</dt>
            <dd className="mt-1 text-[15px] font-medium text-ink">Caixa média</dd>
          </div>
        </dl>

        <div className="mx-6 border-t border-dashed border-slate-200" />

        <ol className="px-6 py-5">
          {steps.map((step, index) => {
            const animated = step.delay !== null;
            const last = index === steps.length - 1;

            return (
              <li key={step.label} className="flex gap-3">
                {/* Marcador + trilho que liga à próxima etapa */}
                <div className="flex flex-col items-center">
                  <span className="relative flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-paper">
                    <span
                      className={cn(
                        "absolute inset-[-1px] flex items-center justify-center rounded-full bg-primary text-white",
                        animated && "ce-step-mark"
                      )}
                      style={delayStyle(step.delay)}
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                  </span>
                  {!last && <span className="my-1 w-px flex-1 bg-slate-200" />}
                </div>

                <div
                  className={cn("flex flex-1 items-start justify-between gap-4", !last && "pb-5", animated && "ce-step")}
                  style={delayStyle(step.delay)}
                >
                  <div>
                    <p className="text-sm font-medium leading-5 text-ink">{step.label}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{step.detail}</p>
                  </div>
                  <span className="tabular font-mono text-xs leading-5 text-slate-500">{step.time}</span>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mx-6 border-t border-dashed border-slate-200" />

        <div className="flex items-center gap-4 px-6 py-5">
          <svg
            viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`}
            className="h-[4.5rem] w-[4.5rem] shrink-0 text-ink"
            shapeRendering="crispEdges"
          >
            <path d={QR_PATH} fill="currentColor" />
          </svg>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">Código único</p>
            <p className="tabular mt-1 font-mono text-[13px] text-ink">CE-7Q2M-9XK4</p>
          </div>

          <span
            className="ce-stamp absolute bottom-6 right-5 -rotate-[9deg] rounded-md border-2 border-primary px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-primary"
            style={delayStyle(2250)}
          >
            Entregue
          </span>
        </div>
      </div>
    </div>
  );
}
