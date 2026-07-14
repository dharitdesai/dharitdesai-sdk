# Error Handling

Guide to handling errors when using the Lord of the Rings SDK.

## Table of Contents

- [Error Types](#error-types)
- [Error Hierarchy](#error-hierarchy)
- [Catching Errors](#catching-errors)
- [Error Properties](#error-properties)
- [Best Practices](#best-practices)

## Error Types

The SDK provides specific error types for different scenarios:

| Error Type | Status Code | Description |
|------------|-------------|-------------|
| `AuthenticationError` | 401 | Invalid or missing API key |
| `NotFoundError` | 404 | Resource not found |
| `RateLimitError` | 429 | Rate limit exceeded |
| `ValidationError` | 400 | Invalid request parameters |
| `ServerError` | 5xx | Server-side error |
| `NetworkError` | - | Network connectivity issue |
| `LotrApiError` | - | Base error class |

## Error Hierarchy

All errors extend from `LotrApiError`:

```
LotrApiError (base class)
├── AuthenticationError (401)
├── NotFoundError (404)
├── RateLimitError (429)
├── ValidationError (400)
├── ServerError (5xx)
└── NetworkError (network issues)
```

## Catching Errors

### Basic Error Handling

```typescript
import { LordOfTheRingsClient } from 'lotr-sdk';

const client = new LordOfTheRingsClient({
  apiKey: process.env.LOTR_API_KEY!
});

try {
  const movies = await client.movies.list();
} catch (error) {
  console.error('Failed to fetch movies:', error.message);
}
```

### Specific Error Types

```typescript
import {
  LotrApiError,
  AuthenticationError,
  NotFoundError,
  RateLimitError,
  ValidationError,
  ServerError,
  NetworkError
} from 'lotr-sdk';

try {
  const movies = await client.movies.list();
} catch (error) {
  if (error instanceof AuthenticationError) {
    console.error('Invalid API key');
  } else if (error instanceof NotFoundError) {
    console.error('Resource not found');
  } else if (error instanceof RateLimitError) {
    console.error('Rate limit exceeded');
    if (error.retryAfter) {
      console.log(`Retry after ${error.retryAfter} seconds`);
    }
  } else if (error instanceof ValidationError) {
    console.error('Validation failed:', error.message);
  } else if (error instanceof ServerError) {
    console.error('Server error:', error.statusCode);
  } else if (error instanceof NetworkError) {
    console.error('Network error:', error.message);
  } else if (error instanceof LotrApiError) {
    console.error('API error:', error.message);
  }
}
```

## Error Properties

### LotrApiError (Base Class)

All errors include these properties:

```typescript
class LotrApiError extends Error {
  message: string;      // Error message
  statusCode?: number;  // HTTP status code (if applicable)
  details?: any;        // Additional error details
}
```

### AuthenticationError

```typescript
class AuthenticationError extends LotrApiError {
  statusCode: 401;
}
```

**Common Causes:**
- Missing API key
- Invalid API key
- Expired API key

**How to Fix:**
```typescript
// Check your API key
const client = new LordOfTheRingsClient({
  apiKey: process.env.LOTR_API_KEY!
});

// Verify the key is set
if (!process.env.LOTR_API_KEY) {
  throw new Error('LOTR_API_KEY environment variable not set');
}
```

### NotFoundError

```typescript
class NotFoundError extends LotrApiError {
  statusCode: 404;
}
```

**Common Causes:**
- Invalid resource ID
- Resource doesn't exist
- Typo in endpoint

**How to Handle:**
```typescript
try {
  const movie = await client.movies.get('invalid-id');
} catch (error) {
  if (error instanceof NotFoundError) {
    console.log('Movie not found');
    // Handle gracefully - show error to user, use default, etc.
  }
}
```

### RateLimitError

```typescript
class RateLimitError extends LotrApiError {
  statusCode: 429;
  retryAfter?: number;  // Seconds until retry allowed
}
```

**How to Handle:**
```typescript
try {
  const movies = await client.movies.list();
} catch (error) {
  if (error instanceof RateLimitError) {
    const waitTime = error.retryAfter || 60;
    console.log(`Rate limited. Retry after ${waitTime} seconds`);
    
    // Wait and retry
    await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
    const movies = await client.movies.list();
  }
}
```

### ValidationError

```typescript
class ValidationError extends LotrApiError {
  statusCode: 400;
}
```

**Common Causes:**
- Invalid filter parameters
- Invalid pagination values
- Malformed request

**How to Handle:**
```typescript
try {
  const movies = await client.movies.list({
    limit: -1  // Invalid
  });
} catch (error) {
  if (error instanceof ValidationError) {
    console.error('Invalid request:', error.message);
    // Fix the parameters and retry
  }
}
```

### ServerError

```typescript
class ServerError extends LotrApiError {
  statusCode: number;  // 500-599
}
```

**How to Handle:**
```typescript
try {
  const movies = await client.movies.list();
} catch (error) {
  if (error instanceof ServerError) {
    console.error(`Server error (${error.statusCode}):`, error.message);
    // Log, alert monitoring, retry with backoff
  }
}
```

### NetworkError

```typescript
class NetworkError extends LotrApiError {
  // No statusCode - network level failure
}
```

**Common Causes:**
- No internet connection
- DNS resolution failure
- Connection timeout
- SSL/TLS errors

**How to Handle:**
```typescript
try {
  const movies = await client.movies.list();
} catch (error) {
  if (error instanceof NetworkError) {
    console.error('Network error:', error.message);
    // Check internet connection, retry with exponential backoff
  }
}
```

## Best Practices

### 1. Always Handle Authentication Errors

```typescript
const client = new LordOfTheRingsClient({
  apiKey: process.env.LOTR_API_KEY!
});

try {
  const movies = await client.movies.list();
} catch (error) {
  if (error instanceof AuthenticationError) {
    console.error('Authentication failed. Please check your API key.');
    process.exit(1);
  }
  throw error;
}
```

### 2. Implement Retry Logic for Rate Limits

```typescript
async function fetchWithRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 3
): Promise<T> {
  let lastError;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      if (error instanceof RateLimitError) {
        const waitTime = error.retryAfter || 60;
        console.log(`Rate limited. Waiting ${waitTime}s before retry ${i + 1}/${maxRetries}`);
        await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
        continue;
      }
      
      // Don't retry other errors
      throw error;
    }
  }
  
  throw lastError;
}

// Usage
const movies = await fetchWithRetry(() => client.movies.list());
```

### 3. Log Errors for Debugging

```typescript
try {
  const movies = await client.movies.list();
} catch (error) {
  // Log full error for debugging
  console.error('Error details:', {
    message: error.message,
    statusCode: error.statusCode,
    details: error.details,
    stack: error.stack
  });
  
  // Show user-friendly message
  if (error instanceof LotrApiError) {
    console.log('Failed to fetch movies. Please try again later.');
  }
}
```

### 4. Handle Not Found Gracefully

```typescript
async function getMovieSafe(id: string) {
  try {
    return await client.movies.get(id);
  } catch (error) {
    if (error instanceof NotFoundError) {
      return null; // Return null instead of throwing
    }
    throw error; // Re-throw other errors
  }
}

const movie = await getMovieSafe('some-id');
if (!movie) {
  console.log('Movie not found');
}
```

### 5. Validate Input Before API Calls

```typescript
function validateMovieId(id: string): void {
  if (!id || id.length !== 24) {
    throw new ValidationError('Invalid movie ID format');
  }
}

try {
  validateMovieId(movieId);
  const movie = await client.movies.get(movieId);
} catch (error) {
  if (error instanceof ValidationError) {
    console.error('Validation error:', error.message);
  }
}
```

### 6. Use Type Guards

```typescript
function isRetryableError(error: unknown): boolean {
  return error instanceof RateLimitError || 
         error instanceof NetworkError ||
         (error instanceof ServerError && error.statusCode >= 500);
}

try {
  const movies = await client.movies.list();
} catch (error) {
  if (isRetryableError(error)) {
    console.log('Retrying...');
    // Implement retry logic
  } else {
    console.error('Non-retryable error:', error);
  }
}
```

### 7. Create a Wrapper Function

```typescript
async function apiCall<T>(
  fn: () => Promise<T>,
  errorContext: string
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof AuthenticationError) {
      console.error(`${errorContext}: Authentication failed`);
      throw error;
    } else if (error instanceof RateLimitError) {
      console.error(`${errorContext}: Rate limited`);
      throw error;
    } else if (error instanceof NotFoundError) {
      console.error(`${errorContext}: Resource not found`);
      throw error;
    } else if (error instanceof NetworkError) {
      console.error(`${errorContext}: Network error`);
      throw error;
    } else {
      console.error(`${errorContext}: Unexpected error`, error);
      throw error;
    }
  }
}

// Usage
const movies = await apiCall(
  () => client.movies.list(),
  'Fetching movies'
);
```

## Automatic Retries

The SDK includes automatic retry logic with exponential backoff for transient errors:

```typescript
const client = new LordOfTheRingsClient({
  apiKey: process.env.LOTR_API_KEY!,
  retryConfig: {
    maxRetries: 3,           // Max retry attempts
    initialDelay: 1000,      // Start with 1s delay
    maxDelay: 30000,         // Cap at 30s delay
    backoffMultiplier: 2     // Double delay each retry
  }
});
```

**Retried automatically:**
- Network errors (connection failures, timeouts)
- Server errors (5xx status codes)
- Rate limit errors (429 with Retry-After header)

**Not retried:**
- Authentication errors (401)
- Not found errors (404)
- Validation errors (400)
