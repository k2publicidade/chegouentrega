import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { QR_PATH, QR_SIZE } from "./qr";
import { Reveal } from "./Reveal";
import { container, eyebrow, sectionTitle } from "./styles";

/*
 * Os cartões não são clicáveis, então não reagem ao hover: movimento em algo
 * que não responde a clique só promete uma interação que não existe.
 * Cada um mostra um fragmento real da interface em vez de um ícone genérico.
 */

function QrFragment() {
  return (
    <div className="flex items-center gap-5">
      <svg viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`} className="h-24 w-24 shrink-0 text-ink" shapeRendering="crispEdges">
        <path d={QR_PATH} fill="currentColor" />
      </svg>
      <p className="break-all font-mono text-xs leading-relaxed text-slate-400">
        k3Vq9ZtR<span className="text-ink">8mXw2LpB</span>
        <br />
        7nYc4HdF<span className="text-ink">6sJa1GeU</span>
      </p>
    </div>
  );
}

function CodeFragment() {
  return (
    <div className="grid w-full max-w-[17.5rem] grid-cols-6 gap-1.5 sm:gap-2">
      {["4", "0", "2", "7", "1", "9"].map((digit, index) => (
        <span
          key={index}
          className="tabular flex h-12 min-w-0 items-center justify-center rounded-lg border border-line bg-paper font-mono text-lg text-ink"
        >
          {digit}
        </span>
      ))}
    </div>
  );
}

function PanelFragment() {
  const bars = [38, 62, 45, 80, 56, 92, 70];
  return (
    <div>
      <div className="flex items-baseline gap-2">
        <span className="tabular font-display text-4xl font-semibold tracking-[-0.03em] text-ink">12</span>
        <span className="text-sm text-slate-500">aguardando retirada</span>
      </div>
      <div className="mt-4 flex h-16 items-end gap-1.5">
        {bars.map((height, index) => (
          <span
            key={index}
            className={cn("flex-1 rounded-sm", index === bars.length - 2 ? "bg-primary" : "bg-slate-200")}
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
    </div>
  );
}

function HistoryFragment() {
  const rows = [
    ["14:02", "Registrada", "Portaria"],
    ["14:02", "Morador avisado", "Sistema"],
    ["18:47", "Retirada confirmada", "Apto 402"],
  ];
  return (
    <ul className="divide-y divide-line font-mono text-xs">
      {rows.map(([time, event, actor]) => (
        <li key={event} className="flex items-center gap-2 sm:gap-4 py-2.5">
          <span className="tabular text-slate-400">{time}</span>
          <span className="flex-1 text-ink">{event}</span>
          <span className="text-slate-400">{actor}</span>
        </li>
      ))}
    </ul>
  );
}

interface Feature {
  title: string;
  text: string;
  fragment: ReactNode;
  span: string;
}

const features: Feature[] = [
  {
    title: "Um QR Code por encomenda",
    text: "Cada pacote recebe um código único de 32 caracteres. Só o apartamento de destino consegue confirmar a retirada.",
    fragment: <QrFragment />,
    span: "md:col-span-7",
  },
  {
    title: "Portal do morador",
    text: "Acesso por um código de 6 dígitos, sem senha para decorar. Pendências e histórico no celular.",
    fragment: <CodeFragment />,
    span: "md:col-span-5",
  },
  {
    title: "Painel do síndico",
    text: "O que chegou, o que está parado e o que já saiu, atualizado enquanto a portaria trabalha.",
    fragment: <PanelFragment />,
    span: "md:col-span-5",
  },
  {
    title: "Histórico que não se perde",
    text: "Cada mudança de status fica registrada com data e hora. Quando alguém pergunta, a resposta está lá.",
    fragment: <HistoryFragment />,
    span: "md:col-span-7",
  },
];

const delays = [0, 70, 0, 70];

export function Features() {
  return (
    <section id="funcionalidades" className="scroll-mt-16 bg-paper py-24 sm:py-32">
      <div className={container}>
        <Reveal className="max-w-2xl">
          <p className={cn(eyebrow, "text-slate-500")}>Recursos</p>
          <h2 className={cn(sectionTitle, "mt-5 text-ink")}>Feito para a rotina da portaria.</h2>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-12">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={delays[index]} rise={10} className={feature.span}>
              <article className="flex h-full flex-col rounded-2xl border border-line bg-paper-raised p-5 sm:p-8">
                <div aria-hidden className="flex min-h-[7rem] items-center [&>*]:min-w-0">
                  {feature.fragment}
                </div>
                <h3 className="mt-8 font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
                  {feature.title}
                </h3>
                <p className="mt-2 max-w-md text-[15px] leading-relaxed text-slate-600">{feature.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
