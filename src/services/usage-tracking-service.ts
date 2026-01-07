import { prisma } from '@/lib/prisma';

/**
 * Service para rastrear o uso de recursos e atualizar contadores
 */

/**
 * Atualiza o contador de apartamentos da assinatura
 */
export async function trackApartmentCreated(condominiumId: string) {
  try {
    // Incrementa contador de apartamentos
    await prisma.subscription.update({
      where: { condominiumId },
      data: {
        currentUsageApartments: {
          increment: 1,
        },
      },
    });

    // Registra no histórico
    await createUsageHistoryRecord(condominiumId);
  } catch (error) {
    console.error('Error tracking apartment creation:', error);
    // Não falha a operação se o tracking falhar
  }
}

/**
 * Atualiza o contador de apartamentos quando um é deletado
 */
export async function trackApartmentDeleted(condominiumId: string) {
  try {
    // Decrementa contador de apartamentos
    await prisma.subscription.update({
      where: { condominiumId },
      data: {
        currentUsageApartments: {
          decrement: 1,
        },
      },
    });

    // Registra no histórico
    await createUsageHistoryRecord(condominiumId);
  } catch (error) {
    console.error('Error tracking apartment deletion:', error);
  }
}

/**
 * Atualiza o contador de administradores
 */
export async function trackAdminCreated(condominiumId: string) {
  try {
    await prisma.subscription.update({
      where: { condominiumId },
      data: {
        currentUsageAdmins: {
          increment: 1,
        },
      },
    });

    await createUsageHistoryRecord(condominiumId);
  } catch (error) {
    console.error('Error tracking admin creation:', error);
  }
}

/**
 * Atualiza o contador de administradores quando um é deletado
 */
export async function trackAdminDeleted(condominiumId: string) {
  try {
    await prisma.subscription.update({
      where: { condominiumId },
      data: {
        currentUsageAdmins: {
          decrement: 1,
        },
      },
    });

    await createUsageHistoryRecord(condominiumId);
  } catch (error) {
    console.error('Error tracking admin deletion:', error);
  }
}

/**
 * Atualiza o contador mensal de entregas
 */
export async function trackDeliveryCreated(condominiumId: string) {
  try {
    await prisma.subscription.update({
      where: { condominiumId },
      data: {
        currentDeliveriesThisMonth: {
          increment: 1,
        },
      },
    });

    await createUsageHistoryRecord(condominiumId);
  } catch (error) {
    console.error('Error tracking delivery creation:', error);
  }
}

/**
 * Cria registro no histórico de uso
 */
async function createUsageHistoryRecord(condominiumId: string) {
  try {
    const subscription = await prisma.subscription.findUnique({
      where: { condominiumId },
      select: {
        id: true,
        currentUsageApartments: true,
        currentUsageAdmins: true,
        currentDeliveriesThisMonth: true,
        plan: {
          select: {
            maxApartments: true,
            maxAdmins: true,
          },
        },
      },
    });

    if (!subscription) {
      return;
    }

    // Create separate records for each metric
    const metrics = [
      {
        metric: 'apartments',
        value: subscription.currentUsageApartments,
        quotaLimit: subscription.plan.maxApartments > 0 ? subscription.plan.maxApartments : null,
      },
      {
        metric: 'administrators',
        value: subscription.currentUsageAdmins,
        quotaLimit: subscription.plan.maxAdmins > 0 ? subscription.plan.maxAdmins : null,
      },
      {
        metric: 'deliveries_monthly',
        value: subscription.currentDeliveriesThisMonth,
        quotaLimit: null,
      },
    ];

    for (const metric of metrics) {
      const percentageUsed = metric.quotaLimit
        ? (metric.value / metric.quotaLimit) * 100
        : 0;

      await prisma.usageHistory.create({
        data: {
          subscriptionId: subscription.id,
          metric: metric.metric,
          value: metric.value,
          quotaLimit: metric.quotaLimit,
          percentageUsed,
          recordedAt: new Date(),
        },
      });
    }
  } catch (error) {
    console.error('Error creating usage history record:', error);
  }
}

/**
 * Reseta os contadores mensais de entregas
 * Deve ser executado no início de cada mês
 */
export async function resetMonthlyCounters() {
  try {
    console.log('Starting monthly counters reset...');

    // Reseta contador de entregas para todas as assinaturas
    const result = await prisma.subscription.updateMany({
      data: {
        currentDeliveriesThisMonth: 0,
      },
    });

    console.log(`Monthly counters reset completed. Updated ${result.count} subscriptions.`);

    return result;
  } catch (error) {
    console.error('Error resetting monthly counters:', error);
    throw error;
  }
}

/**
 * Sincroniza os contadores com os dados reais do banco
 * Útil para corrigir inconsistências
 */
export async function syncUsageCounters(condominiumId: string) {
  try {
    console.log(`Syncing usage counters for condominium ${condominiumId}...`);

    // Contar apartamentos reais
    const apartmentCount = await prisma.apartment.count({
      where: { condominiumId },
    });

    // Contar admins reais
    const adminCount = await prisma.administrator.count({
      where: { condominiumId },
    });

    // Contar entregas do mês atual
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const deliveryCount = await prisma.delivery.count({
      where: {
        condominiumId,
        arrivalDate: {
          gte: firstDayOfMonth,
        },
      },
    });

    // Atualizar contadores na assinatura
    await prisma.subscription.update({
      where: { condominiumId },
      data: {
        currentUsageApartments: apartmentCount,
        currentUsageAdmins: adminCount,
        currentDeliveriesThisMonth: deliveryCount,
      },
    });

    console.log(`Usage counters synced: apartments=${apartmentCount}, admins=${adminCount}, deliveries=${deliveryCount}`);

    // Criar registro no histórico
    await createUsageHistoryRecord(condominiumId);

    return {
      apartmentCount,
      adminCount,
      deliveryCount,
    };
  } catch (error) {
    console.error('Error syncing usage counters:', error);
    throw error;
  }
}

/**
 * Sincroniza contadores para todos os condomínios
 */
export async function syncAllUsageCounters() {
  try {
    console.log('Starting sync of all usage counters...');

    // Buscar todos os condomínios com assinatura
    const subscriptions = await prisma.subscription.findMany({
      select: { condominiumId: true },
    });

    let successCount = 0;
    let errorCount = 0;

    for (const subscription of subscriptions) {
      try {
        await syncUsageCounters(subscription.condominiumId);
        successCount++;
      } catch (error) {
        console.error(`Failed to sync counters for ${subscription.condominiumId}:`, error);
        errorCount++;
      }
    }

    console.log(`Sync completed. Success: ${successCount}, Errors: ${errorCount}`);

    return {
      total: subscriptions.length,
      success: successCount,
      errors: errorCount,
    };
  } catch (error) {
    console.error('Error syncing all usage counters:', error);
    throw error;
  }
}
