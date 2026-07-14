# API Reference

Complete reference for the Lord of the Rings SDK.

## Table of Contents

- [Client Configuration](#client-configuration)
- [Movies API](#movies-api)
- [Quotes API](#quotes-api)
- [Types](#types)

## Client Configuration

### ClientConfig Interface

```typescript
interface ClientConfig {
  apiKey: string;           // Required: Your API key
  baseUrl?: string;         // Optional: Custom API base URL
  timeout?: number;         // Optional: Request timeout in ms (default: 30000)
  retryConfig?: {           // Optional: Custom retry configuration
    maxRetries: number;     // Max retry attempts (default: 3)
    initialDelay: number;   // Initial delay in ms (default: 1000)
    maxDelay: number;       // Max delay in ms (default: 30000)
    backoffMultiplier: number; // Backoff multiplier (default: 2)
  };
}
```

### Example

```typescript
const client = new LordOfTheRingsClient({
  apiKey: 'your-api-key',
  timeout: 10000,
  retryConfig: {
    maxRetries: 5,
    initialDelay: 500,
    maxDelay: 10000,
    backoffMultiplier: 2
  }
});
```

## Movies API

### Methods

#### `list(options?: QueryOptions | Filter): Promise<PaginatedResponse<Movie>>`

List all movies with optional filtering and pagination.

```typescript
// Without filters
const movies = await client.movies.list();

// With QueryOptions
const movies = await client.movies.list({
  greaterThan: { budgetInMillions: 90 },
  limit: 10
});

// With FilterBuilder
const filter = client.movies.createFilter()
  .greaterThan('budgetInMillions', 90)
  .limit(10)
  .build();
const movies = await client.movies.list(filter);
```

#### `get(id: string): Promise<Movie>`

Get a specific movie by ID.

```typescript
const movie = await client.movies.get('5cd95395de30eff6ebccde5c');
```

#### `getQuotes(movieId: string, options?: QueryOptions | Filter): Promise<PaginatedResponse<Quote>>`

Get quotes from a specific movie.

```typescript
const quotes = await client.movies.getQuotes('5cd95395de30eff6ebccde5c');

// With pagination
const quotes = await client.movies.getQuotes('5cd95395de30eff6ebccde5c', {
  limit: 10,
  page: 1
});
```

#### `getWithQuotes(movieId: string, options?: QueryOptions | Filter): Promise<{ movie: Movie, quotes: PaginatedResponse<Quote> }>`

Get a movie and its quotes in a single operation.

```typescript
const result = await client.movies.getWithQuotes('5cd95395de30eff6ebccde5c');
console.log(result.movie.name);
console.log(`${result.quotes.total} quotes`);
```

#### `createFilter(): FilterBuilder`

Create a new filter builder for movies.

```typescript
const filter = client.movies.createFilter()
  .greaterThan('budgetInMillions', 90)
  .sort('name', 'asc')
  .build();
```

## Quotes API

### Methods

#### `list(options?: QueryOptions | Filter): Promise<PaginatedResponse<Quote>>`

List all quotes with optional filtering and pagination.

```typescript
// Without filters
const quotes = await client.quotes.list();

// With QueryOptions
const quotes = await client.quotes.list({
  match: { movie: 'movie-id' },
  limit: 10
});

// With FilterBuilder
const filter = client.quotes.createFilter()
  .match('movie', 'movie-id')
  .limit(10)
  .build();
const quotes = await client.quotes.list(filter);
```

#### `get(id: string): Promise<Quote>`

Get a specific quote by ID.

```typescript
const quote = await client.quotes.get('5cd96e05de30eff6ebcce7e9');
```

#### `createFilter(): FilterBuilder`

Create a new filter builder for quotes.

```typescript
const filter = client.quotes.createFilter()
  .match('movie', 'movie-id')
  .limit(10)
  .build();
```

## Types

### Movie

```typescript
interface Movie {
  _id: string;
  name: string;
  runtimeInMinutes: number;
  budgetInMillions: number;
  boxOfficeRevenueInMillions: number;
  academyAwardNominations: number;
  academyAwardWins: number;
  rottenTomatoesScore: number;
}
```

### Quote

```typescript
interface Quote {
  _id: string;
  dialog: string;
  movie: string;      // Movie ID
  character: string;  // Character ID
}
```

### PaginatedResponse

```typescript
interface PaginatedResponse<T> {
  docs: T[];       // Array of items
  total: number;   // Total count
  limit: number;   // Items per page
  offset?: number; // Current offset
  page: number;    // Current page
  pages: number;   // Total pages
}
```

### QueryOptions

See [Filtering Documentation](./filtering.md#queryoptions-interface) for complete QueryOptions interface.

### Filter

See [Filtering Documentation](./filtering.md#filterbuilder-api) for complete FilterBuilder API.
