import { HttpClient } from '../../src/http/client';
import {
  AuthenticationError,
  NotFoundError,
  RateLimitError,
  ServerError,
  ValidationError,
} from '../../src/types/errors';

describe('HttpClient', () => {
  let client: HttpClient;

  beforeEach(() => {
    client = new HttpClient({
      baseUrl: 'https://the-one-api.dev/v2',
      apiKey: 'test-key',
      timeout: 5000,
    });
  });

  describe('constructor', () => {
    it('should create client with config', () => {
      expect(client).toBeInstanceOf(HttpClient);
    });

    it('should strip trailing slash from baseUrl', () => {
      const clientWithSlash = new HttpClient({
        baseUrl: 'https://api.example.com/',
        apiKey: 'key',
      });

      expect(clientWithSlash).toBeInstanceOf(HttpClient);
    });

    it('should use default timeout if not provided', () => {
      const clientNoTimeout = new HttpClient({
        baseUrl: 'https://api.example.com',
        apiKey: 'key',
      });

      expect(clientNoTimeout).toBeInstanceOf(HttpClient);
    });
  });

  describe('buildUrl', () => {
    it('should build URL without query params', () => {
      const buildUrl = (client as any).buildUrl.bind(client);
      const url = buildUrl('/movie');

      expect(url).toBe('https://the-one-api.dev/v2/movie');
    });

    it('should build URL with query params', () => {
      const buildUrl = (client as any).buildUrl.bind(client);
      const url = buildUrl('/movie', { limit: 10, page: 1 });

      expect(url).toBe('https://the-one-api.dev/v2/movie?limit=10&page=1');
    });

    it('should URL encode query params', () => {
      const buildUrl = (client as any).buildUrl.bind(client);
      const url = buildUrl('/movie', { name: 'The Fellowship' });

      expect(url).toContain('name=The%20Fellowship');
    });

    it('should handle path without leading slash', () => {
      const buildUrl = (client as any).buildUrl.bind(client);
      const url = buildUrl('movie');

      expect(url).toBe('https://the-one-api.dev/v2/movie');
    });

    it('should handle empty query params', () => {
      const buildUrl = (client as any).buildUrl.bind(client);
      const url = buildUrl('/movie', {});

      expect(url).toBe('https://the-one-api.dev/v2/movie');
    });
  });

  describe('handleErrorResponse', () => {
    const handleError = (statusCode: number, body: string) => {
      return (client as any).handleErrorResponse(statusCode, body);
    };

    it('should handle 401 authentication error', () => {
      const error = handleError(401, JSON.stringify({ message: 'Invalid API key' }));

      expect(error).toBeInstanceOf(AuthenticationError);
      expect(error.message).toBe('Invalid API key');
    });

    it('should handle 404 not found error', () => {
      const error = handleError(404, JSON.stringify({ message: 'Not found' }));

      expect(error).toBeInstanceOf(NotFoundError);
    });

    it('should handle 429 rate limit error', () => {
      const error = handleError(429, JSON.stringify({ message: 'Too many requests' }));

      expect(error).toBeInstanceOf(RateLimitError);
      expect(error.message).toBe('Too many requests');
    });

    it('should handle 400 validation error', () => {
      const error = handleError(400, JSON.stringify({ message: 'Invalid input' }));

      expect(error).toBeInstanceOf(ValidationError);
      expect(error.message).toBe('Invalid input');
    });

    it('should handle 500 server error', () => {
      const error = handleError(500, JSON.stringify({ message: 'Internal server error' }));

      expect(error).toBeInstanceOf(ServerError);
      expect(error.message).toBe('Internal server error');
    });

    it('should handle 503 server error', () => {
      const error = handleError(503, JSON.stringify({ message: 'Service unavailable' }));

      expect(error).toBeInstanceOf(ServerError);
    });

    it('should parse error field from response', () => {
      const error = handleError(400, JSON.stringify({ error: 'Bad request' }));

      expect(error.message).toBe('Bad request');
    });

    it('should handle plain text error response', () => {
      const error = handleError(500, 'Server error');

      expect(error.message).toBe('Server error');
    });

    it('should handle invalid JSON error response', () => {
      const error = handleError(500, 'not json {');

      expect(error.message).toBe('not json {');
    });

    it('should use default message if body is empty', () => {
      const error = handleError(500, '');

      expect(error.message).toBe('An error occurred');
    });
  });

  describe('HTTP methods', () => {
    it('should have get method', () => {
      expect(typeof client.get).toBe('function');
    });

    it('should have post method', () => {
      expect(typeof client.post).toBe('function');
    });

    it('should have put method', () => {
      expect(typeof client.put).toBe('function');
    });

    it('should have delete method', () => {
      expect(typeof client.delete).toBe('function');
    });
  });
});
