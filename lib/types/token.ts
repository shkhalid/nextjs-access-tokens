/**
 * TypeScript type definitions for token management
 */

export interface CreateTokenRequest {
  userId: string;
  scopes: string[];
  expiresInMinutes: number;
}

export interface Token {
  id: string;
  userId: string;
  scopes: string[];
  token: string;
  createdAt: string; // ISO 8601 format
  expiresAt: string; // ISO 8601 format
}

export interface TokenResponse {
  id: string;
  userId: string;
  scopes: string[];
  createdAt: string;
  expiresAt: string;
  token: string;
}

