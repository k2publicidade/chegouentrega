import { RateLimiter } from '../rate-limiter';

describe('RateLimiter', () => {
  let rateLimiter: RateLimiter;

  beforeEach(() => {
    rateLimiter = new RateLimiter({
      maxTokens: 10,
      refillRate: 10,
      windowSeconds: 1,
    });
  });

  afterEach(() => {
    rateLimiter.destroy();
  });

  it('should allow requests within limit', async () => {
    const results = await Promise.all([
      rateLimiter.consume('test-key'),
      rateLimiter.consume('test-key'),
      rateLimiter.consume('test-key'),
    ]);

    results.forEach(result => {
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBeGreaterThanOrEqual(0);
    });
  });

  it('should block requests when limit exceeded', async () => {
    // Consume all tokens
    for (let i = 0; i < 10; i++) {
      await rateLimiter.consume('test-key');
    }

    // Next request should be blocked
    const result = await rateLimiter.consume('test-key');

    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
    expect(result.retryAfter).toBeGreaterThan(0);
  });

  it('should refill tokens over time', async () => {
    // Consume all tokens
    for (let i = 0; i < 10; i++) {
      await rateLimiter.consume('test-key');
    }

    // Wait for refill (1 second = 10 tokens at refillRate: 10)
    await new Promise(resolve => setTimeout(resolve, 1100));

    // Should be able to consume again
    const result = await rateLimiter.consume('test-key');

    expect(result.allowed).toBe(true);
    expect(result.remaining).toBeGreaterThan(0);
  });

  it('should track separate buckets for different keys', async () => {
    // Consume all tokens for key1
    for (let i = 0; i < 10; i++) {
      await rateLimiter.consume('key1');
    }

    // key2 should still have tokens
    const result = await rateLimiter.consume('key2');

    expect(result.allowed).toBe(true);
  });

  it('should reset bucket when requested', async () => {
    // Consume all tokens
    for (let i = 0; i < 10; i++) {
      await rateLimiter.consume('test-key');
    }

    // Reset bucket
    rateLimiter.reset('test-key');

    // Should be able to consume again
    const result = await rateLimiter.consume('test-key');

    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(9);
  });

  it('should return correct rate limit headers info', async () => {
    const result = await rateLimiter.consume('test-key');

    expect(result).toHaveProperty('allowed');
    expect(result).toHaveProperty('remaining');
    expect(result).toHaveProperty('resetAt');
    expect(typeof result.resetAt).toBe('number');
  });

  it('should consume multiple tokens at once', async () => {
    const result = await rateLimiter.consume('test-key', 5);

    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(5);
  });

  it('should provide stats about rate limiter', () => {
    rateLimiter.consume('key1');
    rateLimiter.consume('key2');

    const stats = rateLimiter.getStats();

    expect(stats.bucketsCount).toBe(2);
    expect(stats.config).toHaveProperty('maxTokens');
    expect(stats.config).toHaveProperty('refillRate');
  });
});
