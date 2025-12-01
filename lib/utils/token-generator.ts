/**
 * Utility functions for token generation
 */

import { v4 as uuidv4 } from 'uuid';

/**
 * Generates a secure random token string
 * @returns A random token string (UUID v4)
 */
export function generateToken(): string {
  return uuidv4();
}

/**
 * Generates a unique token ID
 * @returns A token ID string
 */
export function generateTokenId(): string {
  return `token_${uuidv4()}`;
}

