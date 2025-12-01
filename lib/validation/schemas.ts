/**
 * Zod validation schemas for API requests
 */

import { z } from "zod";

/**
 * Schema for creating a new token
 */
export const createTokenSchema = z.object({
  userId: z.string().min(1, "userId must be a non-empty string").trim(),
  scopes: z
    .array(z.string())
    .min(1, "scopes must be a non-empty array of strings"),
  expiresInMinutes: z
    .number()
    .int("expiresInMinutes must be an integer")
    .positive("expiresInMinutes must be a positive integer"),
});

/**
 * Schema for query parameters in GET /api/tokens
 */
export const getTokensQuerySchema = z.object({
  userId: z.string().min(1, "userId query parameter is required").trim(),
});
