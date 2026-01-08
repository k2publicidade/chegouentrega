import { prisma } from '@/lib/prisma';
import { webhookLogger } from '@/lib/logger';
import { WebhookEventStatus, Prisma } from '@prisma/client';

/**
 * Serviço de Idempotência para Webhooks
 *
 * Garante que webhooks do Stripe sejam processados apenas uma vez,
 * mesmo que sejam enviados múltiplas vezes (retries, duplicatas, etc).
 */

export interface WebhookProcessingResult {
  /** Se o webhook foi processado com sucesso */
  success: boolean;
  /** Se este webhook já foi processado anteriormente */
  alreadyProcessed: boolean;
  /** Tempo de processamento em ms */
  processingTime?: number;
  /** Erro se houver */
  error?: string;
}

export class WebhookIdempotencyService {
  /**
   * Verifica se um evento já foi processado
   */
  async isEventProcessed(eventId: string): Promise<boolean> {
    const event = await prisma.webhookEvent.findUnique({
      where: { eventId },
      select: { status: true },
    });

    return event?.status === WebhookEventStatus.PROCESSED;
  }

  /**
   * Inicia o processamento de um evento
   * Retorna true se pode processar, false se já está sendo processado ou foi processado
   */
  async startProcessing(
    eventId: string,
    eventType: string,
    payload?: Prisma.InputJsonValue
  ): Promise<boolean> {
    try {
      // Tenta criar o evento como PROCESSING
      await prisma.webhookEvent.create({
        data: {
          eventId,
          eventType,
          status: WebhookEventStatus.PROCESSING,
          attempts: 1,
          payload: payload || {},
          receivedAt: new Date(),
        },
      });

      webhookLogger.info({
        eventId,
        eventType,
      }, 'Started webhook processing');

      return true;
    } catch (error) {
      // Se falhou ao criar, significa que já existe
      const existingEvent = await prisma.webhookEvent.findUnique({
        where: { eventId },
      });

      if (!existingEvent) {
        // Erro inesperado
        webhookLogger.error({
          eventId,
          eventType,
          error,
        }, 'Unexpected error starting webhook processing');
        throw error;
      }

      // Se já foi processado, retorna false
      if (existingEvent.status === WebhookEventStatus.PROCESSED) {
        webhookLogger.info({
          eventId,
          eventType,
          processedAt: existingEvent.processedAt,
        }, 'Webhook already processed - skipping');
        return false;
      }

      // Se está sendo processado, incrementa tentativas
      await prisma.webhookEvent.update({
        where: { eventId },
        data: {
          attempts: { increment: 1 },
        },
      });

      webhookLogger.warn({
        eventId,
        eventType,
        attempts: existingEvent.attempts + 1,
        status: existingEvent.status,
      }, 'Webhook already being processed - duplicate event');

      return false;
    }
  }

  /**
   * Marca um evento como processado com sucesso
   */
  async markAsProcessed(
    eventId: string,
    processingTime: number,
    responseCode = 200
  ): Promise<void> {
    await prisma.webhookEvent.update({
      where: { eventId },
      data: {
        status: WebhookEventStatus.PROCESSED,
        processedAt: new Date(),
        processingTime,
        responseCode,
        lastError: null,
      },
    });

    webhookLogger.info({
      eventId,
      processingTime,
      responseCode,
    }, 'Webhook processed successfully');
  }

  /**
   * Marca um evento como falho
   */
  async markAsFailed(
    eventId: string,
    error: Error | string,
    processingTime?: number
  ): Promise<void> {
    const errorMessage = error instanceof Error ? error.message : error;

    await prisma.webhookEvent.update({
      where: { eventId },
      data: {
        status: WebhookEventStatus.FAILED,
        lastError: errorMessage,
        processingTime,
        responseCode: 500,
      },
    });

    webhookLogger.error({
      eventId,
      error: errorMessage,
      processingTime,
    }, 'Webhook processing failed');
  }

  /**
   * Processa um webhook com idempotência garantida
   */
  async processWebhook<T>(
    eventId: string,
    eventType: string,
    handler: () => Promise<T>,
    payload?: Prisma.InputJsonValue
  ): Promise<WebhookProcessingResult> {
    const startTime = Date.now();

    // Verifica se pode começar a processar
    const canProcess = await this.startProcessing(eventId, eventType, payload);

    if (!canProcess) {
      return {
        success: true,
        alreadyProcessed: true,
        processingTime: Date.now() - startTime,
      };
    }

    // Processa o webhook
    try {
      await handler();

      const processingTime = Date.now() - startTime;
      await this.markAsProcessed(eventId, processingTime);

      return {
        success: true,
        alreadyProcessed: false,
        processingTime,
      };
    } catch (error) {
      const processingTime = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : String(error);

      await this.markAsFailed(eventId, errorMessage, processingTime);

      return {
        success: false,
        alreadyProcessed: false,
        processingTime,
        error: errorMessage,
      };
    }
  }

  /**
   * Obtém estatísticas de processamento de webhooks
   */
  async getStats(since?: Date) {
    const where = since
      ? { receivedAt: { gte: since } }
      : {};

    const [total, processed, failed, processing] = await Promise.all([
      prisma.webhookEvent.count({ where }),
      prisma.webhookEvent.count({
        where: { ...where, status: WebhookEventStatus.PROCESSED },
      }),
      prisma.webhookEvent.count({
        where: { ...where, status: WebhookEventStatus.FAILED },
      }),
      prisma.webhookEvent.count({
        where: { ...where, status: WebhookEventStatus.PROCESSING },
      }),
    ]);

    // Média de tempo de processamento
    const avgProcessingTime = await prisma.webhookEvent.aggregate({
      where: {
        ...where,
        status: WebhookEventStatus.PROCESSED,
        processingTime: { not: null },
      },
      _avg: {
        processingTime: true,
      },
    });

    // Eventos com mais de uma tentativa
    const duplicates = await prisma.webhookEvent.count({
      where: { ...where, attempts: { gt: 1 } },
    });

    return {
      total,
      processed,
      failed,
      processing,
      duplicates,
      averageProcessingTime: avgProcessingTime._avg.processingTime || 0,
      successRate: total > 0 ? (processed / total) * 100 : 0,
    };
  }

  /**
   * Limpa eventos processados antigos (mais de 30 dias)
   */
  async cleanupOldEvents(daysToKeep = 30): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const result = await prisma.webhookEvent.deleteMany({
      where: {
        status: WebhookEventStatus.PROCESSED,
        processedAt: { lt: cutoffDate },
      },
    });

    webhookLogger.info({
      deleted: result.count,
      cutoffDate,
    }, `Cleaned up ${result.count} old webhook events`);

    return result.count;
  }

  /**
   * Retry de eventos falhados
   */
  async retryFailedEvent(eventId: string): Promise<void> {
    await prisma.webhookEvent.update({
      where: { eventId },
      data: {
        status: WebhookEventStatus.PROCESSING,
        attempts: { increment: 1 },
        lastError: null,
      },
    });

    webhookLogger.info({ eventId }, 'Retrying failed webhook event');
  }
}

// Singleton instance
let _webhookIdempotencyService: WebhookIdempotencyService | null = null;

export function getWebhookIdempotencyService(): WebhookIdempotencyService {
  if (!_webhookIdempotencyService) {
    _webhookIdempotencyService = new WebhookIdempotencyService();
  }
  return _webhookIdempotencyService;
}

export const webhookIdempotencyService = getWebhookIdempotencyService();
