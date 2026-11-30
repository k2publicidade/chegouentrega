/**
 * Classes compartilhadas pelas seções de marketing.
 * Mantidas num único lugar para a página inteira ter uma só voz.
 */

/** Largura e respiro lateral padrão das seções. */
export const container = "mx-auto w-full max-w-6xl px-6";

/** Rótulo monoespaçado acima dos títulos — a "linha de formulário" do comprovante. */
export const eyebrow = "font-mono text-xs uppercase tracking-[0.18em]";

/** Título de seção. */
export const sectionTitle =
  "font-display text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-balance";

const ctaBase =
  "group inline-flex h-12 items-center justify-center gap-2 rounded-[10px] px-6 text-[15px] font-medium " +
  "transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.97] " +
  "motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

/** Ação principal sobre papel: tinta sólida. */
export const ctaPrimary = `${ctaBase} bg-ink text-white hover:bg-ink-soft focus-visible:ring-ink focus-visible:ring-offset-paper`;

/** Ação principal sobre tinta: papel sólido. */
export const ctaInverse = `${ctaBase} bg-white text-ink hover:bg-slate-100 focus-visible:ring-white focus-visible:ring-offset-ink`;

/** Ação secundária: só borda. */
export const ctaGhost = `${ctaBase} border border-line bg-transparent text-ink hover:border-slate-300 hover:bg-white focus-visible:ring-ink focus-visible:ring-offset-paper`;

/** Seta que acompanha um CTA: avança 2px no hover. */
export const ctaArrow = "h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5";
