"use client";

import { MotionConfig } from "framer-motion";

/**
 * Padrões de movimento para tudo que usa framer-motion.
 *
 * - `reducedMotion="user"`: com "reduzir movimento" ativo no sistema, as
 *   animações de transform e layout são desligadas e as de opacidade/cor
 *   continuam — menos e mais suave, não zero.
 * - A transição padrão passa a ser a curva forte de saída da interface
 *   (mesmo valor de `--ease-out`), em vez da mola padrão do framer.
 */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

/** Mola para gavetas, sheets e indicadores: assenta sem quicar de forma visível. */
export const SPRING_PANEL = { type: "spring", duration: 0.45, bounce: 0 } as const;
export const SPRING_INDICATOR = { type: "spring", duration: 0.4, bounce: 0.15 } as const;

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.25, ease: EASE_OUT }}>
      {children}
    </MotionConfig>
  );
}
