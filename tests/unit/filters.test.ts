import { FilterBuilder } from '../../src/filters/builder';
import { FilterOperator } from '../../src/filters/types';

describe('FilterBuilder', () => {
  let builder: FilterBuilder;

  beforeEach(() => {
    builder = new FilterBuilder();
  });

  describe('match', () => {
    it('should add a match filter', () => {
      builder.match('name', 'The Fellowship of the Ring');
      const options = builder.build();

      expect(options.filters).toHaveLength(1);
      expect(options.filters![0]).toEqual({
        field: 'name',
        operator: FilterOperator.MATCH,
        value: 'The Fellowship of the Ring',
      });
    });
  });

  describe('notMatch', () => {
    it('should add a not match filter', () => {
      builder.notMatch('name', 'The Two Towers');
      const options = builder.build();

      expect(options.filters).toHaveLength(1);
      expect(options.filters![0]).toEqual({
        field: 'name',
        operator: FilterOperator.NOT_MATCH,
        value: 'The Two Towers',
      });
    });
  });

  describe('include', () => {
    it('should add an include filter', () => {
      builder.include('name', ['Movie1', 'Movie2']);
      const options = builder.build();

      expect(options.filters).toHaveLength(1);
      expect(options.filters![0].value).toEqual(['Movie1', 'Movie2']);
    });
  });

  describe('exclude', () => {
    it('should add an exclude filter', () => {
      builder.exclude('name', ['Movie1', 'Movie2']);
      const options = builder.build();

      expect(options.filters).toHaveLength(1);
      expect(options.filters![0].operator).toBe(FilterOperator.EXCLUDE);
    });
  });

  describe('exists', () => {
    it('should add an exists filter', () => {
      builder.exists('name', true);
      const options = builder.build();

      expect(options.filters).toHaveLength(1);
      expect(options.filters![0].operator).toBe(FilterOperator.EXISTS);
    });

    it('should add a not exists filter', () => {
      builder.exists('name', false);
      const options = builder.build();

      expect(options.filters).toHaveLength(1);
      expect(options.filters![0].operator).toBe(FilterOperator.NOT_EXISTS);
    });
  });

  describe('regex', () => {
    it('should add a regex filter', () => {
      builder.regex('name', 'Lord.*');
      const options = builder.build();

      expect(options.filters).toHaveLength(1);
      expect(options.filters![0].operator).toBe(FilterOperator.REGEX);
      expect(options.filters![0].value).toBe('Lord.*');
    });

    it('should add a not regex filter', () => {
      builder.notRegex('name', 'Hobbit.*');
      const options = builder.build();

      expect(options.filters).toHaveLength(1);
      expect(options.filters![0].operator).toBe(FilterOperator.NOT_REGEX);
      expect(options.filters![0].value).toBe('Hobbit.*');
    });
  });

  describe('numeric comparisons', () => {
    it('should add less than filter', () => {
      builder.lessThan('runtimeInMinutes', 200);
      const options = builder.build();

      expect(options.filters![0].operator).toBe(FilterOperator.LESS_THAN);
      expect(options.filters![0].value).toBe(200);
    });

    it('should add greater than filter', () => {
      builder.greaterThan('budgetInMillions', 100);
      const options = builder.build();

      expect(options.filters![0].operator).toBe(FilterOperator.GREATER_THAN);
    });

    it('should add less than or equal filter', () => {
      builder.lessThanOrEqual('academyAwardWins', 10);
      const options = builder.build();

      expect(options.filters![0].operator).toBe(FilterOperator.LESS_THAN_EQUAL);
    });

    it('should add greater than or equal filter', () => {
      builder.greaterThanOrEqual('rottenTomatoesScore', 80);
      const options = builder.build();

      expect(options.filters![0].operator).toBe(FilterOperator.GREATER_THAN_EQUAL);
    });
  });

  describe('sort', () => {
    it('should add ascending sort', () => {
      builder.sort('name', 'asc');
      const options = builder.build();

      expect(options.sort).toEqual({
        field: 'name',
        direction: 'asc',
      });
    });

    it('should add descending sort', () => {
      builder.sort('name', 'desc');
      const options = builder.build();

      expect(options.sort).toEqual({
        field: 'name',
        direction: 'desc',
      });
    });

    it('should support multiple sort fields', () => {
      builder.sort('name', 'asc').sort('runtimeInMinutes', 'desc');
      const options = builder.build();

      expect(Array.isArray(options.sort)).toBe(true);
      expect(options.sort).toEqual([
        { field: 'name', direction: 'asc' },
        { field: 'runtimeInMinutes', direction: 'desc' },
      ]);
    });
  });

  describe('pagination', () => {
    it('should set limit', () => {
      builder.limit(10);
      const options = builder.build();

      expect(options.limit).toBe(10);
    });

    it('should throw error for invalid limit', () => {
      expect(() => builder.limit(0)).toThrow('Limit must be greater than 0');
      expect(() => builder.limit(-1)).toThrow('Limit must be greater than 0');
    });

    it('should set page', () => {
      builder.page(2);
      const options = builder.build();

      expect(options.page).toBe(2);
    });

    it('should throw error for invalid page', () => {
      expect(() => builder.page(0)).toThrow('Page must be greater than 0');
    });

    it('should set offset', () => {
      builder.offset(20);
      const options = builder.build();

      expect(options.offset).toBe(20);
    });

    it('should throw error for negative offset', () => {
      expect(() => builder.offset(-1)).toThrow('Offset must be non-negative');
    });
  });

  describe('chaining', () => {
    it('should allow method chaining', () => {
      const options = builder
        .match('name', 'The Fellowship')
        .greaterThan('budgetInMillions', 90)
        .sort('name', 'asc')
        .limit(5)
        .page(1)
        .build();

      expect(options.filters).toHaveLength(2);
      expect(options.sort).toBeDefined();
      expect(options.limit).toBe(5);
      expect(options.page).toBe(1);
    });
  });

  describe('toQueryParams', () => {
    it('should convert filters to query parameters', () => {
      const params = builder
        .match('name', 'The Fellowship')
        .limit(10)
        .page(1)
        .sort('name', 'asc')
        .toQueryParams();

      expect(params).toHaveProperty('name');
      expect(params).toHaveProperty('limit', 10);
      expect(params).toHaveProperty('page', 1);
      expect(params).toHaveProperty('sort', 'name:asc');
    });

    it('should handle regex patterns', () => {
      const params = builder.regex('name', 'Lord.*').toQueryParams();

      expect(params.name).toBe('/Lord.*/');
    });

    it('should handle not regex patterns', () => {
      const params = builder.notRegex('name', 'Hobbit.*').toQueryParams();

      expect(params['name!']).toBe('/Hobbit.*/');
    });

    it('should handle array values', () => {
      const params = builder.include('name', ['Movie1', 'Movie2']).toQueryParams();

      expect(params.name).toBe('Movie1,Movie2');
    });
  });

  describe('reset', () => {
    it('should reset all filters', () => {
      builder
        .match('name', 'Test')
        .limit(10)
        .sort('name', 'asc')
        .reset();

      const options = builder.build();

      expect(options.filters).toBeUndefined();
      expect(options.sort).toBeUndefined();
      expect(options.limit).toBeUndefined();
    });
  });
});
