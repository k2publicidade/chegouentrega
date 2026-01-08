import { logger } from './logger';

/**
 * Rate Limiter em memória usando Token Bucket Algorithm
 *
 * Limita o número de requisições por período de tempo.
 * Para produção com múltiplas instâncias, migre para Redis/Upstash.
 */

interface TokenBucket {
  tokens: number;
  lastRefill: number;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  retryAfter?: number;
}

interface RateLimiterConfig {
  /** Máximo de tokens no bucket (máximo de requests) */
  maxTokens: number;
  /** Taxa de refill (tokens por segundo) */
  refillRate: number;
  /** Window em segundos para rate limit */
  windowSeconds: number;
}

/**
 * Rate Limiter Class
 */
export class RateLimiter {
  private buckets = new Map<string, TokenBucket>();
  private cleanupInterval: NodeJS.Timeout;

  constructor(private config: RateLimiterConfig) {
    // Cleanup de buckets antigos a cada 5 minutos
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 5 * 60 * 1000);
  }

  /**
   * Tenta consumir um token do bucket
   */
  async consume(key: string, tokens = 1): Promise<RateLimitResult> {
    const bucket = this.getOrCreateBucket(key);
    const now = Date.now();

    // Refill tokens baseado no tempo passado
    this.refillBucket(bucket, now);

    // Verifica se tem tokens suficientes
    if (bucket.tokens >= tokens) {
      bucket.tokens -= tokens;

      return {
        allowed: true,
        remaining: Math.floor(bucket.tokens),
        resetAt: now + (this.config.windowSeconds * 1000),
      };
    }

    // Rate limit excedido
    const refillTime = Math.ceil(
      (tokens - bucket.tokens) / this.config.refillRate * 1000
    );

    logger.warn({
      key,
      tokens,
      remaining: bucket.tokens,
      refillTime,
    }, 'Rate limit exceeded');

    return {
      allowed: false,
      remaining: 0,
      resetAt: now + (this.config.windowSeconds * 1000),
      retryAfter: Math.ceil(refillTime / 1000),
    };
  }

  /**
   * Obtém ou cria um bucket para a chave
   */
  private getOrCreateBucket(key: string): TokenBucket {
    let bucket = this.buckets.get(key);

    if (!bucket) {
      bucket = {
        tokens: this.config.maxTokens,
        lastRefill: Date.now(),
      };
      this.buckets.set(key, bucket);
    }

    return bucket;
  }

  /**
   * Refill do bucket baseado no tempo passado
   */
  private refillBucket(bucket: TokenBucket, now: number): void {
    const timePassed = (now - bucket.lastRefill) / 1000; // em segundos
    const tokensToAdd = timePassed * this.config.refillRate;

    bucket.tokens = Math.min(
      this.config.maxTokens,
      bucket.tokens + tokensToAdd
    );
    bucket.lastRefill = now;
  }

  /**
   * Limpa buckets antigos (não usados nos últimos 10 minutos)
   */
  private cleanup(): void {
    const now = Date.now();
    const maxAge = 10 * 60 * 1000; // 10 minutos

    let cleaned = 0;
    for (const [key, bucket] of this.buckets.entries()) {
      if (now - bucket.lastRefill > maxAge) {
        this.buckets.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      logger.debug({ cleaned }, `Cleaned up ${cleaned} rate limiter buckets`);
    }
  }

  /**
   * Reset de um bucket específico
   */
  reset(key: string): void {
    this.buckets.delete(key);
  }

  /**
   * Reset de todos os buckets
   */
  resetAll(): void {
    this.buckets.clear();
  }

  /**
   * Cleanup e parada do rate limiter
   */
  destroy(): void {
    clearInterval(this.cleanupInterval);
    this.buckets.clear();
  }

  /**
   * Estatísticas do rate limiter
   */
  getStats() {
    return {
      bucketsCount: this.buckets.size,
      config: this.config,
    };
  }
}

/**
 * Rate limiters pré-configurados
 */

// Rate limiter para webhooks do Stripe: 100 req/min por endpoint
export const webhookRateLimiter = new RateLimiter({
  maxTokens: 100,
  refillRate: 100 / 60, // 100 tokens por 60 segundos
  windowSeconds: 60,
});

// Rate limiter para APIs públicas: 30 req/min por IP
export const publicApiRateLimiter = new RateLimiter({
  maxTokens: 30,
  refillRate: 30 / 60,
  windowSeconds: 60,
});

// Rate limiter para APIs autenticadas: 120 req/min por usuário
export const authenticatedApiRateLimiter = new RateLimiter({
  maxTokens: 120,
  refillRate: 120 / 60,
  windowSeconds: 60,
});

// Rate limiter para operações de billing: 10 req/min por condomínio
export const billingRateLimiter = new RateLimiter({
  maxTokens: 10,
  refillRate: 10 / 60,
  windowSeconds: 60,
});

/**
 * Helper para extrair IP de requisição Next.js
 */
export function getClientIp(headers: Headers): string {
  return (
    headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    headers.get('x-real-ip') ||
    'unknown'
  );
}

/**
 * Middleware helper para Next.js route handlers
 */
export async function applyRateLimit(
  rateLimiter: RateLimiter,
  key: string
): Promise<RateLimitResult> {
  return rateLimiter.consume(key);
}
