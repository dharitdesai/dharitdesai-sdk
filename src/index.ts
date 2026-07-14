/**
 * Lord of the Rings SDK
 * TypeScript SDK for The One API (the-one-api.dev)
 */

// Main client
export { LordOfTheRingsClient, ClientConfig } from './client';

// Resources
export { MovieResource } from './resources/movie';
export { QuoteResource } from './resources/quote';

// Models
export { Movie, Quote, PaginatedResponse } from './types/models';

// Filters
export { FilterBuilder } from './filters/builder';
export {
  FilterOptions,
  FilterCondition,
  FilterOperator,
  SortDirection,
  SortConfig,
} from './filters/types';
export { QueryOptions } from './filters/options';

// Errors
export {
  LotrApiError,
  AuthenticationError,
  NotFoundError,
  RateLimitError,
  ValidationError,
  ServerError,
  NetworkError,
} from './types/errors';

// Default export
import { LordOfTheRingsClient } from './client';
export default LordOfTheRingsClient;
