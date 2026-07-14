/**
 * Base error class for all LOTR SDK errors
 */
export class LotrApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'LotrApiError';
    Object.setPrototypeOf(this, LotrApiError.prototype);
  }
}

/**
 * Authentication error (401)
 */
export class AuthenticationError extends LotrApiError {
  constructor(message: string = 'Authentication failed. Please check your API key.') {
    super(message, 401);
    this.name = 'AuthenticationError';
    Object.setPrototypeOf(this, AuthenticationError.prototype);
  }
}

/**
 * Resource not found error (404)
 */
export class NotFoundError extends LotrApiError {
  constructor(resource: string, id?: string) {
    const message = id
      ? `${resource} with ID "${id}" not found.`
      : `${resource} not found.`;
    super(message, 404);
    this.name = 'NotFoundError';
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

/**
 * Rate limit exceeded error (429)
 */
export class RateLimitError extends LotrApiError {
  constructor(
    message: string = 'Rate limit exceeded. Please try again later.',
    public retryAfter?: number
  ) {
    super(message, 429);
    this.name = 'RateLimitError';
    Object.setPrototypeOf(this, RateLimitError.prototype);
  }
}

/**
 * Validation error (400)
 */
export class ValidationError extends LotrApiError {
  constructor(message: string, public errors?: Record<string, string[]>) {
    super(message, 400);
    this.name = 'ValidationError';
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

/**
 * Server error (5xx)
 */
export class ServerError extends LotrApiError {
  constructor(message: string = 'Internal server error. Please try again later.', statusCode: number = 500) {
    super(message, statusCode);
    this.name = 'ServerError';
    Object.setPrototypeOf(this, ServerError.prototype);
  }
}

/**
 * Network error (connection issues)
 */
export class NetworkError extends LotrApiError {
  constructor(message: string = 'Network error occurred.', originalError?: Error) {
    super(message, undefined, originalError);
    this.name = 'NetworkError';
    Object.setPrototypeOf(this, NetworkError.prototype);
  }
}
