/**
 * Direct filter options interface for concise filtering
 */

import { SortDirection } from './types';

/**
 * Match filters - exact matches
 */
export interface MatchFilters {
  [field: string]: string | number | boolean;
}

/**
 * Comparison filters
 */
export interface ComparisonFilters {
  greaterThan?: { [field: string]: number };
  lessThan?: { [field: string]: number };
  greaterThanOrEqual?: { [field: string]: number };
  lessThanOrEqual?: { [field: string]: number };
}

/**
 * Array filters
 */
export interface ArrayFilters {
  include?: { [field: string]: string[] };
  exclude?: { [field: string]: string[] };
}

/**
 * Other filters
 */
export interface OtherFilters {
  regex?: { [field: string]: string };
  notRegex?: { [field: string]: string };
  exists?: string[];
  notExists?: string[];
}

/**
 * Direct query options - pass filters as a simple object
 *
 * @example
 * ```typescript
 * await client.movies.list({
 *   match: { name: 'The Fellowship of the Ring' },
 *   greaterThan: { budgetInMillions: 90 },
 *   sort: { field: 'name', direction: 'asc' },
 *   limit: 10,
 *   page: 1
 * });
 * ```
 */
export interface QueryOptions {
  // Simple match filters
  match?: MatchFilters;
  notMatch?: MatchFilters;

  // Comparison filters
  greaterThan?: { [field: string]: number };
  lessThan?: { [field: string]: number };
  greaterThanOrEqual?: { [field: string]: number };
  lessThanOrEqual?: { [field: string]: number };

  // Array filters
  include?: { [field: string]: string[] };
  exclude?: { [field: string]: string[] };

  // Other filters
  regex?: { [field: string]: string };
  notRegex?: { [field: string]: string };
  exists?: string[];
  notExists?: string[];

  // Sorting
  sort?: {
    field: string;
    direction?: SortDirection;
  };

  // Pagination
  limit?: number;
  page?: number;
  offset?: number;
}
