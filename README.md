# Lord of the Rings SDK

A production-ready TypeScript SDK for [The One API](https://the-one-api.dev) - the official API for Lord of the Rings data.

## Features

✨ **Type-Safe** - Full TypeScript support with comprehensive type definitions  
🔄 **Automatic Retries** - Built-in retry logic with exponential backoff  
🎯 **Dual Filter API** - Choose between fluent FilterBuilder or object-based QueryOptions  
📄 **Pagination** - Easy pagination with limit, page, and offset support  
🛡️ **Error Handling** - Detailed error types for better error management  
🚀 **Production Ready** - Includes validation, timeouts, and proper HTTP handling  
📦 **Zero Dependencies** - Uses only Node.js built-in modules  
🧪 **Well Tested** - 157 tests with comprehensive coverage  

## Quick Start

```typescript
import { LordOfTheRingsClient } from 'lotr-sdk';

// Initialize the client
const client = new LordOfTheRingsClient({
  apiKey: 'your-api-key-here'
});

// Get all movies
const movies = await client.movies.list();
console.log(`Found ${movies.total} movies`);

// Get a specific movie
const movie = await client.movies.get('5cd95395de30eff6ebccde5c');
console.log(`Movie: ${movie.name}`);

// Filter movies (QueryOptions approach)
const epicMovies = await client.movies.list({
  greaterThan: { budgetInMillions: 90 },
  sort: { field: 'name', direction: 'asc' },
  limit: 10
});

// Or use FilterBuilder (fluent API)
const filter = client.movies
  .createFilter()
  .greaterThan('budgetInMillions', 90)
  .sort('name', 'asc')
  .limit(10)
  .build();
const movies = await client.movies.list(filter);
```

## Authentication

Get your API key at [https://the-one-api.dev/sign-up](https://the-one-api.dev/sign-up).

```bash
export LOTR_API_KEY="your-api-key-here"
```

```typescript
const client = new LordOfTheRingsClient({
  apiKey: process.env.LOTR_API_KEY!
});
```

## Documentation

📚 **[Full Documentation Index](docs/index.md)** - Complete documentation navigation

### Core Documentation

- **[API Reference](docs/api-reference.md)** - Complete API documentation for all methods and types
- **[Filtering Guide](docs/filtering.md)** - Detailed guide on QueryOptions and FilterBuilder APIs
- **[Pagination](docs/pagination.md)** - Pagination patterns and best practices
- **[Error Handling](docs/error-handling.md)** - Error types and handling strategies
- **[Examples](docs/examples.md)** - Real-world usage examples and patterns

### Additional Resources

- **[Testing Guide](TESTING.md)** - Running tests, CI/CD integration, troubleshooting
- **[Contributing](CONTRIBUTING.md)** - Development setup, project structure, contribution guidelines
- **[Architecture](design.md)** - Design principles, component structure, extension points

## Key Capabilities

### Movies API

```typescript
// List all movies
const movies = await client.movies.list();

// Get specific movie
const movie = await client.movies.get(movieId);

// Get quotes from a movie
const quotes = await client.movies.getQuotes(movieId);

// Get movie with quotes in one call
const result = await client.movies.getWithQuotes(movieId);
```

### Quotes API

```typescript
// List all quotes
const quotes = await client.quotes.list();

// Get specific quote
const quote = await client.quotes.get(quoteId);

// Filter quotes
const filtered = await client.quotes.list({
  match: { movie: movieId },
  limit: 10
});
```

### Filtering

Two powerful ways to filter data - choose your style:

```typescript
// QueryOptions - concise object syntax
const movies = await client.movies.list({
  greaterThan: { budgetInMillions: 90 },
  lessThan: { runtimeInMinutes: 200 },
  sort: { field: 'name', direction: 'asc' },
  limit: 10
});

// FilterBuilder - fluent chainable API
const filter = client.movies
  .createFilter()
  .greaterThan('budgetInMillions', 90)
  .lessThan('runtimeInMinutes', 200)
  .sort('name', 'asc')
  .limit(10)
  .build();
```

See the [Filtering Guide](docs/filtering.md) for complete documentation.

### Error Handling

```typescript
import { 
  AuthenticationError, 
  NotFoundError, 
  RateLimitError 
} from 'lotr-sdk';

try {
  const movies = await client.movies.list();
} catch (error) {
  if (error instanceof AuthenticationError) {
    console.error('Invalid API key');
  } else if (error instanceof NotFoundError) {
    console.error('Resource not found');
  } else if (error instanceof RateLimitError) {
    console.log(`Retry after ${error.retryAfter} seconds`);
  }
}
```

See the [Error Handling Guide](docs/error-handling.md) for all error types and strategies.

## Testing

```bash
# Run all tests
npm test

# Run unit tests only (no API key needed)
npm run test:unit

# Run integration tests (requires API key)
export LOTR_API_KEY="your-api-key-here"
npm run test:integration
```

**Test Coverage:**
- 133 unit tests - Core functionality, no API calls
- 24 integration tests - Real API verification
- High coverage across filters, validation, retry logic, error handling

See [TESTING.md](TESTING.md) for detailed testing documentation.

## Running the Demo

```bash
# Set your API key
export LOTR_API_KEY="your-api-key-here"

# Install dependencies
npm install

# Build the SDK
npm run build

# Run the demo
npm run demo
```

## Contributing

We welcome contributions! See [CONTRIBUTING.md](CONTRIBUTING.md) for:
- Development setup
- Project structure
- Code style and conventions
- Testing requirements
- Submitting pull requests

Quick start for contributors:

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/DharitDesai-SDK.git
cd DharitDesai-SDK

# Install dependencies
npm install

# Run tests
npm test

# Build the project
npm run build
```

## Resources

- [The One API Documentation](https://the-one-api.dev/documentation)
- [Sign Up for API Key](https://the-one-api.dev/sign-up)
- [Lord of the Rings Wiki](https://lotr.fandom.com/)

## Support

For issues, questions, or contributions, please open an issue on GitHub.

## License

MIT

---

Made with ⚔️ by Dharit Desai
