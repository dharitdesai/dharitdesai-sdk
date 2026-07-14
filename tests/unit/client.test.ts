import { LordOfTheRingsClient } from '../../src/client';
import { ValidationError } from '../../src/types/errors';

describe('LordOfTheRingsClient', () => {
  describe('constructor', () => {
    it('should create client with valid config', () => {
      const client = new LordOfTheRingsClient({
        apiKey: 'test-api-key',
      });

      expect(client).toBeDefined();
      expect(client.movies).toBeDefined();
      expect(client.quotes).toBeDefined();
    });

    it('should accept custom base URL', () => {
      const client = new LordOfTheRingsClient({
        apiKey: 'test-api-key',
        baseUrl: 'https://custom-api.com',
      });

      expect(client).toBeDefined();
    });

    it('should accept timeout option', () => {
      const client = new LordOfTheRingsClient({
        apiKey: 'test-api-key',
        timeout: 5000,
      });

      expect(client).toBeDefined();
    });

    it('should throw error for invalid API key', () => {
      expect(() => {
        new LordOfTheRingsClient({
          apiKey: '',
        });
      }).toThrow(ValidationError);

      expect(() => {
        new LordOfTheRingsClient({
          apiKey: '   ',
        });
      }).toThrow(ValidationError);
    });

    it('should throw error for invalid base URL', () => {
      expect(() => {
        new LordOfTheRingsClient({
          apiKey: 'test-key',
          baseUrl: 'not-a-url',
        });
      }).toThrow(ValidationError);
    });

    it('should throw error for negative timeout', () => {
      expect(() => {
        new LordOfTheRingsClient({
          apiKey: 'test-key',
          timeout: -1000,
        });
      }).toThrow(ValidationError);
    });
  });

  describe('resources', () => {
    let client: LordOfTheRingsClient;

    beforeEach(() => {
      client = new LordOfTheRingsClient({
        apiKey: 'test-api-key',
      });
    });

    it('should have movies resource', () => {
      expect(client.movies).toBeDefined();
      expect(typeof client.movies.list).toBe('function');
      expect(typeof client.movies.get).toBe('function');
      expect(typeof client.movies.getQuotes).toBe('function');
    });

    it('should have quotes resource', () => {
      expect(client.quotes).toBeDefined();
      expect(typeof client.quotes.list).toBe('function');
      expect(typeof client.quotes.get).toBe('function');
    });
  });
});
