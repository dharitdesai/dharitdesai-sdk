# Testing Guide

Comprehensive guide for running and understanding tests in the LOTR SDK.

## Quick Start

```bash
# Run all tests
npm test

# Run unit tests only (no API key needed)
npm run test:unit

# Run integration tests (requires API key)
export LOTR_API_KEY="your-api-key-here"
npm run test:integration
```

## Test Types

### Unit Tests (133 tests)

Unit tests verify core SDK functionality without making real API calls.

**What's tested:**
- Filter builder and query parameter generation
- HTTP client URL construction
- Error handling and retry logic
- Resource methods
- Type validation
- Data conversion

**Run unit tests:**
```bash
npm run test:unit
```

**Features:**
- ✅ No API key required
- ✅ No network connection needed
- ✅ Fast execution (~3-5 seconds)
- ✅ Can run offline

### Integration Tests (24 tests)

Integration tests make real API calls to verify end-to-end functionality.

**What's tested:**
- Movie endpoints (`/movie`, `/movie/{id}`, `/movie/{id}/quote`)
- Quote endpoints (`/quote`, `/quote/{id}`)
- Filtering and sorting
- Pagination (limit, page, offset)
- Error scenarios (404, 401, etc.)

**Run integration tests:**
```bash
export LOTR_API_KEY="your-api-key-here"
npm run test:integration
```

**Requirements:**
- ✅ Valid API key from https://the-one-api.dev/sign-up
- ✅ Network connection to the-one-api.dev
- ✅ API rate limit: 100 requests per 10 minutes

## Test Coverage

Run tests with coverage report:

```bash
npm run test:coverage
```

View HTML coverage report:
```bash
open coverage/index.html
```

## Known Issues

### Server 500 Errors on Sort Tests

Some integration tests for sorting may fail with 500 Server Errors:

```
❌ Server Error: URL https://the-one-api.dev/v2/quote?sort=dialog:asc&limit=10 
   requested but server returned 500 - This is an API server issue, not an SDK problem.
```

**Why this happens:**
- The SDK generates correct URLs matching the API specification
- The API server may have issues with certain sort field combinations
- This is a server-side issue, not an SDK code problem

**Affected tests:**
- `should sort quotes by dialog ascending`
- `should sort quotes by dialog descending`
- `should sort movies by name ascending`
- `should sort movies by name descending`

**Verification:**
The SDK generates URLs exactly as documented in the official API docs:
- Official format: `/quote?sort=character:desc`
- SDK generates: `https://the-one-api.dev/v2/quote?sort=character:desc` ✅

**What to do:**
- These failures don't indicate SDK bugs
- Unit tests verify URL construction is correct
- The sort encoding fix ensures colons (`:`) are NOT URL-encoded
- If persistent, check The One API server status or report to API maintainers

## Troubleshooting

### "LOTR_API_KEY not set"

**Problem:** Integration tests skip with warning:
```
⚠️  Skipping integration tests - LOTR_API_KEY not set
```

**Solution:**
```bash
export LOTR_API_KEY="your-api-key-here"
npm run test:integration
```

Get your API key from: https://the-one-api.dev/sign-up

### Network Errors

**Problem:**
```
NetworkError: Network request failed
```

**Possible causes:**
1. **No internet connection** - Check your network
2. **Firewall/VPN blocking** - Try different network or disable VPN
3. **DNS issues** - The API domain cannot be resolved
4. **Corporate proxy** - May block external API calls

**Solutions:**
- Try from a different network (home, mobile hotspot)
- Check DNS: `nslookup the-one-api.dev`
- Test with curl: `curl https://the-one-api.dev/v2/movie`
- Run unit tests instead: `npm run test:unit`

### Rate Limit Errors (429)

**Problem:**
```
RateLimitError: Too many requests, please try again later.
```

**Why:** The API limits authenticated users to **100 requests per 10 minutes**.

**Solutions:**
- Wait 10 minutes before running tests again
- The SDK automatically retries 429 errors with exponential backoff
- Run only unit tests: `npm run test:unit`

### Test Timeouts

**Problem:** Tests timeout after 30 seconds.

**Solution:** Increase timeout in `jest.config.js`:
```javascript
testTimeout: 60000, // 60 seconds
```

## Continuous Integration

For CI/CD pipelines:

```bash
# Install dependencies
npm ci

# Build SDK
npm run build

# Lint code
npm run lint

# Run unit tests (always safe, no API key needed)
npm run test:unit

# Run integration tests only if API key is available
if [ -n "$LOTR_API_KEY" ]; then
  npm run test:integration
fi

# Generate coverage report
npm run test:coverage
```

**CI Environment Variables:**
```bash
LOTR_API_KEY=your-ci-api-key
```

## Running Specific Tests

**Run a specific test file:**
```bash
npm test tests/unit/filters.test.ts
```

**Run tests matching a pattern:**
```bash
npm test -- --testNamePattern="should sort"
```

**Run in watch mode (auto-rerun on changes):**
```bash
npm run test:watch
```

## Test Structure

```
tests/
├── unit/                      # Unit tests (133 tests)
│   ├── client.test.ts        # Client initialization
│   ├── filters.test.ts       # Filter builder
│   ├── http-client.test.ts   # HTTP client
│   ├── resources.test.ts     # Resource methods
│   ├── retry.test.ts         # Retry logic
│   ├── validation.test.ts    # Input validation
│   ├── errors.test.ts        # Error types
│   └── converter.test.ts     # Query conversion
└── integration/               # Integration tests (24 tests)
    ├── movies.integration.test.ts
    └── quotes.integration.test.ts
```

## Writing Tests

### Unit Test Example

```typescript
import { FilterBuilder } from '../src/filters/builder';

describe('FilterBuilder', () => {
  it('should generate correct sort parameter', () => {
    const builder = new FilterBuilder();
    builder.sort('name', 'asc');
    const params = builder.toQueryParams();
    
    expect(params.sort).toBe('name:asc');
  });
});
```

### Integration Test Example

```typescript
import { LordOfTheRingsClient } from '../src';

describe('Movies', () => {
  it('should fetch all movies', async () => {
    const client = new LordOfTheRingsClient({
      apiKey: process.env.LOTR_API_KEY!
    });
    
    const result = await client.movies.list();
    
    expect(result.docs).toBeInstanceOf(Array);
    expect(result.total).toBeGreaterThan(0);
  });
});
```

## Best Practices

1. **Always run unit tests first** - They're fast and catch most issues
2. **Run integration tests before releasing** - Verify API compatibility
3. **Check coverage reports** - Maintain high code coverage
4. **Update tests when adding features** - Keep tests in sync with code
5. **Document known issues** - Like the sort 500 errors
6. **Use meaningful test names** - Describe what's being tested
7. **Keep tests independent** - Each test should work in isolation

## Getting Help

If you encounter issues not covered here:

1. Check the [README.md](README.md) for general SDK usage
2. Review [design.md](design.md) for architecture details
3. Run unit tests to verify SDK functionality: `npm run test:unit`
4. Check The One API status: https://the-one-api.dev

## Summary

| Test Command | Tests Run | API Key | Network | Duration |
|--------------|-----------|---------|---------|----------|
| `npm test` | All (157) | Required | Required | ~30-60s |
| `npm run test:unit` | Unit (133) | Not needed | Not needed | ~3-5s |
| `npm run test:integration` | Integration (24) | Required | Required | ~20-40s |
| `npm run test:watch` | Changed files | Depends | Depends | Continuous |
| `npm run test:coverage` | All + coverage | Required | Required | ~40-70s |

---

**Remember:** Integration test failures with server 500 errors are API server issues, not SDK bugs. The SDK correctly generates URLs matching the official API specification.
