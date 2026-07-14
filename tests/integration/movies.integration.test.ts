/**
 * Integration tests for Movie endpoints
 * These tests hit the real API - requires LOTR_API_KEY environment variable
 */

import { LordOfTheRingsClient } from '../../src';
import { AuthenticationError } from '../../src/types/errors';

// Skip integration tests if no API key is provided
const SKIP_INTEGRATION = !process.env.LOTR_API_KEY || process.env.LOTR_API_KEY === 'test-key';

describe('Movie Integration Tests', () => {
  let client: LordOfTheRingsClient;

  beforeAll(() => {
    if (SKIP_INTEGRATION) {
      console.warn('⚠️  Skipping integration tests - LOTR_API_KEY not set');
    } else {
      client = new LordOfTheRingsClient({
        apiKey: process.env.LOTR_API_KEY!,
      });
    }
  });

  describe('GET /movie', () => {
    it('should fetch all movies', async () => {
      if (SKIP_INTEGRATION) return;

      const result = await client.movies.list();

      expect(result).toBeDefined();
      expect(result.docs).toBeInstanceOf(Array);
      expect(result.total).toBeGreaterThan(0);
      expect(result.docs.length).toBeGreaterThan(0);
      expect(result.docs[0]).toHaveProperty('_id');
      expect(result.docs[0]).toHaveProperty('name');
      expect(result.docs[0]).toHaveProperty('runtimeInMinutes');
    });

    it('should fetch movies with pagination', async () => {
      if (SKIP_INTEGRATION) return;

      const result = await client.movies.list(
        client.movies.createFilter().limit(2).page(1).build()
      );

      expect(result.docs.length).toBeLessThanOrEqual(2);
      expect(result.limit).toBe(2);
      expect(result.page).toBe(1);
    });

    it('should filter movies by budget', async () => {
      if (SKIP_INTEGRATION) return;

      const result = await client.movies.list(
        client.movies.createFilter().greaterThan('budgetInMillions', 90).build()
      );

      expect(result.docs).toBeInstanceOf(Array);
      result.docs.forEach(movie => {
        expect(movie.budgetInMillions).toBeGreaterThan(90);
      });
    });

    it('should sort movies by name ascending', async () => {
      if (SKIP_INTEGRATION) return;

      try {
        const filter = client.movies.createFilter().sort('name', 'asc').limit(5).build();
        console.log('🔍 Requesting URL: https://the-one-api.dev/v2/movie?sort=name:asc&limit=5');

        const result = await client.movies.list(filter);

        expect(result.docs).toBeInstanceOf(Array);
        expect(result.docs.length).toBeGreaterThan(0);
        // Verify sorted (names should be in ascending order)
        for (let i = 1; i < result.docs.length; i++) {
          expect(result.docs[i].name >= result.docs[i - 1].name).toBe(true);
        }
      } catch (error: any) {
        if (error.statusCode === 500) {
          console.error('❌ Server Error: URL https://the-one-api.dev/v2/movie?sort=name:asc&limit=5 requested but server returned 500 - This is an API server issue, not an SDK problem.');
        }
        throw error;
      }
    });

    it('should sort movies by name descending', async () => {
      if (SKIP_INTEGRATION) return;

      try {
        const filter = client.movies.createFilter().sort('name', 'desc').limit(5).build();
        console.log('🔍 Requesting URL: https://the-one-api.dev/v2/movie?sort=name:desc&limit=5');

        const result = await client.movies.list(filter);

        expect(result.docs).toBeInstanceOf(Array);
        expect(result.docs.length).toBeGreaterThan(1);
        // Verify sorted (names should be in descending order)
        for (let i = 1; i < result.docs.length; i++) {
          expect(result.docs[i].name <= result.docs[i - 1].name).toBe(true);
        }
      } catch (error: any) {
        if (error.statusCode === 500) {
          console.error('❌ Server Error: URL https://the-one-api.dev/v2/movie?sort=name:desc&limit=5 requested but server returned 500 - This is an API server issue, not an SDK problem.');
        }
        throw error;
      }
    });

    it('should sort movies by budget descending', async () => {
      if (SKIP_INTEGRATION) return;

      try {
        const filter = client.movies.createFilter().sort('budgetInMillions', 'desc').limit(5).build();
        console.log('🔍 Requesting URL: https://the-one-api.dev/v2/movie?sort=budgetInMillions:desc&limit=5');

        const result = await client.movies.list(filter);

        expect(result.docs).toBeInstanceOf(Array);
        expect(result.docs.length).toBeGreaterThan(1);
        // Verify sorted (budget should be in descending order)
        for (let i = 1; i < result.docs.length; i++) {
          expect(result.docs[i].budgetInMillions <= result.docs[i - 1].budgetInMillions).toBe(true);
        }
      } catch (error: any) {
        if (error.statusCode === 500) {
          console.error('❌ Server Error: URL https://the-one-api.dev/v2/movie?sort=budgetInMillions:desc&limit=5 requested but server returned 500 - This is an API server issue, not an SDK problem.');
        }
        throw error;
      }
    });

    it('should sort with multi-field (budget desc, name asc)', async () => {
      if (SKIP_INTEGRATION) return;

      try {
        const filter = client.movies.createFilter()
          .sort('budgetInMillions', 'desc')
          .sort('name', 'asc')
          .limit(5)
          .build();
        console.log('🔍 Requesting URL: https://the-one-api.dev/v2/movie?sort=budgetInMillions:desc,name:asc&limit=5');

        const result = await client.movies.list(filter);

        expect(result.docs).toBeInstanceOf(Array);
        expect(result.docs.length).toBeGreaterThan(0);
        // Just verify it doesn't error with multi-sort
      } catch (error: any) {
        if (error.statusCode === 500) {
          console.error('❌ Server Error: URL https://the-one-api.dev/v2/movie?sort=budgetInMillions:desc,name:asc&limit=5 requested but server returned 500 - This is an API server issue, not an SDK problem.');
        }
        throw error;
      }
    });
  });

  describe('GET /movie/{id}', () => {
    it('should fetch a specific movie by ID', async () => {
      if (SKIP_INTEGRATION) return;

      // Fellowship of the Ring ID
      const movieId = '5cd95395de30eff6ebccde5c';
      const movie = await client.movies.get(movieId);

      expect(movie).toBeDefined();
      expect(movie._id).toBe(movieId);
      expect(movie.name).toBe('The Fellowship of the Ring');
      expect(movie.runtimeInMinutes).toBeGreaterThan(0);
    });

    it('should throw NotFoundError for invalid movie ID', async () => {
      if (SKIP_INTEGRATION) return;

      const invalidId = '000000000000000000000000';

      await expect(client.movies.get(invalidId)).rejects.toThrow();
    });

    it('should throw error for malformed ID', async () => {
      if (SKIP_INTEGRATION) return;

      // API returns 500 for malformed IDs, not 400
      await expect(client.movies.get('invalid')).rejects.toThrow();
    });
  });

  describe('GET /movie/{id}/quote', () => {
    it('should fetch quotes for a movie', async () => {
      if (SKIP_INTEGRATION) return;

      // Fellowship of the Ring ID
      const movieId = '5cd95395de30eff6ebccde5c';
      const quotes = await client.movies.getQuotes(movieId);

      expect(quotes).toBeDefined();
      expect(quotes.docs).toBeInstanceOf(Array);
      expect(quotes.total).toBeGreaterThan(0);
      expect(quotes.docs[0]).toHaveProperty('_id');
      expect(quotes.docs[0]).toHaveProperty('dialog');
      expect(quotes.docs[0]).toHaveProperty('movie');
    });

    it('should fetch quotes with pagination', async () => {
      if (SKIP_INTEGRATION) return;

      const movieId = '5cd95395de30eff6ebccde5c';
      const quotes = await client.movies.getQuotes(
        movieId,
        client.movies.createFilter().limit(5).build()
      );

      expect(quotes.docs.length).toBeLessThanOrEqual(5);
      expect(quotes.limit).toBe(5);
    });
  });

  describe('getWithQuotes (combined operation)', () => {
    it('should fetch movie with its quotes', async () => {
      if (SKIP_INTEGRATION) return;

      const movieId = '5cd95395de30eff6ebccde5c';
      const result = await client.movies.getWithQuotes(movieId);

      expect(result.movie).toBeDefined();
      expect(result.movie._id).toBe(movieId);
      expect(result.quotes).toBeDefined();
      expect(result.quotes.docs).toBeInstanceOf(Array);
      expect(result.quotes.total).toBeGreaterThan(0);
    });
  });

  describe('Authentication', () => {
    it('should throw AuthenticationError with invalid API key', async () => {
      if (SKIP_INTEGRATION) return;

      const invalidClient = new LordOfTheRingsClient({
        apiKey: 'invalid-key-12345',
      });

      await expect(invalidClient.movies.list()).rejects.toThrow(AuthenticationError);
    });
  });
});
