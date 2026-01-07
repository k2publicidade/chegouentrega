/**
 * Configuração de Planos de Assinatura e Limites
 *
 * Define limites de recursos, períodos de trial/graça e regras de billing
 */

// ============================================
// CONSTANTES DE BILLING
// ============================================

export const BILLING_CONFIG = {
  TRIAL_DAYS: 7,
  GRACE_PERIOD_DAYS: 7,
  SOFT_LIMIT_BUFFER_PERCENT: 10, // Permite 10% acima do limite antes do bloqueio hard
} as const;

// ============================================
// TIPOS DE PLANOS
// ============================================

export type PlanType = 'BASIC' | 'PRO' | 'ENTERPRISE';

export const PLAN_TYPES: Record<PlanType, string> = {
  BASIC: 'Basic',
  PRO: 'Pro',
  ENTERPRISE: 'Enterprise',
} as const;

// ============================================
// LIMITES POR PLANO
// ============================================

export interface PlanLimits {
  apartments: number | null; // null = ilimitado
  administrators: number | null;
  name: string;
  description: string;
}

export const PLAN_LIMITS: Record<PlanType, PlanLimits> = {
  BASIC: {
    apartments: 50,
    administrators: 2,
    name: 'Basic',
    description: 'Ideal para condomínios pequenos',
  },
  PRO: {
    apartments: 200,
    administrators: 5,
    name: 'Pro',
    description: 'Para condomínios médios e grandes',
  },
  ENTERPRISE: {
    apartments: null, // ilimitado
    administrators: null, // ilimitado
    name: 'Enterprise',
    description: 'Solução completa sem limites',
  },
} as const;

// ============================================
// RECURSOS LIMITADOS
// ============================================

export type LimitedResource = 'apartments' | 'administrators';

export const RESOURCE_LABELS: Record<LimitedResource, string> = {
  apartments: 'Apartamentos',
  administrators: 'Administradores',
} as const;

// ============================================
// TIPOS DE LIMITE
// ============================================

export enum LimitStatus {
  OK = 'OK',
  SOFT_LIMIT = 'SOFT_LIMIT', // Aviso: próximo do limite
  HARD_LIMIT = 'HARD_LIMIT', // Bloqueado: limite atingido
}

export interface LimitCheckResult {
  allowed: boolean;
  status: LimitStatus;
  current: number;
  limit: number | null;
  remaining: number | null;
  message?: string;
}

// ============================================
// FUNÇÕES AUXILIARES
// ============================================

/**
 * Calcula soft limit (limite + buffer)
 */
export function getSoftLimit(hardLimit: number): number {
  return Math.floor(hardLimit * (1 + BILLING_CONFIG.SOFT_LIMIT_BUFFER_PERCENT / 100));
}

/**
 * Verifica se um valor está dentro do limite
 */
export function checkLimit(
  current: number,
  limit: number | null,
  useSoftLimit: boolean = true
): LimitCheckResult {
  // Ilimitado
  if (limit === null) {
    return {
      allowed: true,
      status: LimitStatus.OK,
      current,
      limit: null,
      remaining: null,
    };
  }

  const softLimit = useSoftLimit ? getSoftLimit(limit) : limit;

  // Hard limit atingido
  if (current >= softLimit) {
    return {
      allowed: false,
      status: LimitStatus.HARD_LIMIT,
      current,
      limit,
      remaining: 0,
      message: `Limite de ${limit} atingido. Faça upgrade para continuar.`,
    };
  }

  // Soft limit - aviso
  if (current >= limit) {
    return {
      allowed: true,
      status: LimitStatus.SOFT_LIMIT,
      current,
      limit,
      remaining: softLimit - current,
      message: `Você atingiu o limite do seu plano (${limit}). Considere fazer upgrade.`,
    };
  }

  // OK - dentro do limite
  return {
    allowed: true,
    status: LimitStatus.OK,
    current,
    limit,
    remaining: limit - current,
  };
}

/**
 * Obtém os limites de um plano específico
 */
export function getPlanLimits(planType: PlanType): PlanLimits {
  return PLAN_LIMITS[planType];
}

/**
 * Verifica se um plano está em trial
 */
export function isInTrial(createdAt: Date, trialEndsAt: Date | null): boolean {
  if (!trialEndsAt) return false;
  const now = new Date();
  return now >= createdAt && now <= trialEndsAt;
}

/**
 * Verifica se um plano está em período de graça
 */
export function isInGracePeriod(
  expiresAt: Date | null,
  gracePeriodEndsAt: Date | null
): boolean {
  if (!expiresAt || !gracePeriodEndsAt) return false;
  const now = new Date();
  return now > expiresAt && now <= gracePeriodEndsAt;
}

/**
 * Calcula data de fim do trial
 */
export function calculateTrialEndDate(startDate: Date = new Date()): Date {
  const trialEnd = new Date(startDate);
  trialEnd.setDate(trialEnd.getDate() + BILLING_CONFIG.TRIAL_DAYS);
  return trialEnd;
}

/**
 * Calcula data de fim do período de graça
 */
export function calculateGracePeriodEndDate(expiresAt: Date): Date {
  const gracePeriodEnd = new Date(expiresAt);
  gracePeriodEnd.setDate(gracePeriodEnd.getDate() + BILLING_CONFIG.GRACE_PERIOD_DAYS);
  return gracePeriodEnd;
}
