# Examples

Real-world usage examples for the Lord of the Rings SDK.

## Table of Contents

- [Basic Usage](#basic-usage)
- [Advanced Filtering](#advanced-filtering)
- [Pagination](#pagination)
- [Combined Operations](#combined-operations)
- [Error Handling](#error-handling)
- [Building Applications](#building-applications)

## Basic Usage

### Initialize the Client

```typescript
import { LordOfTheRingsClient } from 'lotr-sdk';

const client = new LordOfTheRingsClient({
  apiKey: process.env.LOTR_API_KEY!
});
```

### List All Movies

```typescript
const movies = await client.movies.list();

console.log(`Found ${movies.total} movies`);
movies.docs.forEach(movie => {
  console.log(`${movie.name} (${movie.runtimeInMinutes} min)`);
});
```

### Get a Specific Movie

```typescript
const movieId = '5cd95395de30eff6ebccde5c'; // The Fellowship of the Ring
const movie = await client.movies.get(movieId);

console.log(`Movie: ${movie.name}`);
console.log(`Runtime: ${movie.runtimeInMinutes} minutes`);
console.log(`Budget: $${movie.budgetInMillions}M`);
console.log(`Box Office: $${movie.boxOfficeRevenueInMillions}M`);
console.log(`Academy Awards: ${movie.academyAwardWins} wins, ${movie.academyAwardNominations} nominations`);
```

### List All Quotes

```typescript
const quotes = await client.quotes.list({ limit: 5 });

quotes.docs.forEach(quote => {
  console.log(`"${quote.dialog}"`);
});
```

### Get Quotes from a Movie

```typescript
const movieId = '5cd95395de30eff6ebccde5c';
const quotes = await client.movies.getQuotes(movieId, { limit: 10 });

console.log(`Found ${quotes.total} quotes from this movie`);
quotes.docs.forEach((quote, i) => {
  console.log(`${i + 1}. "${quote.dialog}"`);
});
```

## Advanced Filtering

### Find Award-Winning Movies

```typescript
// QueryOptions
const movies = await client.movies.list({
  greaterThanOrEqual: { academyAwardWins: 5 },
  sort: { field: 'academyAwardWins', direction: 'desc' }
});

movies.docs.forEach(movie => {
  console.log(`${movie.name}: ${movie.academyAwardWins} Oscar wins`);
});
```

### Find High-Budget, Critically Acclaimed Movies

```typescript
// QueryOptions approach
const epicMovies = await client.movies.list({
  greaterThan: { budgetInMillions: 90 },
  greaterThanOrEqual: { 
    academyAwardWins: 5,
    rottenTomatoesScore: 90 
  },
  sort: { field: 'academyAwardWins', direction: 'desc' }
});

epicMovies.docs.forEach(movie => {
  console.log(`${movie.name}:`);
  console.log(`  Budget: $${movie.budgetInMillions}M`);
  console.log(`  Oscars: ${movie.academyAwardWins}`);
  console.log(`  RT Score: ${movie.rottenTomatoesScore}%`);
});
```

```typescript
// FilterBuilder approach - same result
const filter = client.movies
  .createFilter()
  .greaterThan('budgetInMillions', 90)
  .greaterThanOrEqual('academyAwardWins', 5)
  .greaterThanOrEqual('rottenTomatoesScore', 90)
  .sort('academyAwardWins', 'desc')
  .build();

const epicMovies = await client.movies.list(filter);
```

### Find Movies by Name Pattern

```typescript
// Find movies with "Lord" in the name
const lotrMovies = await client.movies.list({
  regex: { name: 'Lord.*' }
});

lotrMovies.docs.forEach(movie => {
  console.log(movie.name);
});
```

### Complex Multi-Filter Query

```typescript
const movies = await client.movies.list({
  greaterThan: { budgetInMillions: 90 },
  lessThan: { runtimeInMinutes: 200 },
  greaterThanOrEqual: { rottenTomatoesScore: 85 },
  exists: ['rottenTomatoesScore'],
  sort: { field: 'budgetInMillions', direction: 'desc' },
  limit: 10
});

movies.docs.forEach(movie => {
  console.log(`${movie.name}: $${movie.budgetInMillions}M, ${movie.runtimeInMinutes}min, ${movie.rottenTomatoesScore}%`);
});
```

## Pagination

### Paginate Through All Quotes

```typescript
let currentPage = 1;
let hasMore = true;
let totalQuotes = 0;

while (hasMore) {
  const quotes = await client.quotes.list({ 
    limit: 100, 
    page: currentPage 
  });

  totalQuotes += quotes.docs.length;
  
  quotes.docs.forEach(quote => {
    console.log(quote.dialog);
  });

  console.log(`Page ${currentPage}/${quotes.pages} (${totalQuotes}/${quotes.total})`);
  
  hasMore = currentPage < quotes.pages;
  currentPage++;
}
```

### Collect All Results

```typescript
async function getAllMovies() {
  const allMovies = [];
  let currentPage = 1;

  // Get first page
  const firstPage = await client.movies.list({ limit: 100, page: 1 });
  allMovies.push(...firstPage.docs);

  // Get remaining pages
  for (let page = 2; page <= firstPage.pages; page++) {
    const result = await client.movies.list({ limit: 100, page });
    allMovies.push(...result.docs);
  }

  return allMovies;
}

const movies = await getAllMovies();
console.log(`Collected ${movies.length} movies`);
```

## Combined Operations

### Get Movie with Quotes

```typescript
const movieId = '5cd95395de30eff6ebccde5c';
const result = await client.movies.getWithQuotes(movieId);

console.log(`Movie: ${result.movie.name}`);
console.log(`Budget: $${result.movie.budgetInMillions}M`);
console.log(`Box Office: $${result.movie.boxOfficeRevenueInMillions}M`);
console.log(`ROI: ${(result.movie.boxOfficeRevenueInMillions / result.movie.budgetInMillions).toFixed(2)}x`);
console.log(`\nQuotes (${result.quotes.total} total):`);

result.quotes.docs.slice(0, 5).forEach((quote, i) => {
  console.log(`${i + 1}. "${quote.dialog}"`);
});
```

### Generate Movie Report

```typescript
async function generateMovieReport(movieId: string) {
  const result = await client.movies.getWithQuotes(movieId, { limit: 10 });
  const { movie, quotes } = result;

  console.log('='.repeat(60));
  console.log(`MOVIE REPORT: ${movie.name}`);
  console.log('='.repeat(60));
  console.log();
  
  console.log('FINANCIAL DATA:');
  console.log(`  Budget: $${movie.budgetInMillions}M`);
  console.log(`  Box Office: $${movie.boxOfficeRevenueInMillions}M`);
  console.log(`  ROI: ${(movie.boxOfficeRevenueInMillions / movie.budgetInMillions).toFixed(2)}x`);
  console.log();
  
  console.log('CRITICAL RECEPTION:');
  console.log(`  Rotten Tomatoes: ${movie.rottenTomatoesScore}%`);
  console.log(`  Academy Award Nominations: ${movie.academyAwardNominations}`);
  console.log(`  Academy Award Wins: ${movie.academyAwardWins}`);
  console.log();
  
  console.log('PRODUCTION:');
  console.log(`  Runtime: ${movie.runtimeInMinutes} minutes`);
  console.log();
  
  console.log(`MEMORABLE QUOTES (${quotes.total} total):`);
  quotes.docs.forEach((quote, i) => {
    console.log(`  ${i + 1}. "${quote.dialog}"`);
  });
  console.log();
  console.log('='.repeat(60));
}

await generateMovieReport('5cd95395de30eff6ebccde5c');
```

## Error Handling

### Basic Error Handling

```typescript
import { LotrApiError, NotFoundError } from 'lotr-sdk';

try {
  const movie = await client.movies.get('invalid-id');
} catch (error) {
  if (error instanceof NotFoundError) {
    console.log('Movie not found');
  } else if (error instanceof LotrApiError) {
    console.error('API error:', error.message);
  } else {
    console.error('Unexpected error:', error);
  }
}
```

### Retry on Rate Limit

```typescript
import { RateLimitError } from 'lotr-sdk';

async function fetchMoviesWithRetry() {
  try {
    return await client.movies.list();
  } catch (error) {
    if (error instanceof RateLimitError) {
      const waitTime = error.retryAfter || 60;
      console.log(`Rate limited. Waiting ${waitTime} seconds...`);
      await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
      return await client.movies.list();
    }
    throw error;
  }
}

const movies = await fetchMoviesWithRetry();
```

### Comprehensive Error Handling

```typescript
import {
  AuthenticationError,
  NotFoundError,
  RateLimitError,
  ValidationError,
  ServerError,
  NetworkError
} from 'lotr-sdk';

async function safeApiCall<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof AuthenticationError) {
      console.error('Authentication failed. Check your API key.');
    } else if (error instanceof NotFoundError) {
      console.error('Resource not found.');
    } else if (error instanceof RateLimitError) {
      console.error(`Rate limited. Retry after ${error.retryAfter}s`);
    } else if (error instanceof ValidationError) {
      console.error('Invalid request:', error.message);
    } else if (error instanceof ServerError) {
      console.error('Server error:', error.statusCode);
    } else if (error instanceof NetworkError) {
      console.error('Network error:', error.message);
    } else {
      console.error('Unexpected error:', error);
    }
    return null;
  }
}

const movies = await safeApiCall(() => client.movies.list());
if (movies) {
  console.log(`Found ${movies.total} movies`);
}
```

## Building Applications

### Movie Search Application

```typescript
interface SearchOptions {
  minBudget?: number;
  maxBudget?: number;
  minAwards?: number;
  minRating?: number;
  namePattern?: string;
}

async function searchMovies(options: SearchOptions) {
  const query: any = {};

  if (options.minBudget) {
    query.greaterThanOrEqual = { 
      ...query.greaterThanOrEqual,
      budgetInMillions: options.minBudget 
    };
  }

  if (options.maxBudget) {
    query.lessThanOrEqual = { 
      ...query.lessThanOrEqual,
      budgetInMillions: options.maxBudget 
    };
  }

  if (options.minAwards) {
    query.greaterThanOrEqual = { 
      ...query.greaterThanOrEqual,
      academyAwardWins: options.minAwards 
    };
  }

  if (options.minRating) {
    query.greaterThanOrEqual = { 
      ...query.greaterThanOrEqual,
      rottenTomatoesScore: options.minRating 
    };
  }

  if (options.namePattern) {
    query.regex = { name: options.namePattern };
  }

  query.sort = { field: 'academyAwardWins', direction: 'desc' };

  return await client.movies.list(query);
}

// Usage
const results = await searchMovies({
  minBudget: 90,
  minAwards: 5,
  minRating: 85,
  namePattern: 'Lord.*'
});

console.log(`Found ${results.total} movies matching criteria`);
```

### Quote Browser

```typescript
class QuoteBrowser {
  private client: LordOfTheRingsClient;
  private currentPage = 1;
  private pageSize = 20;

  constructor(apiKey: string) {
    this.client = new LordOfTheRingsClient({ apiKey });
  }

  async getCurrentPage() {
    return await this.client.quotes.list({
      limit: this.pageSize,
      page: this.currentPage
    });
  }

  async nextPage() {
    const current = await this.getCurrentPage();
    if (this.currentPage < current.pages) {
      this.currentPage++;
      return await this.getCurrentPage();
    }
    return current;
  }

  async previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      return await this.getCurrentPage();
    }
    return await this.getCurrentPage();
  }

  async goToPage(page: number) {
    this.currentPage = page;
    return await this.getCurrentPage();
  }
}

// Usage
const browser = new QuoteBrowser(process.env.LOTR_API_KEY!);
const page1 = await browser.getCurrentPage();
console.log(`Page ${page1.page}/${page1.pages}`);

const page2 = await browser.nextPage();
console.log(`Page ${page2.page}/${page2.pages}`);
```

### Movie Statistics

```typescript
async function calculateMovieStatistics() {
  const movies = await client.movies.list();

  const stats = {
    total: movies.total,
    avgBudget: 0,
    avgBoxOffice: 0,
    avgRuntime: 0,
    avgAwardWins: 0,
    totalBoxOffice: 0,
    totalBudget: 0
  };

  movies.docs.forEach(movie => {
    stats.totalBudget += movie.budgetInMillions;
    stats.totalBoxOffice += movie.boxOfficeRevenueInMillions;
    stats.avgRuntime += movie.runtimeInMinutes;
    stats.avgAwardWins += movie.academyAwardWins;
  });

  stats.avgBudget = stats.totalBudget / movies.total;
  stats.avgBoxOffice = stats.totalBoxOffice / movies.total;
  stats.avgRuntime = stats.avgRuntime / movies.total;
  stats.avgAwardWins = stats.avgAwardWins / movies.total;

  console.log('LOTR Movie Statistics');
  console.log('='.repeat(40));
  console.log(`Total Movies: ${stats.total}`);
  console.log(`Average Budget: $${stats.avgBudget.toFixed(2)}M`);
  console.log(`Average Box Office: $${stats.avgBoxOffice.toFixed(2)}M`);
  console.log(`Average Runtime: ${stats.avgRuntime.toFixed(0)} minutes`);
  console.log(`Average Oscar Wins: ${stats.avgAwardWins.toFixed(1)}`);
  console.log(`Total Box Office: $${stats.totalBoxOffice.toFixed(2)}M`);
  console.log(`Total Budget: $${stats.totalBudget.toFixed(2)}M`);
  console.log(`Overall ROI: ${(stats.totalBoxOffice / stats.totalBudget).toFixed(2)}x`);
}

await calculateMovieStatistics();
```

### Batch Operations

```typescript
async function processQuotesInBatches(
  batchSize: number,
  processor: (quotes: Quote[]) => Promise<void>
) {
  let currentPage = 1;
  let hasMore = true;

  while (hasMore) {
    const result = await client.quotes.list({
      limit: batchSize,
      page: currentPage
    });

    await processor(result.docs);

    hasMore = currentPage < result.pages;
    currentPage++;

    // Add delay to avoid rate limiting
    if (hasMore) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
}

// Usage
await processQuotesInBatches(100, async (quotes) => {
  console.log(`Processing batch of ${quotes.length} quotes...`);
  // Process quotes
  quotes.forEach(quote => {
    // Do something with each quote
  });
});
```
