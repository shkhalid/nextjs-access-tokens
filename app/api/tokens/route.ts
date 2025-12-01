import { NextRequest, NextResponse } from "next/server";
import { CreateTokenRequest, Token, TokenResponse } from "@/lib/types/token";
import { generateToken, generateTokenId } from "@/lib/utils/token-generator";
import { addToken, getNonExpiredTokensByUserId } from "@/lib/data/mock-tokens";

/**
 * POST /api/tokens
 * Creates a new access token for a user
 */
export async function POST(request: NextRequest) {
  try {
    const body: CreateTokenRequest = await request.json();

    // Generate token and calculate expiry
    const token = generateToken();
    const id = generateTokenId();
    const createdAt = new Date();
    const expiresAt = new Date(
      createdAt.getTime() + body.expiresInMinutes * 60 * 1000
    );

    // Create token object
    const newToken: Token = {
      id,
      userId: body.userId,
      scopes: body.scopes,
      token,
      createdAt: createdAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
    };

    // Store token in static data
    addToken(newToken);

    // Return response
    const response: TokenResponse = { ...newToken };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    // Handle JSON parsing errors
    if (error instanceof SyntaxError || error instanceof TypeError) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    // Handle other errors
    console.error("Error creating token:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/tokens?userId=123
 * Returns all non-expired tokens for a specific user
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get("userId") || "";

    // Get non-expired tokens for the user
    const tokens = getNonExpiredTokensByUserId(userId);

    // Return response
    const response: TokenResponse[] = tokens.map((token) => ({ ...token }));

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Error fetching tokens:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
