"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Atraso em ms. Dentro de um grupo, use intervalos que encolhem (0, 70, 120…) — onda, não metrônomo. */
  delay?: number;
  /** Distância da subida em px. O elemento principal viaja mais; o de apoio, menos. */
  rise?: number;
}

/**
 * Revela o conteúdo quando ele entra na tela — uma única vez.
 *
 * Só para páginas de marketing: em telas que o usuário abre todo dia isso
 * vira atraso. O movimento é uma transição CSS de opacity + transform
 * (definida em `.ce-reveal`, globals.css); este componente só liga o atributo.
 */
export function Reveal({ children, className, delay = 0, rise }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const style = {
    "--d": `${delay}ms`,
    ...(rise !== undefined ? { "--rise": `${rise}px` } : null),
  } as CSSProperties;

  return (
    <div ref={ref} data-visible={visible} className={cn("ce-reveal", className)} style={style}>
      {children}
    </div>
  );
}
