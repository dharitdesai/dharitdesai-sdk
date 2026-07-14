import { BaseResource } from './base';
import { Quote, PaginatedResponse } from '../types/models';
import { FilterOptions } from '../filters/types';
import { QueryOptions } from '../filters/options';
import { HttpClient } from '../http/client';

/**
 * Quote resource for accessing quote endpoints
 */
export class QuoteResource extends BaseResource<Quote> {
  constructor(client: HttpClient) {
    super(client, '/quote');
  }

  /**
   * Get all quotes with optional filtering
   *
   * @param options - Filter options (can use FilterOptions or QueryOptions)
   * @returns Paginated list of quotes
   *
   * @example Using QueryOptions (simple object):
   * ```typescript
   * await client.quotes.list({
   *   match: { movie: 'movie-id' },
   *   limit: 5,
   *   page: 1
   * });
   * ```
   *
   * @example Using FilterBuilder (fluent API):
   * ```typescript
   * const filter = client.quotes.createFilter()
   *   .match('movie', 'movie-id')
   *   .limit(5)
   *   .build();
   * await client.quotes.list(filter);
   * ```
   */
  async list(options?: FilterOptions | QueryOptions): Promise<PaginatedResponse<Quote>> {
    return this.getList(options);
  }

  /**
   * Get a specific quote by ID
   * @param id - Quote ID
   * @returns Quote details
   */
  async get(id: string): Promise<Quote> {
    return this.getById(id);
  }
}
