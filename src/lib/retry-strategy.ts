/**
 * Retry Strategy - Intelligent retry mechanism for Smart Scan processing
 * FASE 2: Parallel processing support with exponential backoff
 */

export type RetryStrategy = 'exponential' | 'linear' | 'fibonacci';

export interface RetryConfig {
  maxRetries: number;
  initialDelayMs: number;
  maxDelayMs: number;
  strategy: RetryStrategy;
  backoffMultiplier: number;
}

export interface RetryResult<T> {
  success: boolean;
  data?: T;
  error?: Error;
  attemptCount: number;
  totalDuration: number;
  retryDelays: number[];
}

export interface RetryableError extends Error {
  isRetryable: boolean;
  code?: string;
}

/**
 * Classification of errors to determine if they should be retried
 */
export function isRetryableError(error: any): boolean {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();

    // Network-related errors (should retry)
    if (
      message.includes('network') ||
      message.includes('timeout') ||
      message.includes('econnreset') ||
      message.includes('econnrefused') ||
      message.includes('enotfound')
    ) {
      return true;
    }

    // Rate limiting (should retry)
    if (
      message.includes('429') ||
      message.includes('rate limit') ||
      message.includes('too many requests')
    ) {
      return true;
    }

    // Server errors 5xx (should retry)
    if (
      message.includes('500') ||
      message.includes('502') ||
      message.includes('503') ||
      message.includes('504') ||
      message.includes('service unavailable') ||
      message.includes('gateway')
    ) {
      return true;
    }

    // Vision API specific errors
    if (message.includes('openrouter')) {
      if (message.includes('temporarily unavailable') || message.includes('overloaded')) {
        return true;
      }
    }

    // OCR specific errors (image processing timeouts)
    if (
      message.includes('ocr') ||
      message.includes('tesseract') ||
      message.includes('processing timeout')
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Calculate delay based on retry strategy
 */
export function calculateDelay(
  attempt: number,
  config: RetryConfig
): number {
  let delay: number;

  switch (config.strategy) {
    case 'exponential':
      delay = config.initialDelayMs * Math.pow(config.backoffMultiplier, attempt - 1);
      break;

    case 'linear':
      delay = config.initialDelayMs * attempt;
      break;

    case 'fibonacci':
      delay = config.initialDelayMs * fibonacci(attempt);
      break;

    default:
      delay = config.initialDelayMs;
  }

  // Cap at maxDelayMs and add jitter (±10%)
  const cappedDelay = Math.min(delay, config.maxDelayMs);
  const jitter = cappedDelay * 0.1 * (Math.random() - 0.5);
  return Math.max(100, cappedDelay + jitter); // Minimum 100ms
}

/**
 * Fibonacci helper for fibonacci backoff
 */
function fibonacci(n: number): number {
  if (n <= 1) return 1;
  if (n === 2) return 1;
  let a = 1,
    b = 1;
  for (let i = 2; i < n; i++) {
    [a, b] = [b, a + b];
  }
  return b;
}

/**
 * Retry wrapper with configurable strategy
 */
export async function withRetry<T>(
  fn: (attempt: number) => Promise<T>,
  config: Partial<RetryConfig> = {}
): Promise<RetryResult<T>> {
  const finalConfig: RetryConfig = {
    maxRetries: 3,
    initialDelayMs: 500,
    maxDelayMs: 10000,
    strategy: 'exponential',
    backoffMultiplier: 2,
    ...config,
  };

  const startTime = performance.now();
  const retryDelays: number[] = [];
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= finalConfig.maxRetries + 1; attempt++) {
    try {
      console.log(
        `[Retry] Attempt ${attempt}/${finalConfig.maxRetries + 1}...`
      );

      const result = await fn(attempt);

      const duration = performance.now() - startTime;
      console.log(`[Retry] Success on attempt ${attempt} (${duration.toFixed(0)}ms)`);

      return {
        success: true,
        data: result,
        attemptCount: attempt,
        totalDuration: duration,
        retryDelays,
      };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Check if this error is retryable
      if (!isRetryableError(error) || attempt > finalConfig.maxRetries) {
        const duration = performance.now() - startTime;
        console.error(`[Retry] Failed after ${attempt} attempts (${duration.toFixed(0)}ms):`, lastError.message);

        return {
          success: false,
          error: lastError,
          attemptCount: attempt,
          totalDuration: duration,
          retryDelays,
        };
      }

      // Calculate delay for next attempt
      const delay = calculateDelay(attempt, finalConfig);
      retryDelays.push(delay);

      console.warn(
        `[Retry] Attempt ${attempt} failed: ${lastError.message}. Retrying in ${delay.toFixed(0)}ms...`
      );

      // Wait before next attempt
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  // Fallback (shouldn't reach here)
  const duration = performance.now() - startTime;
  return {
    success: false,
    error: lastError || new Error('Unknown error'),
    attemptCount: finalConfig.maxRetries + 1,
    totalDuration: duration,
    retryDelays,
  };
}

/**
 * Retry wrapper specifically for Vision API calls
 * Uses aggressive exponential backoff (2x multiplier)
 */
export async function withVisionRetry<T>(
  fn: (attempt: number) => Promise<T>
): Promise<RetryResult<T>> {
  return withRetry(fn, {
    maxRetries: 2,
    initialDelayMs: 1000,
    maxDelayMs: 5000,
    strategy: 'exponential',
    backoffMultiplier: 2,
  });
}

/**
 * Retry wrapper specifically for OCR fallback processing
 * Lighter backoff (linear) since OCR is usually faster
 */
export async function withOCRRetry<T>(
  fn: (attempt: number) => Promise<T>
): Promise<RetryResult<T>> {
  return withRetry(fn, {
    maxRetries: 1,
    initialDelayMs: 500,
    maxDelayMs: 2000,
    strategy: 'linear',
    backoffMultiplier: 1,
  });
}

/**
 * Retry both Vision and OCR with race condition
 * Returns the first successful result
 */
export async function withDualRetry<T>(
  visionFn: (attempt: number) => Promise<T>,
  ocrFn: (attempt: number) => Promise<T>
): Promise<RetryResult<T>> {
  return new Promise((resolve) => {
    const startTime = performance.now();
    let completedCount = 0;
    const results: RetryResult<T>[] = [];

    // Race both functions with their respective retry strategies
    Promise.all([
      withVisionRetry(visionFn),
      withOCRRetry(ocrFn),
    ]).then((raceResults) => {
      // Find the first successful result
      const successful = raceResults.find((r) => r.success);

      if (successful) {
        const duration = performance.now() - startTime;
        console.log(
          `[Dual Retry] Success from Vision (attempt ${successful.attemptCount}, ${duration.toFixed(0)}ms)`
        );
        resolve({
          ...successful,
          totalDuration: duration,
        });
      } else {
        // Both failed, return the first error
        const duration = performance.now() - startTime;
        console.error('[Dual Retry] Both Vision and OCR failed');
        resolve({
          success: false,
          error: raceResults[0]?.error || new Error('Unknown error'),
          attemptCount: raceResults[0]?.attemptCount || 0,
          totalDuration: duration,
          retryDelays: [],
        });
      }
    });
  });
}
