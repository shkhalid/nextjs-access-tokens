import { NextRequest, NextResponse } from "next/server";
import { TokenResponse } from "@/lib/types/token";
import { generateToken } from "@/lib/utils/token-generator";
import { prisma } from "@/lib/db/prisma";
import {
  createTokenSchema,
  getTokensQuerySchema,
} from "@/lib/validation/schemas";
import { ZodError } from "zod";

/**
 * Helper function to format Zod validation errors
 */
function formatValidationError(error: ZodError): string {
  const firstIssue = error.issues[0];
  return firstIssue?.message || "Validation failed";
}

/**
 * POST /api/tokens
 * Creates a new access token for a user
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request body
    const validatedData = createTokenSchema.parse(body);

    // Generate token and calculate expiry
    const token = generateToken();
    const createdAt = new Date();
    const expiresAt = new Date(
      createdAt.getTime() + validatedData.expiresInMinutes * 60 * 1000
    );

    // Create token in database
    const newToken = await prisma.token.create({
      data: {
        userId: validatedData.userId,
        scopes: validatedData.scopes,
        token,
        createdAt,
        expiresAt,
      },
    });

    // Return response
    const response: TokenResponse = {
      id: newToken.id,
      userId: newToken.userId,
      scopes: newToken.scopes,
      createdAt: newToken.createdAt.toISOString(),
      expiresAt: newToken.expiresAt.toISOString(),
      token: newToken.token,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    // Handle Zod validation errors
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: formatValidationError(error) },
        { status: 400 }
      );
    }

    // Handle JSON parsing errors
    if (error instanceof SyntaxError || error instanceof TypeError) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    // Handle Prisma errors
    if (error && typeof error === "object" && "code" in error) {
      if (error.code === "P2002") {
        return NextResponse.json(
          { error: "Token already exists" },
          { status: 409 }
        );
      }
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
    const queryParams = Object.fromEntries(searchParams.entries());

    // Validate query parameters
    const { userId } = getTokensQuerySchema.parse(queryParams);

    // Get non-expired tokens for the user from database
    const now = new Date();
    const tokens = await prisma.token.findMany({
      where: {
        userId,
        expiresAt: {
          gt: now,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Return response
    const response: TokenResponse[] = tokens.map((token) => ({
      id: token.id,
      userId: token.userId,
      scopes: token.scopes,
      createdAt: token.createdAt.toISOString(),
      expiresAt: token.expiresAt.toISOString(),
      token: token.token,
    }));

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    // Handle Zod validation errors
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: formatValidationError(error) },
        { status: 400 }
      );
    }

    console.error("Error fetching tokens:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
