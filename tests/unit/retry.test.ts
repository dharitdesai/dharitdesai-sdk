import {
  retry,
  isRetryableError,
  calculateDelay,
  DEFAULT_RETRY_CONFIG,
} from '../../src/utils/retry';

describe('Retry utilities', () => {
  describe('isRetryableError', () => {
    it('should return true for network errors (no status code)', () => {
      expect(isRetryableError(new Error('Network error'))).toBe(true);
    });

    it('should return true for 429 status', () => {
      expect(isRetryableError({ statusCode: 429 })).toBe(true);
      expect(isRetryableError({ status: 429 })).toBe(true);
    });

    it('should return true for 5xx status codes', () => {
      expect(isRetryableError({ statusCode: 500 })).toBe(true);
      expect(isRetryableError({ statusCode: 502 })).toBe(true);
      expect(isRetryableError({ statusCode: 503 })).toBe(true);
    });

    it('should return false for 4xx status codes (except 429)', () => {
      expect(isRetryableError({ statusCode: 400 })).toBe(false);
      expect(isRetryableError({ statusCode: 401 })).toBe(false);
      expect(isRetryableError({ statusCode: 404 })).toBe(false);
    });

    it('should return false for null or undefined', () => {
      expect(isRetryableError(null)).toBe(false);
      expect(isRetryableError(undefined)).toBe(false);
    });
  });

  describe('calculateDelay', () => {
    it('should calculate exponential backoff', () => {
      const delay0 = calculateDelay(0, DEFAULT_RETRY_CONFIG);
      const delay1 = calculateDelay(1, DEFAULT_RETRY_CONFIG);
      const delay2 = calculateDelay(2, DEFAULT_RETRY_CONFIG);

      expect(delay0).toBeGreaterThanOrEqual(1000);
      expect(delay0).toBeLessThan(3000);

      expect(delay1).toBeGreaterThanOrEqual(2000);
      expect(delay1).toBeLessThan(4000);

      expect(delay2).toBeGreaterThanOrEqual(4000);
      expect(delay2).toBeLessThan(6000);
    });

    it('should respect max delay', () => {
      const delay = calculateDelay(10, DEFAULT_RETRY_CONFIG);
      expect(delay).toBeLessThanOrEqual(DEFAULT_RETRY_CONFIG.maxDelay + 1000);
    });
  });

  describe('retry', () => {
    it('should succeed on first attempt', async () => {
      const fn = jest.fn().mockResolvedValue('success');
      const result = await retry(fn);

      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should retry on retryable errors', async () => {
      const fn = jest
        .fn()
        .mockRejectedValueOnce({ statusCode: 500 })
        .mockRejectedValueOnce({ statusCode: 502 })
        .mockResolvedValue('success');

      const result = await retry(fn, {
        maxRetries: 3,
        initialDelay: 10,
        maxDelay: 100,
        backoffMultiplier: 2,
      });

      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it('should not retry on non-retryable errors', async () => {
      const error = { statusCode: 404 };
      const fn = jest.fn().mockRejectedValue(error);

      await expect(
        retry(fn, {
          maxRetries: 3,
          initialDelay: 10,
          maxDelay: 100,
          backoffMultiplier: 2,
        })
      ).rejects.toEqual(error);

      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should throw after max retries', async () => {
      const error = { statusCode: 500 };
      const fn = jest.fn().mockRejectedValue(error);

      await expect(
        retry(fn, {
          maxRetries: 2,
          initialDelay: 10,
          maxDelay: 100,
          backoffMultiplier: 2,
        })
      ).rejects.toEqual(error);

      expect(fn).toHaveBeenCalledTimes(3); // initial + 2 retries
    });
  });
});
