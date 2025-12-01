/**
 * Tests for validation schemas
 */

import { createTokenSchema, getTokensQuerySchema } from '../schemas';

describe('Validation Schemas', () => {
  describe('createTokenSchema', () => {
    it('should validate a valid token creation request', () => {
      const validData = {
        userId: '123',
        scopes: ['read', 'write'],
        expiresInMinutes: 60,
      };

      const result = createTokenSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.userId).toBe('123');
        expect(result.data.scopes).toEqual(['read', 'write']);
        expect(result.data.expiresInMinutes).toBe(60);
      }
    });

    it('should reject empty userId', () => {
      const invalidData = {
        userId: '',
        scopes: ['read'],
        expiresInMinutes: 60,
      };

      const result = createTokenSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject empty scopes array', () => {
      const invalidData = {
        userId: '123',
        scopes: [],
        expiresInMinutes: 60,
      };

      const result = createTokenSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject non-positive expiresInMinutes', () => {
      const invalidData = {
        userId: '123',
        scopes: ['read'],
        expiresInMinutes: -1,
      };

      const result = createTokenSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject non-integer expiresInMinutes', () => {
      const invalidData = {
        userId: '123',
        scopes: ['read'],
        expiresInMinutes: 60.5,
      };

      const result = createTokenSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should trim userId whitespace', () => {
      const data = {
        userId: '  123  ',
        scopes: ['read'],
        expiresInMinutes: 60,
      };

      const result = createTokenSchema.safeParse(data);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.userId).toBe('123');
      }
    });
  });

  describe('getTokensQuerySchema', () => {
    it('should validate a valid query parameter', () => {
      const validData = {
        userId: '123',
      };

      const result = getTokensQuerySchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.userId).toBe('123');
      }
    });

    it('should reject empty userId', () => {
      const invalidData = {
        userId: '',
      };

      const result = getTokensQuerySchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should trim userId whitespace', () => {
      const data = {
        userId: '  456  ',
      };

      const result = getTokensQuerySchema.safeParse(data);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.userId).toBe('456');
      }
    });
  });
});

