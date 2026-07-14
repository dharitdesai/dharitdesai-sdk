/**
 * Movie entity from The One API
 */
export interface Movie {
  _id: string;
  name: string;
  runtimeInMinutes: number;
  budgetInMillions: number;
  boxOfficeRevenueInMillions: number;
  academyAwardNominations: number;
  academyAwardWins: number;
  rottenTomatoesScore: number;
}

/**
 * Quote entity from The One API
 */
export interface Quote {
  _id: string;
  dialog: string;
  movie: string;
  character: string;
  id?: string;
}

/**
 * Paginated response wrapper
 */
export interface PaginatedResponse<T> {
  docs: T[];
  total: number;
  limit: number;
  offset?: number;
  page: number;
  pages: number;
}

/**
 * Raw API response structure
 */
export interface ApiResponse<T> {
  docs: T[];
  total: number;
  limit: number;
  offset?: number;
  page: number;
  pages: number;
}
