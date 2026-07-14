import { BaseResource } from './base';
import { Movie, Quote, PaginatedResponse } from '../types/models';
import { FilterOptions } from '../filters/types';
import { QueryOptions } from '../filters/options';
import { HttpClient } from '../http/client';

/**
 * Movie resource for accessing movie endpoints
 */
export class MovieResource extends BaseResource<Movie> {
  constructor(client: HttpClient) {
    super(client, '/movie');
  }

  /**
   * Get all movies with optional filtering
   *
   * @param options - Filter options (can use FilterOptions or QueryOptions)
   * @returns Paginated list of movies
   *
   * @example Using QueryOptions (simple object):
   * ```typescript
   * await client.movies.list({
   *   greaterThan: { budgetInMillions: 90 },
   *   sort: { field: 'name', direction: 'asc' },
   *   limit: 10
   * });
   * ```
   *
   * @example Using FilterBuilder (fluent API):
   * ```typescript
   * const filter = client.movies.createFilter()
   *   .greaterThan('budgetInMillions', 90)
   *   .sort('name', 'asc')
   *   .limit(10)
   *   .build();
   * await client.movies.list(filter);
   * ```
   */
  async list(options?: FilterOptions | QueryOptions): Promise<PaginatedResponse<Movie>> {
    return this.getList(options);
  }

  /**
   * Get a specific movie by ID
   * @param id - Movie ID
   * @returns Movie details
   */
  async get(id: string): Promise<Movie> {
    return this.getById(id);
  }

  /**
   * Get all quotes from a specific movie
   * @param id - Movie ID
   * @param options - Optional filter options (can use FilterOptions or QueryOptions)
   * @returns Paginated list of quotes from the movie
   */
  async getQuotes(id: string, options?: FilterOptions | QueryOptions): Promise<PaginatedResponse<Quote>> {
    return this.getNestedList<Quote>(id, 'quote', options);
  }

  /**
   * Get a movie with its quotes (combined operation)
   * @param id - Movie ID
   * @param quoteOptions - Optional filter options for quotes
   * @returns Movie details with quotes
   */
  async getWithQuotes(
    id: string,
    quoteOptions?: FilterOptions | QueryOptions
  ): Promise<{ movie: Movie; quotes: PaginatedResponse<Quote> }> {
    const [movie, quotes] = await Promise.all([
      this.get(id),
      this.getQuotes(id, quoteOptions),
    ]);

    return { movie, quotes };
  }
}
