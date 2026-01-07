import { prisma, createTenantPrisma } from '@/lib/prisma';
import { checkLimit, type LimitedResource, LimitStatus, type LimitCheckResult } from '@/config/plans';

/**
 * Obtém os limites e uso atual da assinatura de um condomínio
 */
export async function getSubscriptionLimits(condominiumId: string) {
  // Buscar assinatura e plano
  const subscription = await prisma.subscription.findUnique({
    where: { condominiumId },
    include: { plan: true },
  });

  if (!subscription) {
    throw new Error('Assinatura não encontrada');
  }

  // Buscar uso atual
  const db = createTenantPrisma(condominiumId);
  const [apartmentCount, adminCount] = await Promise.all([
    db.apartment.count(),
    prisma.administrator.count({ where: { condominiumId } }),
  ]);

  // Convert database limits to proper format (0 or negative = unlimited)
  const maxApartments = subscription.plan.maxApartments > 0 ? subscription.plan.maxApartments : null;
  const maxAdmins = subscription.plan.maxAdmins > 0 ? subscription.plan.maxAdmins : null;

  return {
    planName: subscription.plan.name,
    status: subscription.status,
    limits: {
      apartments: maxApartments,
      administrators: maxAdmins,
    },
    usage: {
      apartments: apartmentCount,
      administrators: adminCount,
    },
  };
}

/**
 * Verifica se é possível criar um novo apartamento
 */
export async function canCreateApartment(condominiumId: string): Promise<LimitCheckResult> {
  const data = await getSubscriptionLimits(condominiumId);

  // Verificar status da assinatura
  if (data.status === 'SUSPENDED' || data.status === 'CANCELLED' || data.status === 'EXPIRED') {
    return {
      allowed: false,
      status: LimitStatus.HARD_LIMIT,
      current: data.usage.apartments,
      limit: data.limits.apartments,
      remaining: 0,
      message: 'Sua assinatura está inativa. Por favor, atualize seus dados de pagamento.',
    };
  }

  return checkLimit(data.usage.apartments, data.limits.apartments);
}

/**
 * Verifica se é possível criar um novo administrador
 */
export async function canCreateAdmin(condominiumId: string): Promise<LimitCheckResult> {
  const data = await getSubscriptionLimits(condominiumId);

  // Verificar status da assinatura
  if (data.status === 'SUSPENDED' || data.status === 'CANCELLED' || data.status === 'EXPIRED') {
    return {
      allowed: false,
      status: LimitStatus.HARD_LIMIT,
      current: data.usage.administrators,
      limit: data.limits.administrators,
      remaining: 0,
      message: 'Sua assinatura está inativa. Por favor, atualize seus dados de pagamento.',
    };
  }

  return checkLimit(data.usage.administrators, data.limits.administrators);
}

/**
 * Verifica se é possível criar uma nova entrega
 * (Atualmente não há limite de entregas, mas pode ser implementado no futuro)
 */
export async function canCreateDelivery(condominiumId: string): Promise<LimitCheckResult> {
  const subscription = await prisma.subscription.findUnique({
    where: { condominiumId },
  });

  if (!subscription) {
    throw new Error('Assinatura não encontrada');
  }

  // Verificar status da assinatura
  if (subscription.status === 'SUSPENDED' || subscription.status === 'CANCELLED' || subscription.status === 'EXPIRED') {
    return {
      allowed: false,
      status: LimitStatus.HARD_LIMIT,
      current: 0,
      limit: null,
      remaining: 0,
      message: 'Sua assinatura está inativa. Por favor, atualize seus dados de pagamento.',
    };
  }

  // Por enquanto, entregas são ilimitadas em todos os planos
  return {
    allowed: true,
    status: LimitStatus.OK,
    current: 0,
    limit: null,
    remaining: null,
  };
}

/**
 * Verifica se o condomínio tem acesso a uma feature específica
 * (Pode ser expandido no futuro para features premium)
 */
export async function hasFeature(
  condominiumId: string,
  feature: string
): Promise<boolean> {
  const subscription = await prisma.subscription.findUnique({
    where: { condominiumId },
    include: { plan: true },
  });

  if (!subscription) {
    return false;
  }

  // Verificar status da assinatura
  if (subscription.status === 'SUSPENDED' || subscription.status === 'CANCELLED' || subscription.status === 'EXPIRED') {
    return false;
  }

  // Check if feature is in plan's features array
  return subscription.plan.features.includes(feature);
}

/**
 * Verifica múltiplos recursos de uma vez
 */
export async function checkMultipleResources(
  condominiumId: string,
  resources: LimitedResource[]
): Promise<Record<LimitedResource, LimitCheckResult>> {
  const results: Partial<Record<LimitedResource, LimitCheckResult>> = {};

  for (const resource of resources) {
    switch (resource) {
      case 'apartments':
        results[resource] = await canCreateApartment(condominiumId);
        break;
      case 'administrators':
        results[resource] = await canCreateAdmin(condominiumId);
        break;
    }
  }

  return results as Record<LimitedResource, LimitCheckResult>;
}

/**
 * Obtém informações sobre upgrade necessário
 */
export async function getUpgradeInfo(condominiumId: string) {
  const data = await getSubscriptionLimits(condominiumId);
  const currentPlanName = data.planName;

  // Get all active plans from database
  const plans = await prisma.subscriptionPlan.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: 'asc' },
  });

  // Find current plan index
  const currentIndex = plans.findIndex(p => p.name === currentPlanName);

  if (currentIndex === -1 || currentIndex === plans.length - 1) {
    return null; // Plan not found or already at max plan
  }

  const nextPlan = plans[currentIndex + 1];
  const nextMaxApartments = nextPlan.maxApartments > 0 ? nextPlan.maxApartments : null;
  const nextMaxAdmins = nextPlan.maxAdmins > 0 ? nextPlan.maxAdmins : null;

  return {
    currentPlan: currentPlanName,
    nextPlan: nextPlan.name,
    benefits: {
      apartments: {
        current: data.limits.apartments,
        next: nextMaxApartments,
        increase: nextMaxApartments === null
          ? 'Ilimitado'
          : `+${(nextMaxApartments || 0) - (data.limits.apartments || 0)}`,
      },
      administrators: {
        current: data.limits.administrators,
        next: nextMaxAdmins,
        increase: nextMaxAdmins === null
          ? 'Ilimitado'
          : `+${(nextMaxAdmins || 0) - (data.limits.administrators || 0)}`,
      },
    },
  };
}
