import { logger } from './logger';

/**
 * Configuração de retry com exponential backoff
 */
export interface RetryConfig {
  /** Número máximo de tentativas (padrão: 3) */
  maxAttempts?: number;
  /** Delay inicial em ms (padrão: 1000) */
  initialDelay?: number;
  /** Fator de multiplicação do delay (padrão: 2 para exponential backoff) */
  backoffFactor?: number;
  /** Delay máximo em ms (padrão: 30000 = 30s) */
  maxDelay?: number;
  /** Função para determinar se deve fazer retry baseado no erro */
  shouldRetry?: (error: Error) => boolean;
  /** Callback chamado antes de cada retry */
  onRetry?: (attempt: number, error: Error) => void;
}

/**
 * Erros que NÃO devem ser retentados (são permanentes)
 */
const NON_RETRYABLE_ERRORS = [
  'Invalid signature',
  'Missing signature',
  'Webhook secret not configured',
  'Not found',
  'Unauthorized',
  'Forbidden',
];

/**
 * Determina se um erro deve ser retentado
 */
function isRetryableError(error: Error): boolean {
  const message = error.message.toLowerCase();

  // Não retry em erros de validação/autenticação
  if (NON_RETRYABLE_ERRORS.some(msg => message.includes(msg.toLowerCase()))) {
    return false;
  }

  // Retry em erros de rede, timeout, rate limit, etc
  return true;
}

/**
 * Calcula o delay para a próxima tentativa usando exponential backoff
 */
function calculateDelay(
  attempt: number,
  config: Required<RetryConfig>
): number {
  const delay = config.initialDelay * Math.pow(config.backoffFactor, attempt - 1);
  return Math.min(delay, config.maxDelay);
}

/**
 * Sleep utility
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Executa uma função com retry e exponential backoff
 *
 * @example
 * ```ts
 * const result = await withRetry(
 *   async () => await stripe.customers.retrieve(customerId),
 *   {
 *     maxAttempts: 3,
 *     initialDelay: 1000,
 *     onRetry: (attempt, error) => {
 *       console.log(`Retry attempt ${attempt}: ${error.message}`);
 *     }
 *   }
 * );
 * ```
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  config: RetryConfig = {}
): Promise<T> {
  const fullConfig: Required<RetryConfig> = {
    maxAttempts: config.maxAttempts ?? 3,
    initialDelay: config.initialDelay ?? 1000,
    backoffFactor: config.backoffFactor ?? 2,
    maxDelay: config.maxDelay ?? 30000,
    shouldRetry: config.shouldRetry ?? isRetryableError,
    onRetry: config.onRetry ?? (() => {}),
  };

  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= fullConfig.maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Se é a última tentativa ou erro não é retryable, joga o erro
      if (attempt === fullConfig.maxAttempts || !fullConfig.shouldRetry(lastError)) {
        logger.warn({
          attempt,
          maxAttempts: fullConfig.maxAttempts,
          error: lastError.message,
          retryable: fullConfig.shouldRetry(lastError),
        }, 'Retry limit reached or non-retryable error');
        throw lastError;
      }

      // Calcula delay e faz retry
      const delay = calculateDelay(attempt, fullConfig);

      logger.info({
        attempt,
        maxAttempts: fullConfig.maxAttempts,
        nextDelay: delay,
        error: lastError.message,
      }, `Retrying after ${delay}ms (attempt ${attempt}/${fullConfig.maxAttempts})`);

      fullConfig.onRetry(attempt, lastError);

      await sleep(delay);
    }
  }

  // Nunca deveria chegar aqui, mas TypeScript precisa
  throw lastError || new Error('Retry failed');
}

/**
 * Circuit Breaker State
 */
enum CircuitState {
  CLOSED = 'CLOSED',     // Normal operation
  OPEN = 'OPEN',         // Too many failures, reject immediately
  HALF_OPEN = 'HALF_OPEN', // Testing if service recovered
}

/**
 * Circuit Breaker Pattern
 *
 * Previne cascading failures ao "abrir o circuito" após muitas falhas
 */
export class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failureCount = 0;
  private lastFailureTime = 0;
  private successCount = 0;

  constructor(
    private readonly threshold: number = 5,
    private readonly timeout: number = 60000, // 60s
    private readonly halfOpenAttempts: number = 3
  ) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === CircuitState.OPEN) {
      // Check if timeout elapsed
      if (Date.now() - this.lastFailureTime > this.timeout) {
        logger.info('Circuit breaker transitioning to HALF_OPEN');
        this.state = CircuitState.HALF_OPEN;
        this.successCount = 0;
      } else {
        throw new Error('Circuit breaker is OPEN - service unavailable');
      }
    }

    try {
      const result = await fn();

      // Success handling
      if (this.state === CircuitState.HALF_OPEN) {
        this.successCount++;
        if (this.successCount >= this.halfOpenAttempts) {
          logger.info('Circuit breaker transitioning to CLOSED');
          this.state = CircuitState.CLOSED;
          this.failureCount = 0;
        }
      } else {
        this.failureCount = 0;
      }

      return result;
    } catch (error) {
      this.failureCount++;
      this.lastFailureTime = Date.now();

      if (this.state === CircuitState.HALF_OPEN || this.failureCount >= this.threshold) {
        logger.warn({
          failureCount: this.failureCount,
          threshold: this.threshold,
        }, 'Circuit breaker transitioning to OPEN');
        this.state = CircuitState.OPEN;
      }

      throw error;
    }
  }

  getState(): CircuitState {
    return this.state;
  }

  reset(): void {
    this.state = CircuitState.CLOSED;
    this.failureCount = 0;
    this.successCount = 0;
  }
}
