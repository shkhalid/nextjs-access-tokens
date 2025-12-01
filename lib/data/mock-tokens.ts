/**
 * Static mock data storage for tokens (temporary - will be replaced with database)
 */

import { Token } from '@/lib/types/token';

// Static array to store tokens
let tokens: Token[] = [];

/**
 * Get all tokens
 */
export function getAllTokens(): Token[] {
  return tokens;
}

/**
 * Add a new token to the storage
 */
export function addToken(token: Token): void {
  tokens.push(token);
}

/**
 * Get non-expired tokens for a specific user
 */
export function getNonExpiredTokensByUserId(userId: string): Token[] {
  const now = new Date();
  return tokens.filter(
    (token) => token.userId === userId && new Date(token.expiresAt) > now
  );
}

/**
 * Clear all tokens (useful for testing)
 */
export function clearTokens(): void {
  tokens = [];
}

