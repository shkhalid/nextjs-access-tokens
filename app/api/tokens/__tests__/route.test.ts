/**
 * Tests for token API endpoints
 *
 * Note: These are unit tests that test the validation logic.
 * For integration tests, you would need to set up a test database.
 */

import { NextRequest } from "next/server";
import { POST, GET } from "../route";

// Mock Prisma
jest.mock("@/lib/db/prisma", () => ({
  prisma: {
    token: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
  },
}));

// Mock token generator
jest.mock("@/lib/utils/token-generator", () => ({
  generateToken: jest.fn(() => "mock-token-uuid"),
}));

describe("Token API Routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/tokens", () => {
    it("should create a token with valid data", async () => {
      const { prisma } = require("@/lib/db/prisma");
      const mockToken = {
        id: "token-id",
        userId: "123",
        scopes: ["read", "write"],
        token: "mock-token-uuid",
        createdAt: new Date("2025-01-01T10:00:00Z"),
        expiresAt: new Date("2025-01-01T11:00:00Z"),
      };

      prisma.token.create.mockResolvedValue(mockToken);

      const request = new NextRequest("http://localhost:3000/api/tokens", {
        method: "POST",
        body: JSON.stringify({
          userId: "123",
          scopes: ["read", "write"],
          expiresInMinutes: 60,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.userId).toBe("123");
      expect(data.scopes).toEqual(["read", "write"]);
      expect(prisma.token.create).toHaveBeenCalledTimes(1);
    });

    it("should reject request with empty userId", async () => {
      const request = new NextRequest("http://localhost:3000/api/tokens", {
        method: "POST",
        body: JSON.stringify({
          userId: "",
          scopes: ["read"],
          expiresInMinutes: 60,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBeDefined();
    });

    it("should reject request with empty scopes", async () => {
      const request = new NextRequest("http://localhost:3000/api/tokens", {
        method: "POST",
        body: JSON.stringify({
          userId: "123",
          scopes: [],
          expiresInMinutes: 60,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBeDefined();
    });

    it("should reject request with invalid expiresInMinutes", async () => {
      const request = new NextRequest("http://localhost:3000/api/tokens", {
        method: "POST",
        body: JSON.stringify({
          userId: "123",
          scopes: ["read"],
          expiresInMinutes: -1,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBeDefined();
    });
  });

  describe("GET /api/tokens", () => {
    it("should return tokens for a valid userId", async () => {
      const { prisma } = require("@/lib/db/prisma");
      const mockTokens = [
        {
          id: "token-1",
          userId: "123",
          scopes: ["read"],
          token: "token-1-uuid",
          createdAt: new Date("2025-01-01T10:00:00Z"),
          expiresAt: new Date("2025-12-31T23:59:59Z"),
        },
      ];

      prisma.token.findMany.mockResolvedValue(mockTokens);

      const request = new NextRequest(
        "http://localhost:3000/api/tokens?userId=123"
      );

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBe(1);
      expect(prisma.token.findMany).toHaveBeenCalledTimes(1);
    });

    it("should reject request without userId", async () => {
      const request = new NextRequest("http://localhost:3000/api/tokens");

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBeDefined();
    });

    it("should reject request with empty userId", async () => {
      const request = new NextRequest(
        "http://localhost:3000/api/tokens?userId="
      );

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBeDefined();
    });
  });
});
