# Pagination

Guide to paginating through large result sets.

## Table of Contents

- [Pagination Response](#pagination-response)
- [Using Limit and Page](#using-limit-and-page)
- [Using Offset](#using-offset)
- [Pagination Examples](#pagination-examples)

## Pagination Response

All list methods return a `PaginatedResponse` object:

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

## Using Limit and Page

The most common pagination approach uses `limit` (items per page) and `page` (page number).

### QueryOptions

```typescript
// Get first page with 10 items
const page1 = await client.quotes.list({ limit: 10, page: 1 });

// Get second page
const page2 = await client.quotes.list({ limit: 10, page: 2 });

// Access pagination info
console.log(`Page ${page1.page} of ${page1.pages}`);
console.log(`Showing ${page1.docs.length} of ${page1.total} total quotes`);
```

### FilterBuilder

```typescript
// Get first page with 10 items
const page1 = await client.quotes.list(
  client.quotes.createFilter().limit(10).page(1).build()
);

// Get second page
const page2 = await client.quotes.list(
  client.quotes.createFilter().limit(10).page(2).build()
);
```

## Using Offset

Alternative approach using `offset` for more control over positioning.

### QueryOptions

```typescript
// Skip first 20 items, get next 10
const quotes = await client.quotes.list({ 
  limit: 10, 
  offset: 20 
});
```

### FilterBuilder

```typescript
// Skip first 20 items, get next 10
const quotes = await client.quotes.list(
  client.quotes.createFilter().limit(10).offset(20).build()
);
```

## Pagination Examples

### Paginate Through All Results

```typescript
// QueryOptions approach
let currentPage = 1;
let hasMore = true;

while (hasMore) {
  const result = await client.quotes.list({ 
    limit: 100, 
    page: currentPage 
  });

  // Process items
  result.docs.forEach(quote => {
    console.log(quote.dialog);
  });

  hasMore = currentPage < result.pages;
  currentPage++;
}
```

```typescript
// FilterBuilder approach
let currentPage = 1;
let hasMore = true;

while (hasMore) {
  const filter = client.quotes
    .createFilter()
    .limit(100)
    .page(currentPage)
    .build();

  const result = await client.quotes.list(filter);

  // Process items
  result.docs.forEach(quote => {
    console.log(quote.dialog);
  });

  hasMore = currentPage < result.pages;
  currentPage++;
}
```

### Collect All Results

```typescript
async function getAllMovies() {
  const allMovies = [];
  let currentPage = 1;
  let totalPages = 1;

  while (currentPage <= totalPages) {
    const result = await client.movies.list({
      limit: 100,
      page: currentPage
    });

    allMovies.push(...result.docs);
    totalPages = result.pages;
    currentPage++;
  }

  return allMovies;
}

const movies = await getAllMovies();
console.log(`Collected ${movies.length} movies`);
```

### Paginate with Filtering

Combine pagination with filters to paginate filtered results.

```typescript
// QueryOptions
let currentPage = 1;
let hasMore = true;

while (hasMore) {
  const result = await client.movies.list({
    greaterThan: { budgetInMillions: 90 },
    sort: { field: 'name', direction: 'asc' },
    limit: 10,
    page: currentPage
  });

  result.docs.forEach(movie => {
    console.log(`${movie.name}: $${movie.budgetInMillions}M`);
  });

  hasMore = currentPage < result.pages;
  currentPage++;
}
```

```typescript
// FilterBuilder
let currentPage = 1;
let hasMore = true;

while (hasMore) {
  const filter = client.movies
    .createFilter()
    .greaterThan('budgetInMillions', 90)
    .sort('name', 'asc')
    .limit(10)
    .page(currentPage)
    .build();

  const result = await client.movies.list(filter);

  result.docs.forEach(movie => {
    console.log(`${movie.name}: $${movie.budgetInMillions}M`);
  });

  hasMore = currentPage < result.pages;
  currentPage++;
}
```

### Using Offset for Custom Navigation

```typescript
// Skip to specific position
const itemsPerPage = 10;
const targetItem = 47; // Want to see item 47

const offset = Math.floor(targetItem / itemsPerPage) * itemsPerPage;

const result = await client.quotes.list({
  limit: itemsPerPage,
  offset: offset
});

console.log(`Showing items ${offset + 1} to ${offset + result.docs.length}`);
```

### Progress Tracking

```typescript
async function fetchAllWithProgress() {
  const allMovies = [];
  let currentPage = 1;

  // Get first page to know total
  const firstPage = await client.movies.list({ limit: 100, page: 1 });
  allMovies.push(...firstPage.docs);

  console.log(`Total pages: ${firstPage.pages}`);
  console.log(`Total movies: ${firstPage.total}`);

  // Fetch remaining pages
  for (let page = 2; page <= firstPage.pages; page++) {
    const result = await client.movies.list({ limit: 100, page });
    allMovies.push(...result.docs);
    
    const progress = (page / firstPage.pages * 100).toFixed(1);
    console.log(`Progress: ${progress}% (${allMovies.length}/${firstPage.total})`);
  }

  return allMovies;
}

const movies = await fetchAllWithProgress();
```

## Best Practices

### Choose Appropriate Page Sizes

```typescript
// Small page size for UI display
const uiResults = await client.movies.list({ limit: 10, page: 1 });

// Larger page size for batch processing
const batchResults = await client.movies.list({ limit: 100, page: 1 });

// Don't use excessively large page sizes
// The API may have limits on max page size
```

### Handle Empty Results

```typescript
const result = await client.quotes.list({ limit: 10, page: 99999 });

if (result.docs.length === 0) {
  console.log('No results on this page');
} else {
  console.log(`Found ${result.docs.length} results`);
}
```

### Cache Total Count

If you're paginating and need the total count multiple times, cache it:

```typescript
// First request
const firstPage = await client.movies.list({ limit: 10, page: 1 });
const totalCount = firstPage.total;
const totalPages = firstPage.pages;

// Subsequent requests don't need to recalculate
for (let page = 2; page <= totalPages; page++) {
  const result = await client.movies.list({ limit: 10, page });
  console.log(`Page ${page}/${totalPages} (${totalCount} total movies)`);
}
```

### Combine with Sorting

Always use consistent sorting when paginating to ensure stable page boundaries:

```typescript
// Good - consistent sort order
const page1 = await client.movies.list({
  sort: { field: 'name', direction: 'asc' },
  limit: 10,
  page: 1
});

const page2 = await client.movies.list({
  sort: { field: 'name', direction: 'asc' },
  limit: 10,
  page: 2
});

// Bad - no sort, results may be inconsistent across pages
const page1 = await client.movies.list({ limit: 10, page: 1 });
const page2 = await client.movies.list({ limit: 10, page: 2 });
```
