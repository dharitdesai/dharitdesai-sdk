/**
 * Error handling examples for the LOTR SDK
 *
 * Before running:
 * 1. Set your API key: export LOTR_API_KEY="your-api-key-here"
 * 2. Run: ts-node examples/error-handling.ts
 */

import {
  LordOfTheRingsClient,
  AuthenticationError,
  NotFoundError,
  ValidationError,
  RateLimitError,
  ServerError,
  NetworkError,
  LotrApiError,
} from '../src';

async function errorHandlingExamples() {
  console.log('=== LOTR SDK Error Handling Examples ===\n');

  // Example 1: Authentication Error
  console.log('1. Testing authentication error...');
  try {
    const clientWithBadKey = new LordOfTheRingsClient({
      apiKey: 'invalid-key',
    });
    await clientWithBadKey.movies.list();
  } catch (error) {
    if (error instanceof AuthenticationError) {
      console.log('✓ Caught AuthenticationError:', error.message);
      console.log('  Status Code:', error.statusCode);
    }
  }
  console.log();

  // Example 2: Validation Error (invalid config)
  console.log('2. Testing validation error (empty API key)...');
  try {
    new LordOfTheRingsClient({
      apiKey: '',
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      console.log('✓ Caught ValidationError:', error.message);
    }
  }
  console.log();

  // Example 3: Validation Error (invalid URL)
  console.log('3. Testing validation error (invalid base URL)...');
  try {
    new LordOfTheRingsClient({
      apiKey: 'valid-key',
      baseUrl: 'not-a-valid-url',
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      console.log('✓ Caught ValidationError:', error.message);
    }
  }
  console.log();

  // Example 4: Not Found Error
  console.log('4. Testing not found error...');
  try {
    const client = new LordOfTheRingsClient({
      apiKey: process.env.LOTR_API_KEY || 'your-api-key-here',
    });
    await client.movies.get('nonexistent-id-12345');
  } catch (error) {
    if (error instanceof ValidationError) {
      console.log('✓ Caught ValidationError for invalid ID:', error.message);
    } else if (error instanceof NotFoundError) {
      console.log('✓ Caught NotFoundError:', error.message);
    }
  }
  console.log();

  // Example 5: Generic error handling
  console.log('5. Testing generic error handling...');
  try {
    const client = new LordOfTheRingsClient({
      apiKey: process.env.LOTR_API_KEY || 'your-api-key-here',
    });
    const movies = await client.movies.list();
    console.log(`✓ Successfully fetched ${movies.total} movies`);
  } catch (error) {
    if (error instanceof LotrApiError) {
      console.log('API Error:', error.message);
      console.log('Status Code:', error.statusCode);
    } else {
      console.log('Unknown Error:', error);
    }
  }
  console.log();

  // Example 6: Error type checking
  console.log('6. Demonstrating comprehensive error type checking...');
  const client = new LordOfTheRingsClient({
    apiKey: process.env.LOTR_API_KEY || 'your-api-key-here',
  });

  async function safeApiCall() {
    try {
      return await client.movies.list();
    } catch (error) {
      if (error instanceof AuthenticationError) {
        console.log('  Authentication failed. Check your API key.');
        console.log('  Error:', error.message);
      } else if (error instanceof NotFoundError) {
        console.log('  Resource not found.');
        console.log('  Error:', error.message);
      } else if (error instanceof RateLimitError) {
        console.log('  Rate limit exceeded. Please wait before retrying.');
        console.log('  Error:', error.message);
        if (error.retryAfter) {
          console.log(`  Retry after: ${error.retryAfter} seconds`);
        }
      } else if (error instanceof ValidationError) {
        console.log('  Validation error. Check your request parameters.');
        console.log('  Error:', error.message);
        if (error.errors) {
          console.log('  Details:', error.errors);
        }
      } else if (error instanceof ServerError) {
        console.log('  Server error occurred. Please try again later.');
        console.log('  Error:', error.message);
        console.log('  Status:', error.statusCode);
      } else if (error instanceof NetworkError) {
        console.log('  Network error. Check your internet connection.');
        console.log('  Error:', error.message);
        if (error.originalError) {
          console.log('  Original:', error.originalError.message);
        }
      } else if (error instanceof LotrApiError) {
        console.log('  API error occurred.');
        console.log('  Error:', error.message);
      } else {
        console.log('  Unexpected error occurred.');
        console.log('  Error:', error);
      }
      throw error;
    }
  }

  try {
    const result = await safeApiCall();
    console.log(`  ✓ Successfully handled request: ${result.total} movies found`);
  } catch (error) {
    // Error already logged in safeApiCall
  }
  console.log();

  // Example 7: Retry logic demonstration
  console.log('7. The SDK includes automatic retry logic for:');
  console.log('  - Network errors (connection issues)');
  console.log('  - 429 Rate Limit errors');
  console.log('  - 5xx Server errors');
  console.log('  Retries use exponential backoff with jitter');
  console.log();

  console.log('✓ Error handling examples completed!');
}

// Run examples
if (require.main === module) {
  errorHandlingExamples();
}

export { errorHandlingExamples };
