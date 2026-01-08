import pino from 'pino';

/**
 * Structured Logger usando Pino
 *
 * Fornece logging estruturado com contexto, níveis e formatação consistente.
 * Em produção, usa JSON para agregação. Em desenvolvimento, usa pretty print.
 */

const isDevelopment = process.env.NODE_ENV !== 'production';

export const logger = pino({
  level: process.env.LOG_LEVEL || (isDevelopment ? 'debug' : 'info'),

  // Pretty print em desenvolvimento
  transport: isDevelopment
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
        },
      }
    : undefined,

  // Configuração base
  base: {
    env: process.env.NODE_ENV || 'development',
    service: 'condomtrack-api',
  },

  // Timestamp ISO
  timestamp: pino.stdTimeFunctions.isoTime,

  // Serializers para objetos comuns
  serializers: {
    err: pino.stdSerializers.err,
    error: pino.stdSerializers.err,
    req: pino.stdSerializers.req,
    res: pino.stdSerializers.res,
  },
});

/**
 * Cria child logger com contexto adicional
 * Útil para adicionar informações de request, user, etc
 */
export function createContextLogger(context: Record<string, unknown>) {
  return logger.child(context);
}

/**
 * Logger específico para webhooks do Stripe
 */
export const webhookLogger = logger.child({
  component: 'stripe-webhook',
});

/**
 * Logger específico para serviços de assinatura
 */
export const subscriptionLogger = logger.child({
  component: 'subscription-service',
});

/**
 * Logger específico para billing
 */
export const billingLogger = logger.child({
  component: 'billing-service',
});

/**
 * Logger para operações de database
 */
export const dbLogger = logger.child({
  component: 'database',
});

/**
 * Helper para logging de performance
 */
export function logDuration(
  startTime: number,
  operation: string,
  metadata?: Record<string, unknown>
) {
  const duration = Date.now() - startTime;
  logger.info({
    operation,
    duration,
    ...metadata,
  }, `${operation} completed in ${duration}ms`);
  return duration;
}

/**
 * Helper para logging de erros com contexto
 */
export function logError(
  error: Error | unknown,
  context: string,
  metadata?: Record<string, unknown>
) {
  logger.error({
    error: error instanceof Error ? error : new Error(String(error)),
    context,
    ...metadata,
  }, `Error in ${context}`);
}

export default logger;
