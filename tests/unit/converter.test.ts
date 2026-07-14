import { convertQueryOptions } from '../../src/filters/converter';
import { QueryOptions } from '../../src/filters/options';
import { FilterOperator } from '../../src/filters/types';

describe('convertQueryOptions', () => {
  it('should convert match filters', () => {
    const options: QueryOptions = {
      match: { name: 'Gandalf', race: 'Wizard' },
    };

    const result = convertQueryOptions(options);

    expect(result.filters).toHaveLength(2);
    expect(result.filters![0]).toMatchObject({
      field: 'name',
      operator: FilterOperator.MATCH,
      value: 'Gandalf',
    });
    expect(result.filters![1]).toMatchObject({
      field: 'race',
      operator: FilterOperator.MATCH,
      value: 'Wizard',
    });
  });

  it('should convert notMatch filters', () => {
    const options: QueryOptions = {
      notMatch: { name: 'Frodo' },
    };

    const result = convertQueryOptions(options);

    expect(result.filters).toHaveLength(1);
    expect(result.filters![0].operator).toBe(FilterOperator.NOT_MATCH);
  });

  it('should convert greaterThan filters', () => {
    const options: QueryOptions = {
      greaterThan: { budgetInMillions: 100 },
    };

    const result = convertQueryOptions(options);

    expect(result.filters![0]).toMatchObject({
      field: 'budgetInMillions',
      operator: FilterOperator.GREATER_THAN,
      value: 100,
    });
  });

  it('should convert lessThan filters', () => {
    const options: QueryOptions = {
      lessThan: { runtimeInMinutes: 200 },
    };

    const result = convertQueryOptions(options);

    expect(result.filters![0].operator).toBe(FilterOperator.LESS_THAN);
  });

  it('should convert greaterThanOrEqual filters', () => {
    const options: QueryOptions = {
      greaterThanOrEqual: { academyAwardWins: 5 },
    };

    const result = convertQueryOptions(options);

    expect(result.filters![0].operator).toBe(FilterOperator.GREATER_THAN_EQUAL);
  });

  it('should convert lessThanOrEqual filters', () => {
    const options: QueryOptions = {
      lessThanOrEqual: { rottenTomatoesScore: 90 },
    };

    const result = convertQueryOptions(options);

    expect(result.filters![0].operator).toBe(FilterOperator.LESS_THAN_EQUAL);
  });

  it('should convert include filters', () => {
    const options: QueryOptions = {
      include: { race: ['Hobbit', 'Elf'] },
    };

    const result = convertQueryOptions(options);

    expect(result.filters![0]).toMatchObject({
      field: 'race',
      operator: FilterOperator.INCLUDE,
      value: ['Hobbit', 'Elf'],
      type: 'include',
    });
  });

  it('should convert exclude filters', () => {
    const options: QueryOptions = {
      exclude: { race: ['Orc', 'Goblin'] },
    };

    const result = convertQueryOptions(options);

    expect(result.filters![0].operator).toBe(FilterOperator.EXCLUDE);
  });

  it('should convert regex filters', () => {
    const options: QueryOptions = {
      regex: { name: 'Gand.*' },
    };

    const result = convertQueryOptions(options);

    expect(result.filters![0]).toMatchObject({
      field: 'name',
      operator: FilterOperator.REGEX,
      value: 'Gand.*',
      type: 'regex',
    });
  });

  it('should convert exists filters', () => {
    const options: QueryOptions = {
      exists: ['name', 'race'],
    };

    const result = convertQueryOptions(options);

    expect(result.filters).toHaveLength(2);
    expect(result.filters![0].operator).toBe(FilterOperator.EXISTS);
    expect(result.filters![1].operator).toBe(FilterOperator.EXISTS);
  });

  it('should convert notExists filters', () => {
    const options: QueryOptions = {
      notExists: ['spouse'],
    };

    const result = convertQueryOptions(options);

    expect(result.filters![0].operator).toBe(FilterOperator.NOT_EXISTS);
  });

  it('should convert sort options', () => {
    const options: QueryOptions = {
      sort: { field: 'name', direction: 'desc' },
    };

    const result = convertQueryOptions(options);

    expect(result.sort).toEqual({
      field: 'name',
      direction: 'desc',
    });
  });

  it('should default sort direction to asc', () => {
    const options: QueryOptions = {
      sort: { field: 'name' },
    };

    const result = convertQueryOptions(options);

    expect(result.sort).toEqual({
      field: 'name',
      direction: 'asc',
    });
  });

  it('should convert pagination options', () => {
    const options: QueryOptions = {
      limit: 50,
      page: 2,
      offset: 10,
    };

    const result = convertQueryOptions(options);

    expect(result.limit).toBe(50);
    expect(result.page).toBe(2);
    expect(result.offset).toBe(10);
  });

  it('should handle multiple filter types together', () => {
    const options: QueryOptions = {
      match: { race: 'Hobbit' },
      greaterThan: { age: 30 },
      include: { name: ['Frodo', 'Sam'] },
      sort: { field: 'name', direction: 'asc' },
      limit: 10,
    };

    const result = convertQueryOptions(options);

    expect(result.filters).toHaveLength(3);
    expect(result.sort).toBeDefined();
    expect(result.limit).toBe(10);
  });

  it('should return empty options for empty input', () => {
    const options: QueryOptions = {};

    const result = convertQueryOptions(options);

    expect(result.filters).toBeUndefined();
    expect(result.sort).toBeUndefined();
    expect(result.limit).toBeUndefined();
  });
});
