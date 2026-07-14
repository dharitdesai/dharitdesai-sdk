# Filtering

The SDK provides two ways to filter data: **QueryOptions** (object-based) and **FilterBuilder** (fluent API). Both approaches produce identical results - use whichever style you prefer!

## Table of Contents

- [QueryOptions (Object-Based)](#queryoptions-object-based)
- [FilterBuilder (Fluent API)](#filterbuilder-fluent-api)
- [Filter Operations](#filter-operations)
- [Examples](#examples)

## QueryOptions (Object-Based)

Pass a simple object with your filter criteria. More concise and easier to construct dynamically.

### Basic Example

```typescript
const movies = await client.movies.list({
  greaterThan: { budgetInMillions: 90 },
  sort: { field: 'name', direction: 'asc' },
  limit: 10
});
```

### QueryOptions Interface

```typescript
interface QueryOptions {
  // Simple match filters
  match?: { [field: string]: string | number };
  notMatch?: { [field: string]: string | number };
  
  // Comparison filters
  greaterThan?: { [field: string]: number };
  lessThan?: { [field: string]: number };
  greaterThanOrEqual?: { [field: string]: number };
  lessThanOrEqual?: { [field: string]: number };
  
  // Array filters
  include?: { [field: string]: string[] };
  exclude?: { [field: string]: string[] };
  
  // Regex and existence
  regex?: { [field: string]: string };
  notRegex?: { [field: string]: string };
  exists?: string[];
  notExists?: string[];
  
  // Sorting and pagination
  sort?: { field: string; direction?: 'asc' | 'desc' };
  limit?: number;
  page?: number;
  offset?: number;
}
```

### Complex Query Example

```typescript
const epicMovies = await client.movies.list({
  greaterThan: { budgetInMillions: 90 },
  lessThan: { runtimeInMinutes: 200 },
  greaterThanOrEqual: { rottenTomatoesScore: 85 },
  sort: { field: 'academyAwardWins', direction: 'desc' },
  limit: 5
});
```

## FilterBuilder (Fluent API)

Use the chainable builder for better IDE autocomplete and discoverability.

### Basic Example

```typescript
const filter = client.movies
  .createFilter()
  .match('name', 'The Fellowship of the Ring')
  .greaterThan('budgetInMillions', 90)
  .sort('name', 'asc')
  .limit(10)
  .build();

const movies = await client.movies.list(filter);
```

### Filter Methods

| Method | Description | Example |
|--------|-------------|---------|
| `match(field, value)` | Exact match | `.match('name', 'The Two Towers')` |
| `notMatch(field, value)` | Negation | `.notMatch('name', 'The Hobbit')` |
| `include(field, values)` | Include any of | `.include('name', ['Movie1', 'Movie2'])` |
| `exclude(field, values)` | Exclude all of | `.exclude('name', ['Movie1', 'Movie2'])` |
| `exists(field, bool)` | Field exists | `.exists('name', true)` |
| `regex(field, pattern)` | Regex match | `.regex('name', 'Lord.*')` |
| `notRegex(field, pattern)` | Negate regex match | `.notRegex('name', 'Hobbit.*')` |
| `lessThan(field, value)` | Less than | `.lessThan('runtimeInMinutes', 200)` |
| `greaterThan(field, value)` | Greater than | `.greaterThan('budgetInMillions', 100)` |
| `lessThanOrEqual(field, value)` | Less than or equal | `.lessThanOrEqual('academyAwardWins', 10)` |
| `greaterThanOrEqual(field, value)` | Greater than or equal | `.greaterThanOrEqual('rottenTomatoesScore', 80)` |
| `sort(field, direction)` | Sort results | `.sort('name', 'asc')` |
| `limit(count)` | Limit results | `.limit(10)` |
| `page(number)` | Page number | `.page(2)` |
| `offset(count)` | Offset results | `.offset(20)` |

### Complex Query Example

```typescript
const filter = client.movies
  .createFilter()
  .greaterThan('budgetInMillions', 90)
  .lessThan('runtimeInMinutes', 200)
  .greaterThanOrEqual('rottenTomatoesScore', 85)
  .sort('academyAwardWins', 'desc')
  .limit(5)
  .build();

const epicMovies = await client.movies.list(filter);
```

## Filter Operations

### Match Filters

Exact match on field values.

```typescript
// QueryOptions
await client.movies.list({
  match: { name: 'The Fellowship of the Ring' }
});

// FilterBuilder
const filter = client.movies
  .createFilter()
  .match('name', 'The Fellowship of the Ring')
  .build();
```

### Comparison Filters

Numeric comparisons.

```typescript
// QueryOptions
await client.movies.list({
  greaterThan: { budgetInMillions: 90 },
  lessThan: { runtimeInMinutes: 200 }
});

// FilterBuilder
const filter = client.movies
  .createFilter()
  .greaterThan('budgetInMillions', 90)
  .lessThan('runtimeInMinutes', 200)
  .build();
```

### Array Filters

Include or exclude multiple values.

```typescript
// QueryOptions
await client.movies.list({
  include: { name: ['The Fellowship of the Ring', 'The Two Towers'] }
});

// FilterBuilder
const filter = client.movies
  .createFilter()
  .include('name', ['The Fellowship of the Ring', 'The Two Towers'])
  .build();
```

### Regex Filters

Pattern matching with regular expressions.

```typescript
// QueryOptions
await client.movies.list({
  regex: { name: 'Lord.*' }
});

// FilterBuilder
const filter = client.movies
  .createFilter()
  .regex('name', 'Lord.*')
  .build();
```

### Existence Checks

Check if fields exist or don't exist.

```typescript
// QueryOptions
await client.movies.list({
  exists: ['rottenTomatoesScore'],
  notExists: ['deletedAt']
});

// FilterBuilder
const filter = client.movies
  .createFilter()
  .exists('rottenTomatoesScore', true)
  .exists('deletedAt', false)
  .build();
```

### Negation Filters

Exclude matches.

```typescript
// QueryOptions
await client.movies.list({
  notMatch: { name: 'The Hobbit' },
  notRegex: { name: 'Hobbit.*' }
});

// FilterBuilder
const filter = client.movies
  .createFilter()
  .notMatch('name', 'The Hobbit')
  .notRegex('name', 'Hobbit.*')
  .build();
```

### Multi-Sort

Sort by multiple fields.

```typescript
// QueryOptions - single sort only
await client.movies.list({
  sort: { field: 'budgetInMillions', direction: 'desc' }
});

// FilterBuilder - supports multiple sorts
const filter = client.movies
  .createFilter()
  .sort('budgetInMillions', 'desc')
  .sort('name', 'asc')
  .limit(10)
  .build();
```

## Examples

### Find Award-Winning Movies

```typescript
// QueryOptions
const movies = await client.movies.list({
  greaterThanOrEqual: { academyAwardWins: 5 },
  sort: { field: 'academyAwardWins', direction: 'desc' }
});

// FilterBuilder
const filter = client.movies
  .createFilter()
  .greaterThanOrEqual('academyAwardWins', 5)
  .sort('academyAwardWins', 'desc')
  .build();
const movies = await client.movies.list(filter);
```

### Find High-Budget, Short Movies

```typescript
// QueryOptions
const movies = await client.movies.list({
  greaterThan: { budgetInMillions: 90 },
  lessThan: { runtimeInMinutes: 200 },
  sort: { field: 'budgetInMillions', direction: 'desc' }
});

// FilterBuilder
const filter = client.movies
  .createFilter()
  .greaterThan('budgetInMillions', 90)
  .lessThan('runtimeInMinutes', 200)
  .sort('budgetInMillions', 'desc')
  .build();
const movies = await client.movies.list(filter);
```

### Find Movies by Pattern

```typescript
// QueryOptions
const lotrMovies = await client.movies.list({
  regex: { name: 'Lord.*' },
  exists: ['rottenTomatoesScore']
});

// FilterBuilder
const filter = client.movies
  .createFilter()
  .regex('name', 'Lord.*')
  .exists('rottenTomatoesScore', true)
  .build();
const lotrMovies = await client.movies.list(filter);
```

### Complex Multi-Filter Query

```typescript
// QueryOptions
const epicMovies = await client.movies.list({
  greaterThan: { budgetInMillions: 90 },
  lessThan: { runtimeInMinutes: 200 },
  greaterThanOrEqual: { 
    academyAwardWins: 2,
    rottenTomatoesScore: 85 
  },
  regex: { name: 'Lord.*' },
  exists: ['rottenTomatoesScore'],
  sort: { field: 'academyAwardWins', direction: 'desc' },
  limit: 10
});

// FilterBuilder
const filter = client.movies
  .createFilter()
  .greaterThan('budgetInMillions', 90)
  .lessThan('runtimeInMinutes', 200)
  .greaterThanOrEqual('academyAwardWins', 2)
  .greaterThanOrEqual('rottenTomatoesScore', 85)
  .regex('name', 'Lord.*')
  .exists('rottenTomatoesScore', true)
  .sort('academyAwardWins', 'desc')
  .limit(10)
  .build();
const epicMovies = await client.movies.list(filter);
```

## When to Use Each Approach

### Use QueryOptions When:

- ✓ You need concise, readable code
- ✓ You're constructing filters dynamically
- ✓ You're passing filters as configuration
- ✓ You prefer object literals

### Use FilterBuilder When:

- ✓ You want better IDE autocomplete
- ✓ You're learning the API (more discoverable)
- ✓ You prefer fluent, chainable APIs
- ✓ You need multi-sort (sort by multiple fields)
