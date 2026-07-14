/**
 * Converts QueryOptions to FilterBuilder calls
 */

import { FilterBuilder } from './builder';
import { QueryOptions } from './options';
import { FilterOptions } from './types';

/**
 * Convert QueryOptions to FilterOptions
 */
export function convertQueryOptions(options: QueryOptions): FilterOptions {
  const builder = new FilterBuilder();

  // Object-based filters (field -> value mappings)
  const objectFilters: Array<[keyof QueryOptions, keyof FilterBuilder]> = [
    ['match', 'match'],
    ['notMatch', 'notMatch'],
    ['greaterThan', 'greaterThan'],
    ['lessThan', 'lessThan'],
    ['greaterThanOrEqual', 'greaterThanOrEqual'],
    ['lessThanOrEqual', 'lessThanOrEqual'],
    ['include', 'include'],
    ['exclude', 'exclude'],
    ['regex', 'regex'],
    ['notRegex', 'notRegex'],
  ];

  objectFilters.forEach(([optionKey, builderMethod]) => {
    const filterData = options[optionKey];
    if (filterData && typeof filterData === 'object') {
      Object.entries(filterData).forEach(([field, value]) => {
        (builder[builderMethod] as any)(field, value);
      });
    }
  });

  // Exists
  if (options.exists) {
    options.exists.forEach((field) => {
      builder.exists(field, true);
    });
  }

  // Not exists
  if (options.notExists) {
    options.notExists.forEach((field) => {
      builder.exists(field, false);
    });
  }

  // Sort
  if (options.sort) {
    builder.sort(options.sort.field, options.sort.direction || 'asc');
  }

  // Pagination
  if (options.limit !== undefined) {
    builder.limit(options.limit);
  }
  if (options.page !== undefined) {
    builder.page(options.page);
  }
  if (options.offset !== undefined) {
    builder.offset(options.offset);
  }

  return builder.build();
}
