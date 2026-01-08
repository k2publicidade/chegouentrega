import { withRetry, CircuitBreaker } from '../retry';

describe('withRetry', () => {
  it('should succeed on first attempt', async () => {
    const fn = jest.fn().mockResolvedValue('success');

    const result = await withRetry(fn);

    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('should retry on failure and eventually succeed', async () => {
    const fn = jest
      .fn()
      .mockRejectedValueOnce(new Error('Temporary error'))
      .mockRejectedValueOnce(new Error('Still failing'))
      .mockResolvedValue('success');

    const result = await withRetry(fn, {
      maxAttempts: 3,
      initialDelay: 10,
    });

    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('should throw error after max attempts', async () => {
    const fn = jest.fn().mockRejectedValue(new Error('Persistent error'));

    await expect(
      withRetry(fn, {
        maxAttempts: 3,
        initialDelay: 10,
      })
    ).rejects.toThrow('Persistent error');

    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('should not retry non-retryable errors', async () => {
    const fn = jest.fn().mockRejectedValue(new Error('Invalid signature'));

    await expect(
      withRetry(fn, {
        maxAttempts: 3,
        initialDelay: 10,
      })
    ).rejects.toThrow('Invalid signature');

    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('should call onRetry callback', async () => {
    const fn = jest
      .fn()
      .mockRejectedValueOnce(new Error('Error 1'))
      .mockResolvedValue('success');

    const onRetry = jest.fn();

    await withRetry(fn, {
      maxAttempts: 2,
      initialDelay: 10,
      onRetry,
    });

    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onRetry).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ message: 'Error 1' })
    );
  });
});

describe('CircuitBreaker', () => {
  it('should allow requests when closed', async () => {
    const breaker = new CircuitBreaker(3, 1000);
    const fn = jest.fn().mockResolvedValue('success');

    const result = await breaker.execute(fn);

    expect(result).toBe('success');
    expect(breaker.getState()).toBe('CLOSED');
  });

  it('should open circuit after threshold failures', async () => {
    const breaker = new CircuitBreaker(2, 1000);
    const fn = jest.fn().mockRejectedValue(new Error('Failure'));

    // First two failures
    await expect(breaker.execute(fn)).rejects.toThrow('Failure');
    await expect(breaker.execute(fn)).rejects.toThrow('Failure');

    // Circuit should be open now
    expect(breaker.getState()).toBe('OPEN');

    // Should reject immediately without calling fn
    fn.mockClear();
    await expect(breaker.execute(fn)).rejects.toThrow('Circuit breaker is OPEN');
    expect(fn).not.toHaveBeenCalled();
  });

  it('should transition to half-open after timeout', async () => {
    const breaker = new CircuitBreaker(2, 100); // 100ms timeout
    const fn = jest.fn().mockRejectedValue(new Error('Failure'));

    // Open the circuit
    await expect(breaker.execute(fn)).rejects.toThrow();
    await expect(breaker.execute(fn)).rejects.toThrow();
    expect(breaker.getState()).toBe('OPEN');

    // Wait for timeout
    await new Promise(resolve => setTimeout(resolve, 150));

    // Should transition to half-open
    fn.mockResolvedValueOnce('success');
    await breaker.execute(fn);

    expect(breaker.getState()).toBe('HALF_OPEN');
  });

  it('should close circuit after successful half-open attempts', async () => {
    const breaker = new CircuitBreaker(2, 100, 2); // 2 successful attempts to close

    // Open the circuit
    const failFn = jest.fn().mockRejectedValue(new Error('Failure'));
    await expect(breaker.execute(failFn)).rejects.toThrow();
    await expect(breaker.execute(failFn)).rejects.toThrow();

    // Wait for timeout
    await new Promise(resolve => setTimeout(resolve, 150));

    // Two successful attempts in half-open
    const successFn = jest.fn().mockResolvedValue('success');
    await breaker.execute(successFn);
    await breaker.execute(successFn);

    expect(breaker.getState()).toBe('CLOSED');
  });
});
