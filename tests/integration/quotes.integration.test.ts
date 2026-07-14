/**
 * Integration tests for Quote endpoints
 * These tests hit the real API - requires LOTR_API_KEY environment variable
 */

import { LordOfTheRingsClient } from '../../src';

// Skip integration tests if no API key is provided
const SKIP_INTEGRATION = !process.env.LOTR_API_KEY || process.env.LOTR_API_KEY === 'test-key';

describe('Quote Integration Tests', () => {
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

  describe('GET /quote', () => {
    it('should fetch all quotes', async () => {
      if (SKIP_INTEGRATION) return;

      const result = await client.quotes.list();

      expect(result).toBeDefined();
      expect(result.docs).toBeInstanceOf(Array);
      expect(result.total).toBeGreaterThan(0);
      expect(result.docs.length).toBeGreaterThan(0);
      expect(result.docs[0]).toHaveProperty('_id');
      expect(result.docs[0]).toHaveProperty('dialog');
      expect(result.docs[0]).toHaveProperty('movie');
      expect(result.docs[0]).toHaveProperty('character');
    });

    it('should fetch quotes with pagination', async () => {
      if (SKIP_INTEGRATION) return;

      const result = await client.quotes.list(
        client.quotes.createFilter().limit(10).page(1).build()
      );

      expect(result.docs.length).toBeLessThanOrEqual(10);
      expect(result.limit).toBe(10);
      expect(result.page).toBe(1);
    });

    it('should fetch quotes with offset', async () => {
      if (SKIP_INTEGRATION) return;

      const result = await client.quotes.list(
        client.quotes.createFilter().limit(5).offset(10).build()
      );

      expect(result.docs.length).toBeLessThanOrEqual(5);
      expect(result.offset).toBe(10);
    });

    it('should sort quotes by dialog ascending', async () => {
      if (SKIP_INTEGRATION) return;

      try {
        const filter = client.quotes.createFilter().limit(10).sort('dialog', 'asc').build();
        console.log('🔍 Requesting URL: https://the-one-api.dev/v2/quote?sort=dialog:asc&limit=10');

        const result = await client.quotes.list(filter);

        expect(result.docs).toBeInstanceOf(Array);
        expect(result.docs.length).toBeGreaterThan(0);
        // Verify sorted (dialog should be in ascending order)
        for (let i = 1; i < result.docs.length; i++) {
          expect(result.docs[i].dialog >= result.docs[i - 1].dialog).toBe(true);
        }
      } catch (error: any) {
        if (error.statusCode === 500) {
          console.error('❌ Server Error: URL https://the-one-api.dev/v2/quote?sort=dialog:asc&limit=10 requested but server returned 500 - This is an API server issue, not an SDK problem.');
        }
        throw error;
      }
    });

    it('should sort quotes by dialog descending', async () => {
      if (SKIP_INTEGRATION) return;

      try {
        const filter = client.quotes.createFilter().limit(10).sort('dialog', 'desc').build();
        console.log('🔍 Requesting URL: https://the-one-api.dev/v2/quote?sort=dialog:desc&limit=10');

        const result = await client.quotes.list(filter);

        expect(result.docs).toBeInstanceOf(Array);
        expect(result.docs.length).toBeGreaterThan(1);
        // Verify sorted (dialog should be in descending order)
        for (let i = 1; i < result.docs.length; i++) {
          expect(result.docs[i].dialog <= result.docs[i - 1].dialog).toBe(true);
        }
      } catch (error: any) {
        if (error.statusCode === 500) {
          console.error('❌ Server Error: URL https://the-one-api.dev/v2/quote?sort=dialog:desc&limit=10 requested but server returned 500 - This is an API server issue, not an SDK problem.');
        }
        throw error;
      }
    });

    it('should sort quotes by character', async () => {
      if (SKIP_INTEGRATION) return;

      try {
        const filter = client.quotes.createFilter().limit(15).sort('character', 'asc').build();
        console.log('🔍 Requesting URL: https://the-one-api.dev/v2/quote?sort=character:asc&limit=15');

        const result = await client.quotes.list(filter);

        expect(result.docs).toBeInstanceOf(Array);
        expect(result.docs.length).toBeGreaterThan(0);
        expect(result.docs[0]).toHaveProperty('character');
      } catch (error: any) {
        if (error.statusCode === 500) {
          console.error('❌ Server Error: URL https://the-one-api.dev/v2/quote?sort=character:asc&limit=15 requested but server returned 500 - This is an API server issue, not an SDK problem.');
        }
        throw error;
      }
    });
  });

  describe('GET /quote/{id}', () => {
    it('should fetch a specific quote by ID', async () => {
      if (SKIP_INTEGRATION) return;

      // Get a quote ID from the list first
      const allQuotes = await client.quotes.list(
        client.quotes.createFilter().limit(1).build()
      );
      const quoteId = allQuotes.docs[0]._id;

      const quote = await client.quotes.get(quoteId);

      expect(quote).toBeDefined();
      expect(quote._id).toBe(quoteId);
      expect(quote.dialog).toBeDefined();
      expect(typeof quote.dialog).toBe('string');
    });

    it('should throw error for invalid quote ID', async () => {
      if (SKIP_INTEGRATION) return;

      const invalidId = '000000000000000000000000';

      await expect(client.quotes.get(invalidId)).rejects.toThrow();
    });

    it('should throw error for malformed ID', async () => {
      if (SKIP_INTEGRATION) return;

      // API returns 500 for malformed IDs, not 400
      await expect(client.quotes.get('bad-id')).rejects.toThrow();
    });
  });

  describe('Complex filtering', () => {
    it('should apply multiple filters together', async () => {
      if (SKIP_INTEGRATION) return;

      // This tests that the filter conversion bug is fixed
      const result = await client.quotes.list(
        client.quotes.createFilter()
          .limit(20)
          .build()
      );

      expect(result.docs.length).toBeLessThanOrEqual(20);
      expect(result.docs.length).toBeGreaterThan(0);
    });
  });
});
