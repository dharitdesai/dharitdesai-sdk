import * as https from 'https';
import * as http from 'http';
import {
  AuthenticationError,
  NetworkError,
  NotFoundError,
  RateLimitError,
  ServerError,
  ValidationError,
} from '../types/errors';
import { retry, RetryConfig, DEFAULT_RETRY_CONFIG } from '../utils/retry';
import { QueryParams } from '../filters/types';

/**
 * HTTP client configuration
 */
export interface HttpClientConfig {
  baseUrl: string;
  apiKey: string;
  timeout?: number;
  retryConfig?: RetryConfig;
}

/**
 * HTTP request options
 */
interface RequestOptions {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  queryParams?: QueryParams;
  body?: any;
}

/**
 * HTTP client for making API requests
 */
export class HttpClient {
  private baseUrl: string;
  private apiKey: string;
  private timeout: number;
  private retryConfig: RetryConfig;

  constructor(config: HttpClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, '');
    this.apiKey = config.apiKey;
    this.timeout = config.timeout || 30000;
    this.retryConfig = config.retryConfig || DEFAULT_RETRY_CONFIG;
  }

  /**
   * Make a GET request
   */
  async get<T>(path: string, queryParams?: QueryParams): Promise<T> {
    return this.request<T>({
      method: 'GET',
      path,
      queryParams,
    });
  }

  /**
   * Make a POST request
   */
  async post<T>(path: string, body: any, queryParams?: QueryParams): Promise<T> {
    return this.request<T>({
      method: 'POST',
      path,
      queryParams,
      body,
    });
  }

  /**
   * Make a PUT request
   */
  async put<T>(path: string, body: any, queryParams?: QueryParams): Promise<T> {
    return this.request<T>({
      method: 'PUT',
      path,
      queryParams,
      body,
    });
  }

  /**
   * Make a DELETE request
   */
  async delete<T>(path: string, queryParams?: QueryParams): Promise<T> {
    return this.request<T>({
      method: 'DELETE',
      path,
      queryParams,
    });
  }

  /**
   * Make an HTTP request with retry logic
   */
  private async request<T>(options: RequestOptions): Promise<T> {
    return retry(
      () => this.executeRequest<T>(options),
      this.retryConfig
    );
  }

  /**
   * Execute a single HTTP request
   */
  private async executeRequest<T>(options: RequestOptions): Promise<T> {
    const url = this.buildUrl(options.path, options.queryParams);
    const urlObj = new URL(url);

    return new Promise((resolve, reject) => {
      const requestOptions: https.RequestOptions = {
        hostname: urlObj.hostname,
        port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
        path: urlObj.pathname + urlObj.search,
        method: options.method,
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        timeout: this.timeout,
      };

      const protocol = urlObj.protocol === 'https:' ? https : http;
      const req = protocol.request(requestOptions, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          try {
            const statusCode = res.statusCode || 500;

            if (statusCode >= 200 && statusCode < 300) {
              const parsed = data ? JSON.parse(data) : {};
              resolve(parsed as T);
            } else {
              reject(this.handleErrorResponse(statusCode, data));
            }
          } catch (error: any) {
            reject(new NetworkError('Failed to parse response', error));
          }
        });
      });

      req.on('error', (error: Error) => {
        reject(new NetworkError('Network request failed', error));
      });

      req.on('timeout', () => {
        req.destroy();
        reject(new NetworkError(`Request timeout after ${this.timeout}ms`));
      });

      if (options.body) {
        req.write(JSON.stringify(options.body));
      }

      req.end();
    });
  }

  /**
   * Build full URL with query parameters
   */
  private buildUrl(path: string, queryParams?: QueryParams): string {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    let url = `${this.baseUrl}${cleanPath}`;

    if (queryParams && Object.keys(queryParams).length > 0) {
      const queryString = Object.entries(queryParams)
        .map(([key, value]) => {
          // If value is empty, just use the key (for comparison operators like budgetInMillions>90)
          if (value === '' || value === null || value === undefined) {
            return encodeURIComponent(key);
          }
          // Special handling for sort parameter - don't encode the colon
          if (key === 'sort') {
            return `sort=${String(value)}`;
          }
          return `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`;
        })
        .join('&');
      url += `?${queryString}`;
    }

    return url;
  }

  /**
   * Handle error responses
   */
  private handleErrorResponse(statusCode: number, body: string): Error {
    let message = 'An error occurred';

    try {
      const parsed = JSON.parse(body);
      message = parsed.message || parsed.error || message;
    } catch {
      message = body || message;
    }

    switch (statusCode) {
      case 401:
        return new AuthenticationError(message);
      case 404:
        return new NotFoundError('Resource', undefined);
      case 429:
        return new RateLimitError(message);
      case 400:
        return new ValidationError(message);
      default:
        if (statusCode >= 500) {
          return new ServerError(message, statusCode);
        }
        return new ServerError(message, statusCode);
    }
  }
}
