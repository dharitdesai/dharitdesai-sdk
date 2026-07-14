import { HttpClient, HttpClientConfig } from './http/client';
import { MovieResource } from './resources/movie';
import { QuoteResource } from './resources/quote';
import { validateApiKey, validateUrl } from './utils/validation';
import { ValidationError } from './types/errors';
import { RetryConfig } from './utils/retry';

/**
 * Configuration options for the LOTR SDK client
 */
export interface ClientConfig {
  /**
   * API key for authentication (required)
   */
  apiKey: string;

  /**
   * Base URL for the API (optional, defaults to official API)
   */
  baseUrl?: string;

  /**
   * Request timeout in milliseconds (optional, defaults to 30000)
   */
  timeout?: number;

  /**
   * Retry configuration (optional)
   */
  retryConfig?: RetryConfig;
}

/**
 * Main SDK client for The Lord of the Rings API
 *
 * @example
 * ```typescript
 * const client = new LordOfTheRingsClient({
 *   apiKey: 'your-api-key-here'
 * });
 *
 * const movies = await client.movies.list();
 * const movie = await client.movies.get('movie-id');
 * const quotes = await client.quotes.list();
 * ```
 */
export class LordOfTheRingsClient {
  private httpClient: HttpClient;

  /**
   * Movie resource accessor
   */
  public readonly movies: MovieResource;

  /**
   * Quote resource accessor
   */
  public readonly quotes: QuoteResource;

  constructor(config: ClientConfig) {
    this.validateConfig(config);

    const httpConfig: HttpClientConfig = {
      apiKey: config.apiKey,
      baseUrl: config.baseUrl || 'https://the-one-api.dev/v2',
      timeout: config.timeout,
      retryConfig: config.retryConfig,
    };

    this.httpClient = new HttpClient(httpConfig);
    this.movies = new MovieResource(this.httpClient);
    this.quotes = new QuoteResource(this.httpClient);
  }

  /**
   * Validate client configuration
   */
  private validateConfig(config: ClientConfig): void {
    if (!validateApiKey(config.apiKey)) {
      throw new ValidationError(
        'Invalid API key. Please provide a valid API key.'
      );
    }

    if (config.baseUrl && !validateUrl(config.baseUrl)) {
      throw new ValidationError(
        'Invalid base URL. Please provide a valid URL.'
      );
    }

    if (config.timeout !== undefined && config.timeout < 0) {
      throw new ValidationError(
        'Timeout must be a positive number.'
      );
    }
  }
}
