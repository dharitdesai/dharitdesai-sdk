import {
  validateApiKey,
  validateId,
  validateUrl,
  sanitizeFilterValue,
} from '../../src/utils/validation';

describe('Validation utilities', () => {
  describe('validateApiKey', () => {
    it('should return true for valid API key', () => {
      expect(validateApiKey('valid-api-key-123')).toBe(true);
    });

    it('should return false for empty string', () => {
      expect(validateApiKey('')).toBe(false);
    });

    it('should return false for whitespace only', () => {
      expect(validateApiKey('   ')).toBe(false);
    });

    it('should return false for null or undefined', () => {
      expect(validateApiKey(null as any)).toBe(false);
      expect(validateApiKey(undefined as any)).toBe(false);
    });

    it('should return false for non-string', () => {
      expect(validateApiKey(123 as any)).toBe(false);
    });
  });

  describe('validateId', () => {
    it('should return true for valid ID', () => {
      expect(validateId('5cd95395de30eff6ebccde5c')).toBe(true);
    });

    it('should return false for empty string', () => {
      expect(validateId('')).toBe(false);
    });

    it('should return false for whitespace only', () => {
      expect(validateId('   ')).toBe(false);
    });

    it('should return false for null or undefined', () => {
      expect(validateId(null as any)).toBe(false);
      expect(validateId(undefined as any)).toBe(false);
    });
  });

  describe('validateUrl', () => {
    it('should return true for valid HTTP URL', () => {
      expect(validateUrl('http://example.com')).toBe(true);
    });

    it('should return true for valid HTTPS URL', () => {
      expect(validateUrl('https://the-one-api.dev/v2')).toBe(true);
    });

    it('should return false for invalid URL', () => {
      expect(validateUrl('not-a-url')).toBe(false);
    });

    it('should return false for empty string', () => {
      expect(validateUrl('')).toBe(false);
    });
  });

  describe('sanitizeFilterValue', () => {
    it('should return string as-is for safe values', () => {
      expect(sanitizeFilterValue('test')).toBe('test');
      expect(sanitizeFilterValue('test-value')).toBe('test-value');
      expect(sanitizeFilterValue('test_value')).toBe('test_value');
      expect(sanitizeFilterValue('test.value')).toBe('test.value');
    });

    it('should remove special characters', () => {
      expect(sanitizeFilterValue('test<script>')).toBe('testscript');
      expect(sanitizeFilterValue('test&value')).toBe('testvalue');
    });

    it('should handle numbers', () => {
      expect(sanitizeFilterValue(123)).toBe('123');
    });

    it('should handle null and undefined', () => {
      expect(sanitizeFilterValue(null)).toBe('');
      expect(sanitizeFilterValue(undefined)).toBe('');
    });
  });
});
