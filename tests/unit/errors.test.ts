import {
  LotrApiError,
  AuthenticationError,
  NotFoundError,
  NetworkError,
  ValidationError,
  RateLimitError,
  ServerError,
} from '../../src/types/errors';

describe('Error Classes', () => {
  describe('LotrApiError', () => {
    it('should create base error with message', () => {
      const error = new LotrApiError('Something went wrong');

      expect(error.message).toBe('Something went wrong');
      expect(error.name).toBe('LotrApiError');
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(LotrApiError);
    });

    it('should create error with status code', () => {
      const error = new LotrApiError('Error', 500);

      expect(error.statusCode).toBe(500);
    });

    it('should have stack trace', () => {
      const error = new LotrApiError('Test error');

      expect(error.stack).toBeDefined();
      expect(error.stack).toContain('LotrApiError');
    });
  });

  describe('AuthenticationError', () => {
    it('should create authentication error', () => {
      const error = new AuthenticationError('Invalid API key');

      expect(error.message).toBe('Invalid API key');
      expect(error.statusCode).toBe(401);
      expect(error.name).toBe('AuthenticationError');
    });

    it('should use default message', () => {
      const error = new AuthenticationError();

      expect(error.message).toContain('Authentication failed');
    });

    it('should inherit from LotrApiError', () => {
      const error = new AuthenticationError();

      expect(error).toBeInstanceOf(LotrApiError);
      expect(error).toBeInstanceOf(AuthenticationError);
    });
  });

  describe('NotFoundError', () => {
    it('should create not found error with ID', () => {
      const error = new NotFoundError('Movie', '123');

      expect(error.message).toContain('Movie');
      expect(error.message).toContain('123');
      expect(error.statusCode).toBe(404);
    });

    it('should create not found error without ID', () => {
      const error = new NotFoundError('Resource');

      expect(error.message).toContain('Resource');
      expect(error.message).not.toContain('ID');
    });
  });

  describe('NetworkError', () => {
    it('should create network error with original error', () => {
      const cause = new Error('Connection refused');
      const error = new NetworkError('Failed to connect', cause);

      expect(error.message).toBe('Failed to connect');
      expect(error.originalError).toBe(cause);
      expect(error.name).toBe('NetworkError');
    });

    it('should create network error with default message', () => {
      const error = new NetworkError();

      expect(error.message).toContain('Network error');
    });

    it('should inherit from LotrApiError', () => {
      const error = new NetworkError('Timeout');

      expect(error).toBeInstanceOf(LotrApiError);
      expect(error).toBeInstanceOf(NetworkError);
    });
  });

  describe('ValidationError', () => {
    it('should create validation error with errors object', () => {
      const errors = { name: ['Required'], email: ['Invalid format'] };
      const error = new ValidationError('Validation failed', errors);

      expect(error.message).toBe('Validation failed');
      expect(error.errors).toEqual(errors);
      expect(error.statusCode).toBe(400);
      expect(error.name).toBe('ValidationError');
    });

    it('should create validation error without errors object', () => {
      const error = new ValidationError('Invalid input');

      expect(error.message).toBe('Invalid input');
      expect(error.errors).toBeUndefined();
    });

    it('should inherit from LotrApiError', () => {
      const error = new ValidationError('Bad input');

      expect(error).toBeInstanceOf(LotrApiError);
      expect(error).toBeInstanceOf(ValidationError);
    });
  });

  describe('RateLimitError', () => {
    it('should create rate limit error with retry after', () => {
      const error = new RateLimitError('Too many requests', 60);

      expect(error.message).toBe('Too many requests');
      expect(error.retryAfter).toBe(60);
      expect(error.statusCode).toBe(429);
      expect(error.name).toBe('RateLimitError');
    });

    it('should create rate limit error without retry after', () => {
      const error = new RateLimitError();

      expect(error.message).toContain('Rate limit');
      expect(error.retryAfter).toBeUndefined();
    });

    it('should inherit from LotrApiError', () => {
      const error = new RateLimitError('Too many requests');

      expect(error).toBeInstanceOf(LotrApiError);
      expect(error).toBeInstanceOf(RateLimitError);
    });
  });

  describe('ServerError', () => {
    it('should create server error with custom status', () => {
      const error = new ServerError('Service unavailable', 503);

      expect(error.message).toBe('Service unavailable');
      expect(error.statusCode).toBe(503);
      expect(error.name).toBe('ServerError');
    });

    it('should use default status code', () => {
      const error = new ServerError('Error');

      expect(error.statusCode).toBe(500);
    });

    it('should use default message', () => {
      const error = new ServerError();

      expect(error.message).toContain('Internal server error');
    });
  });

  describe('Error handling', () => {
    it('should handle error in try-catch', () => {
      expect(() => {
        throw new ValidationError('Invalid email');
      }).toThrow(ValidationError);

      expect(() => {
        throw new ValidationError('Invalid email');
      }).toThrow('Invalid email');
    });

    it('should preserve error type through throw/catch', () => {
      try {
        throw new RateLimitError('Too many requests');
      } catch (e) {
        expect(e).toBeInstanceOf(RateLimitError);
        expect(e).toBeInstanceOf(LotrApiError);
      }
    });
  });
});
