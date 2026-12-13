"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ScanLine, Mail, CheckCheck } from "lucide-react";
import { Parcel } from "./Parcel";

const stages = [
  { label: "Registro", title: "Encomenda recebida", note: "Portaria · Bloco B", time: "14:02", Icon: ScanLine },
  { label: "Aviso", title: "Morador avisado", note: "E-mail enviado · Apto 402", time: "14:03", Icon: Mail },
  { label: "Retirada", title: "Retirada confirmada", note: "QR Code validado · Apto 402", time: "18:47", Icon: CheckCheck },
];

export function DeliveryTicket() {
  const [step, setStep] = useState(0);
  const [manual, setManual] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (manual || reduced || step === 2) return;
    const timer = window.setTimeout(() => setStep(step + 1), 2200);
    return () => window.clearTimeout(timer);
  }, [step, manual, reduced]);
  const { title, note, time, Icon } = stages[step];
  return (
    <div className="ce-enter relative isolate mx-auto w-full max-w-[470px]" role="group" aria-label="Demonstração de uma entrega">
      <div className="ce-blueprint absolute inset-0 -z-10" aria-hidden />
      <div className="flex justify-between font-mono text-[11px] font-medium tracking-widest text-blue-800">
        <span>DEMONSTRAÇÃO</span><span>APTO 402 / B</span>
      </div>
      <div className="relative mx-auto w-[95%]">
        <Parcel stage={step} />
        <div key={step} className="ce-sweep absolute inset-x-[6%] top-1/4 h-[2px]" aria-hidden />
      </div>
      <div className="relative mx-auto -mt-5 max-w-[390px] rounded-[18px] border border-white bg-white/95 p-2 shadow-[0_20px_55px_-22px_#2c589c55,0_2px_6px_#00224e0e]">
        <motion.div key={step} initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .26 }} className="flex items-center gap-3 px-2 py-3 sm:px-3" aria-live={manual ? 'polite' : 'off'}>
          <span className={'grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white ' + (step === 2 ? 'bg-emerald-700' : 'bg-blue-600')}><Icon size={21}/></span>
          <div><p className="text-sm font-semibold leading-5 text-ink sm:text-base">{title}</p><p className="text-xs text-slate-600">{note}</p></div>
          <span className="ml-auto font-mono text-[11px] text-slate-500">{time}</span>
        </motion.div>
        <div className="grid grid-cols-3 rounded-xl bg-slate-100 p-1">
          {stages.map(({label}, index) =>
            <button key={label} type="button" aria-pressed={step === index} onClick={() => { setManual(true); setStep(index); }}
              className="relative isolate min-h-10 rounded-lg text-xs font-medium text-slate-600 hover:text-blue-800 aria-pressed:text-blue-800">
              {step === index && <motion.span layoutId="parcel-step" className="absolute inset-0 -z-10 rounded-lg bg-white shadow-sm" transition={{type:'spring',stiffness:440,damping:36}}/>}
              {label}
            </button>)}
        </div>
      </div>
    </div>
  );
}
