/**
 * Validate API key format
 */
export function validateApiKey(apiKey: string): boolean {
  if (!apiKey || typeof apiKey !== 'string') {
    return false;
  }
  return apiKey.trim().length > 0;
}

/**
 * Validate resource ID
 */
export function validateId(id: string): boolean {
  if (!id || typeof id !== 'string') {
    return false;
  }
  // IDs should be non-empty strings
  return id.trim().length > 0;
}

/**
 * Validate URL
 */
export function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Sanitize filter value to prevent injection
 */
export function sanitizeFilterValue(value: any): string {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value).replace(/[^\w\s\-.,]/g, '');
}
