/**
 * Sort direction
 */
export type SortDirection = 'asc' | 'desc';

/**
 * Filter operator types
 * Based on The One API specification
 */
export enum FilterOperator {
  MATCH = 'match',
  NOT_MATCH = 'notMatch',
  INCLUDE = 'include',
  EXCLUDE = 'exclude',
  EXISTS = 'exists',
  NOT_EXISTS = 'notExists',
  REGEX = 'regex',
  NOT_REGEX = 'notRegex',
  LESS_THAN = 'lessThan',
  GREATER_THAN = 'greaterThan',
  LESS_THAN_EQUAL = 'lessThanEqual',
  GREATER_THAN_EQUAL = 'greaterThanEqual',
}

/**
 * Filter type for disambiguation
 */
export type FilterType = 'match' | 'include' | 'exclude' | 'exists' | 'regex' | 'comparison';

/**
 * Filter condition
 */
export interface FilterCondition {
  field: string;
  operator: FilterOperator;
  value: string | number | boolean | string[];
  type?: FilterType;
}

/**
 * Sort configuration
 * The One API format: sort=field:asc or sort=field:desc
 * Multiple fields: sort=field1:asc,field2:desc
 */
export interface SortConfig {
  field: string;
  direction: SortDirection;
}

/**
 * Multiple sort fields configuration
 */
export type SortFields = Array<{ field: string; direction: SortDirection }>;

/**
 * Filter options interface
 */
export interface FilterOptions {
  filters?: FilterCondition[];
  sort?: SortConfig | SortConfig[];
  limit?: number;
  page?: number;
  offset?: number;
}

/**
 * Query parameters
 */
export type QueryParams = Record<string, string | number | boolean>;
