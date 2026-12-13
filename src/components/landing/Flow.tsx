import { Check, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { QR_PATH, QR_SIZE } from "./qr";
import { Reveal } from "./Reveal";
import { container, eyebrow, sectionTitle } from "./styles";

/** 01 — a câmera da portaria enquadrando a etiqueta. */
function ScanVisual() {
  const corner = "absolute h-4 w-4 border-primary";
  return (
    <div className="relative flex h-full items-center justify-center">
      <div className="relative w-44 rounded-md bg-white/[0.06] p-4">
        <span className={cn(corner, "-left-2 -top-2 border-l-2 border-t-2")} />
        <span className={cn(corner, "-right-2 -top-2 border-r-2 border-t-2")} />
        <span className={cn(corner, "-bottom-2 -left-2 border-b-2 border-l-2")} />
        <span className={cn(corner, "-bottom-2 -right-2 border-b-2 border-r-2")} />
        <div className="h-1.5 w-20 rounded-full bg-white/20" />
        <div className="mt-2 h-1.5 w-28 rounded-full bg-white/10" />
        <p className="mt-4 font-mono text-[13px] tracking-[0.08em] text-white">APTO 402 · BL B</p>
        <div className="mt-3 flex h-6 items-end gap-[3px]">
          {[3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3, 1, 2, 1, 3, 1, 2].map((width, index) => (
            <span key={index} className="h-full bg-white/50" style={{ width }} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** 02 — o e-mail que chega ao morador. */
function NoticeVisual() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="flex w-full max-w-60 items-start gap-3 rounded-xl border border-white/10 bg-white/[0.06] p-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
          <Mail className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-white">Sua encomenda chegou</p>
          <p className="mt-0.5 text-xs text-ink-muted">Retire na portaria com seu QR Code.</p>
          <p className="tabular mt-2 font-mono text-[11px] text-ink-muted">agora · 14:02</p>
        </div>
      </div>
    </div>
  );
}

/** 03 — o QR lido e a baixa confirmada. */
function PickupVisual() {
  return (
    <div className="flex h-full items-center justify-center gap-5">
      <div className="rounded-lg bg-white p-2.5">
        <svg viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`} className="h-16 w-16 text-ink" shapeRendering="crispEdges">
          <path d={QR_PATH} fill="currentColor" />
        </svg>
      </div>
      <div>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-white">
          <Check className="h-4 w-4" strokeWidth={3} />
        </span>
        <p className="mt-2 text-sm font-medium text-white">Retirada confirmada</p>
        <p className="tabular font-mono text-[11px] text-ink-muted">18:47 · Apto 402</p>
      </div>
    </div>
  );
}

const steps = [
  {
    number: "01",
    title: "Chegou",
    text: "O porteiro fotografa a etiqueta ou informa o apartamento. A encomenda fica registrada em segundos.",
    visual: <ScanVisual />,
  },
  {
    number: "02",
    title: "Avisou",
    text: "O morador recebe um e-mail na mesma hora. Ninguém precisa interfonar nem deixar bilhete.",
    visual: <NoticeVisual />,
  },
  {
    number: "03",
    title: "Entregou",
    text: "Na retirada, o morador lê o QR Code da encomenda com o celular. A baixa é automática e fica no histórico.",
    visual: <PickupVisual />,
  },
];

// Intervalos que encolhem: a primeira coluna puxa, as outras chegam logo atrás.
const delays = [0, 70, 120];

export function Flow() {
  return (
    <section id="como-funciona" className="scroll-mt-16 bg-ink py-24 text-white sm:py-32">
      <div className={container}>
        <Reveal className="max-w-2xl">
          <p className={cn(eyebrow, "text-ink-muted")}>Como funciona</p>
          <h2 className={cn(sectionTitle, "mt-5 text-white")}>Três passos. Nenhum caderno.</h2>
          <p className="mt-6 text-lg leading-relaxed text-ink-muted">
            O caminho da encomenda, da chegada à retirada, sem treinamento longo e sem instalar nada.
          </p>
        </Reveal>

        <ol className="mt-16 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.number} className="bg-ink">
              <Reveal delay={delays[index]} rise={10} className="flex h-full flex-col p-5 lg:p-8">
                <div aria-hidden className="h-40">
                  {step.visual}
                </div>
                <p className="tabular mt-8 font-mono text-xs tracking-[0.18em] text-primary">{step.number}</p>
                <h3 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em]">{step.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{step.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
