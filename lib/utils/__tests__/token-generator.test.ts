/**
 * Tests for token generator utility
 */

// Mock uuid module
jest.mock("uuid", () => ({
  v4: jest.fn(() => "mock-uuid-v4"),
}));

import { generateToken } from "../token-generator";

describe("Token Generator", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("generateToken", () => {
    it("should generate a non-empty string", () => {
      const token = generateToken();
      expect(token).toBeDefined();
      expect(typeof token).toBe("string");
      expect(token.length).toBeGreaterThan(0);
    });

    it("should generate unique tokens", () => {
      const { v4 } = require("uuid");
      v4.mockReturnValueOnce("token-1").mockReturnValueOnce("token-2");

      const token1 = generateToken();
      const token2 = generateToken();

      expect(token1).not.toBe(token2);
    });

    it("should generate tokens using uuid v4", () => {
      const { v4 } = require("uuid");
      const token = generateToken();
      expect(v4).toHaveBeenCalled();
      expect(token).toBe("mock-uuid-v4");
    });

    it("should generate multiple tokens", () => {
      const { v4 } = require("uuid");
      v4.mockReturnValueOnce("token-1").mockReturnValueOnce("token-2");

      const token1 = generateToken();
      const token2 = generateToken();

      expect(token1).toBe("token-1");
      expect(token2).toBe("token-2");
      expect(token1).not.toBe(token2);
    });
  });
});
