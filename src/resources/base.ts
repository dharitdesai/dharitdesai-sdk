import { HttpClient } from '../http/client';
import { FilterOptions, QueryParams } from '../filters/types';
import { QueryOptions } from '../filters/options';
import { FilterBuilder } from '../filters/builder';
import { convertQueryOptions } from '../filters/converter';
import { PaginatedResponse, ApiResponse } from '../types/models';
import { validateId } from '../utils/validation';
import { ValidationError } from '../types/errors';

/**
 * Base resource class with common CRUD operations
 */
export abstract class BaseResource<T> {
  protected client: HttpClient;
  protected resourcePath: string;

  protected constructor(client: HttpClient, resourcePath: string) {
    this.client = client;
    this.resourcePath = resourcePath;
  }

  /**
   * Get a list of resources with optional filters
   */
  protected async getList(options?: FilterOptions | QueryOptions): Promise<PaginatedResponse<T>> {
    // Convert QueryOptions to FilterOptions if needed
    const filters = this.normalizeOptions(options);
    const queryParams = filters ? this.buildQueryParams(filters) : undefined;
    const response = await this.client.get<ApiResponse<T>>(this.resourcePath, queryParams);
    return this.transformResponse(response);
  }

  /**
   * Get a single resource by ID
   */
  protected async getById(id: string): Promise<T> {
    if (!validateId(id)) {
      throw new ValidationError(`Invalid ID: ${id}`);
    }

    const response = await this.client.get<ApiResponse<T>>(`${this.resourcePath}/${id}`);

    if (!response.docs || response.docs.length === 0) {
      throw new ValidationError(`Resource not found with ID: ${id}`);
    }

    return response.docs[0];
  }

  /**
   * Get nested resource (e.g., /movie/{id}/quote)
   */
  protected async getNestedList<U>(
    parentId: string,
    nestedPath: string,
    options?: FilterOptions | QueryOptions
  ): Promise<PaginatedResponse<U>> {
    if (!validateId(parentId)) {
      throw new ValidationError(`Invalid parent ID: ${parentId}`);
    }

    // Convert QueryOptions to FilterOptions if needed
    const filters = this.normalizeOptions(options);
    const queryParams = filters ? this.buildQueryParams(filters) : undefined;
    const path = `${this.resourcePath}/${parentId}/${nestedPath}`;
    const response = await this.client.get<ApiResponse<U>>(path, queryParams);

    return {
      docs: response.docs,
      total: response.total,
      limit: response.limit,
      offset: response.offset,
      page: response.page,
      pages: response.pages,
    };
  }

  /**
   * Normalize options - convert QueryOptions to FilterOptions if needed
   */
  protected normalizeOptions(options?: FilterOptions | QueryOptions): FilterOptions | undefined {
    if (!options) return undefined;

    // Check if it's QueryOptions by looking for known QueryOptions properties
    const isQueryOptions =
      'match' in options ||
      'notMatch' in options ||
      'greaterThan' in options ||
      'lessThan' in options ||
      'greaterThanOrEqual' in options ||
      'lessThanOrEqual' in options ||
      'include' in options ||
      'exclude' in options ||
      'regex' in options ||
      'exists' in options ||
      'notExists' in options;

    if (isQueryOptions) {
      return convertQueryOptions(options as QueryOptions);
    }

    return options as FilterOptions;
  }

  /**
   * Build query parameters from filter options
   */
  protected buildQueryParams(filters: FilterOptions): QueryParams {
    const builder = new FilterBuilder();

    // Apply all filter conditions
    if (filters.filters && filters.filters.length > 0) {
      filters.filters.forEach(filter => {
        switch (filter.operator) {
          case 'match':
            builder.match(filter.field, filter.value as string | number | boolean);
            break;
          case 'notMatch':
            builder.notMatch(filter.field, filter.value as string | number | boolean);
            break;
          case 'include':
            builder.include(filter.field, filter.value as string[]);
            break;
          case 'exclude':
            builder.exclude(filter.field, filter.value as string[]);
            break;
          case 'exists':
            builder.exists(filter.field, true);
            break;
          case 'notExists':
            builder.exists(filter.field, false);
            break;
          case 'regex':
            builder.regex(filter.field, filter.value as string);
            break;
          case 'lessThan':
            builder.lessThan(filter.field, filter.value as number);
            break;
          case 'greaterThan':
            builder.greaterThan(filter.field, filter.value as number);
            break;
          case 'lessThanEqual':
            builder.lessThanOrEqual(filter.field, filter.value as number);
            break;
          case 'greaterThanEqual':
            builder.greaterThanOrEqual(filter.field, filter.value as number);
            break;
        }
      });
    }

    if (filters.sort) {
      if (Array.isArray(filters.sort)) {
        filters.sort.forEach(s => builder.sort(s.field, s.direction));
      } else {
        builder.sort(filters.sort.field, filters.sort.direction);
      }
    }

    if (filters.limit !== undefined) {
      builder.limit(filters.limit);
    }

    if (filters.page !== undefined) {
      builder.page(filters.page);
    }

    if (filters.offset !== undefined) {
      builder.offset(filters.offset);
    }

    return builder.toQueryParams();
  }

  /**
   * Transform API response to typed response
   */
  protected transformResponse(response: ApiResponse<T>): PaginatedResponse<T> {
    return {
      docs: response.docs,
      total: response.total,
      limit: response.limit,
      offset: response.offset,
      page: response.page,
      pages: response.pages,
    };
  }

  /**
   * Create a new filter builder
   */
  createFilter(): FilterBuilder {
    return new FilterBuilder();
  }
}
