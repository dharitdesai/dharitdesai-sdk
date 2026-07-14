import {
  FilterCondition,
  FilterOperator,
  FilterOptions,
  QueryParams,
  SortConfig,
  SortDirection,
  SortFields,
} from './types';

/**
 * Fluent filter builder for constructing API queries
 */
export class FilterBuilder {
  private filters: FilterCondition[] = [];
  private sortFields: SortFields = [];
  private limitValue?: number;
  private pageValue?: number;
  private offsetValue?: number;

  /**
   * Match a field exactly
   */
  match(field: string, value: string | number | boolean): this {
    this.filters.push({
      field,
      operator: FilterOperator.MATCH,
      value,
    });
    return this;
  }

  /**
   * Negate a match (field != value)
   */
  notMatch(field: string, value: string | number | boolean): this {
    this.filters.push({
      field,
      operator: FilterOperator.NOT_MATCH,
      value,
    });
    return this;
  }

  /**
   * Include any of the values (field in [values])
   */
  include(field: string, values: string[]): this {
    this.filters.push({
      field,
      operator: FilterOperator.INCLUDE,
      value: values,
      type: 'include',
    });
    return this;
  }

  /**
   * Exclude all values (field not in [values])
   */
  exclude(field: string, values: string[]): this {
    this.filters.push({
      field,
      operator: FilterOperator.EXCLUDE,
      value: values,
      type: 'exclude',
    });
    return this;
  }

  /**
   * Check if field exists or doesn't exist
   */
  exists(field: string, shouldExist: boolean = true): this {
    this.filters.push({
      field,
      operator: shouldExist ? FilterOperator.EXISTS : FilterOperator.NOT_EXISTS,
      value: '',
      type: 'exists',
    });
    return this;
  }

  /**
   * Match field with regex pattern
   */
  regex(field: string, pattern: string): this {
    this.filters.push({
      field,
      operator: FilterOperator.REGEX,
      value: pattern,
      type: 'regex',
    });
    return this;
  }

  /**
   * Negate regex match (field does not match pattern)
   */
  notRegex(field: string, pattern: string): this {
    this.filters.push({
      field,
      operator: FilterOperator.NOT_REGEX,
      value: pattern,
      type: 'regex',
    });
    return this;
  }

  /**
   * Less than comparison
   */
  lessThan(field: string, value: number): this {
    this.filters.push({
      field,
      operator: FilterOperator.LESS_THAN,
      value,
    });
    return this;
  }

  /**
   * Greater than comparison
   */
  greaterThan(field: string, value: number): this {
    this.filters.push({
      field,
      operator: FilterOperator.GREATER_THAN,
      value,
    });
    return this;
  }

  /**
   * Less than or equal comparison
   */
  lessThanOrEqual(field: string, value: number): this {
    this.filters.push({
      field,
      operator: FilterOperator.LESS_THAN_EQUAL,
      value,
    });
    return this;
  }

  /**
   * Greater than or equal comparison
   */
  greaterThanOrEqual(field: string, value: number): this {
    this.filters.push({
      field,
      operator: FilterOperator.GREATER_THAN_EQUAL,
      value,
    });
    return this;
  }

  /**
   * Sort results
   * The One API format: sort=field:asc or sort=field:desc
   * Can be called multiple times: sort=field1:asc,field2:desc
   */
  sort(field: string, direction: SortDirection = 'asc'): this {
    this.sortFields.push({ field, direction });
    return this;
  }

  /**
   * Limit number of results
   */
  limit(count: number): this {
    if (count < 1) {
      throw new Error('Limit must be greater than 0');
    }
    this.limitValue = count;
    return this;
  }

  /**
   * Set page number
   */
  page(number: number): this {
    if (number < 1) {
      throw new Error('Page must be greater than 0');
    }
    this.pageValue = number;
    return this;
  }

  /**
   * Set offset
   */
  offset(count: number): this {
    if (count < 0) {
      throw new Error('Offset must be non-negative');
    }
    this.offsetValue = count;
    return this;
  }

  /**
   * Build FilterOptions object
   */
  build(): FilterOptions {
    let sortValue: SortConfig | SortConfig[] | undefined;
    if (this.sortFields.length === 1) {
      sortValue = this.sortFields[0];
    } else if (this.sortFields.length > 1) {
      sortValue = this.sortFields;
    }

    return {
      filters: this.filters.length > 0 ? this.filters : undefined,
      sort: sortValue,
      limit: this.limitValue,
      page: this.pageValue,
      offset: this.offsetValue,
    };
  }

  /**
   * Convert filters to query parameters
   */
  toQueryParams(): QueryParams {
    const params: QueryParams = {};

    // Add filter conditions
    this.filters.forEach((filter) => {
      const key = `${filter.field}`;
      let value: string;

      if (Array.isArray(filter.value)) {
        value = filter.value.join(',');
      } else {
        value = String(filter.value);
      }

      const op = filter.operator;
      const type = filter.type;

      // Handle different filter types based on The One API spec
      // See: https://the-one-api.dev/documentation

      if (op === FilterOperator.NOT_EXISTS) {
        // NOT EXISTS: !field (prefix !)
        params[`!${key}`] = '';

      } else if (op === FilterOperator.NOT_MATCH) {
        // NOT MATCH: field!=value (suffix !)
        params[`${key}!`] = value;

      } else if (op === FilterOperator.EXCLUDE || type === 'exclude') {
        // Exclude: field!=value1,value2 (suffix !)
        params[`${key}!`] = value;

      } else if (op === FilterOperator.GREATER_THAN) {
        // Greater than: budgetInMillions>90 (no equals sign, operator with value)
        params[`${key}>${value}`] = '';

      } else if (op === FilterOperator.LESS_THAN) {
        // Less than: runtimeInMinutes<200
        params[`${key}<${value}`] = '';

      } else if (op === FilterOperator.GREATER_THAN_EQUAL) {
        // Greater than or equal: academyAwardWins>=5
        params[`${key}>=${value}`] = '';

      } else if (op === FilterOperator.LESS_THAN_EQUAL) {
        // Less than or equal: rottenTomatoesScore<=85
        params[`${key}<=${value}`] = '';

      } else if (op === FilterOperator.REGEX && type === 'regex') {
        // Regex: field=/pattern/
        params[key] = `/${value}/`;

      } else if (op === FilterOperator.NOT_REGEX && type === 'regex') {
        // Not Regex: field!=/pattern/
        params[`${key}!`] = `/${value}/`;

      } else {
        // Match, Include, Exists: field=value
        params[key] = value;
      }
    });

    // Add sort
    // The One API format: sort=field:asc or sort=field:desc
    // Multiple fields: sort=field1:asc,field2:desc
    if (this.sortFields.length > 0) {
      const sortParts = this.sortFields.map(({ field, direction }) => {
        const dir = direction || 'asc';
        return `${field}:${dir}`;
      });
      params.sort = sortParts.join(',');
    }

    // Add pagination
    if (this.limitValue !== undefined) {
      params.limit = this.limitValue;
    }
    if (this.pageValue !== undefined) {
      params.page = this.pageValue;
    }
    if (this.offsetValue !== undefined) {
      params.offset = this.offsetValue;
    }

    return params;
  }

  /**
   * Reset all filters
   */
  reset(): this {
    this.filters = [];
    this.sortFields = [];
    this.limitValue = undefined;
    this.pageValue = undefined;
    this.offsetValue = undefined;
    return this;
  }
}
