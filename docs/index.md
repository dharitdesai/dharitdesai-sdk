# Documentation

Complete documentation for the Lord of the Rings SDK.

## Getting Started

New to the SDK? Start here:

1. **[Main README](../README.md)** - Overview, quick start, and authentication
2. **[API Reference](api-reference.md)** - Learn about available methods and types
3. **[Examples](examples.md)** - See real-world usage patterns

## Core Guides

### [API Reference](api-reference.md)

Complete reference for all SDK methods, types, and configuration options.

**Contents:**
- Client Configuration
- Movies API
- Quotes API
- Type Definitions

### [Filtering Guide](filtering.md)

Comprehensive guide to filtering data with both QueryOptions and FilterBuilder APIs.

**Contents:**
- QueryOptions (object-based) approach
- FilterBuilder (fluent) approach
- Filter operations and operators
- Comparison examples
- When to use each approach

### [Pagination](pagination.md)

Everything you need to know about paginating through large result sets.

**Contents:**
- Pagination response structure
- Using limit and page
- Using offset
- Best practices
- Real-world examples

### [Error Handling](error-handling.md)

Understanding and handling errors effectively.

**Contents:**
- Error types and hierarchy
- Error properties
- Catching specific errors
- Retry strategies
- Best practices

### [Examples](examples.md)

Real-world usage examples and patterns.

**Contents:**
- Basic operations
- Advanced filtering
- Pagination patterns
- Combined operations
- Building applications
- Batch processing

## Additional Resources

### [Testing Guide](../TESTING.md)

How to run tests, write new tests, and integrate with CI/CD.

**Contents:**
- Running tests
- Unit vs integration tests
- Troubleshooting
- CI/CD integration
- Known issues

### [Contributing](../CONTRIBUTING.md)

Guidelines for contributing to the SDK.

**Contents:**
- Development setup
- Project structure
- Code style
- Testing requirements
- Pull request process

### [Architecture](../design.md)

Deep dive into the SDK's architecture and design decisions.

**Contents:**
- Core design principles
- Component structure
- Extension points
- Testing strategy
- Security considerations
- Performance optimizations

## Quick Links

### Common Tasks

- [Initialize the client](api-reference.md#client-configuration)
- [List all movies](api-reference.md#list-options-queryoptions--filter-promisepaginatedresponsemovie)
- [Get a specific movie](api-reference.md#getid-string-promisemovie)
- [Filter with QueryOptions](filtering.md#queryoptions-object-based)
- [Filter with FilterBuilder](filtering.md#filterbuilder-fluent-api)
- [Paginate results](pagination.md#using-limit-and-page)
- [Handle errors](error-handling.md#catching-errors)

### API Methods

**Movies:**
- `client.movies.list(options?)` - [Docs](api-reference.md#list-options-queryoptions--filter-promisepaginatedresponsemovie)
- `client.movies.get(id)` - [Docs](api-reference.md#getid-string-promisemovie)
- `client.movies.getQuotes(movieId, options?)` - [Docs](api-reference.md#getquotesmovieid-string-options-queryoptions--filter-promisepaginatedresponsequote)
- `client.movies.getWithQuotes(movieId, options?)` - [Docs](api-reference.md#getwithquotesmovieid-string-options-queryoptions--filter-promise-movie-movie-quotes-paginatedresponsequote-)

**Quotes:**
- `client.quotes.list(options?)` - [Docs](api-reference.md#list-options-queryoptions--filter-promisepaginatedresponsequote-1)
- `client.quotes.get(id)` - [Docs](api-reference.md#getid-string-promisequote)

### Filter Operations

**QueryOptions:**
- [Match filters](filtering.md#match-filters) - Exact matches
- [Comparison filters](filtering.md#comparison-filters) - Greater than, less than, etc.
- [Array filters](filtering.md#array-filters) - Include/exclude lists
- [Regex filters](filtering.md#regex-filters) - Pattern matching
- [Existence checks](filtering.md#existence-checks) - Field exists/not exists

**FilterBuilder:**
- [Method reference](filtering.md#filter-methods) - All available methods
- [Examples](filtering.md#examples) - Common patterns

## Need Help?

- Check the [Examples](examples.md) for common use cases
- Review the [Error Handling Guide](error-handling.md) if you're encountering errors
- See [TESTING.md](../TESTING.md) for troubleshooting test issues
- Open an issue on GitHub for bugs or feature requests

## External Resources

- [The One API Documentation](https://the-one-api.dev/documentation)
- [Sign Up for API Key](https://the-one-api.dev/sign-up)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
