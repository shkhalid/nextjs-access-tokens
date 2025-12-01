# Access Token Management Service

A minimal but clean TypeScript service built with Next.js (App Router) and PostgreSQL for managing user access tokens with scopes and expiry functionality.

## Project Description

This service provides a typed API for managing access tokens for users. It allows creating tokens with specific scopes and expiration times, and retrieving non-expired tokens for a given user.

## Technology Stack

- **Framework**: Next.js 16.0.6 (App Router)
- **Language**: TypeScript 5
- **Database**: PostgreSQL
- **ORM**: Prisma 7.0.1
- **Validation**: Zod
- **Token Generation**: UUID v4

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn** or **pnpm**
- **PostgreSQL** (v12 or higher) - running locally or accessible remotely

## Installation

1. **Clone the repository** (or extract the project files)

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Set up environment variables**:

   ```bash
   cp .env.example .env.local
   ```

4. **Configure database connection**:
   Edit `.env.local` and update the `DATABASE_URL`:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/database_name"
   ```

## Database Setup

1. **Create a PostgreSQL database**:

   ```bash
   createdb your_database_name
   ```

   Or use your preferred database management tool.

2. **Run Prisma migrations**:

   ```bash
   npx prisma db push
   ```

   This will create the `tokens` table with the following schema:

   - `id` (UUID, primary key)
   - `userId` (String, indexed)
   - `scopes` (String array)
   - `token` (String, unique)
   - `createdAt` (DateTime)
   - `expiresAt` (DateTime, indexed)

## Running the Project

### Development Mode

```bash
npm run dev
```

The API will be available at `http://localhost:3000`

### Production Build

```bash
npm run build
npm start
```

## API Documentation

### POST /api/tokens

Creates a new access token for a user.

**Request Body** (JSON):

```json
{
  "userId": "123",
  "scopes": ["read", "write"],
  "expiresInMinutes": 60
}
```

**Validation Requirements**:

- `userId`: Must be a non-empty string
- `scopes`: Must be a non-empty array of strings
- `expiresInMinutes`: Must be a positive integer

**Success Response** (201 Created):

```json
{
  "id": "token_abc123",
  "userId": "123",
  "scopes": ["read", "write"],
  "createdAt": "2025-01-01T10:00:00.000Z",
  "expiresAt": "2025-01-01T11:00:00.000Z",
  "token": "9f0c2d6a3b..."
}
```

**Error Responses**:

- `400 Bad Request`: Invalid input validation
- `409 Conflict`: Token already exists (unique constraint violation)
- `500 Internal Server Error`: Database/server errors

### GET /api/tokens?userId=123

Returns all non-expired tokens for a specific user.

**Query Parameters**:

- `userId` (required): String - The user ID to filter tokens by

**Success Response** (200 OK):

```json
[
  {
    "id": "token_abc123",
    "userId": "123",
    "scopes": ["read", "write"],
    "createdAt": "2025-01-01T10:00:00.000Z",
    "expiresAt": "2025-01-01T11:00:00.000Z",
    "token": "9f0c2d6a3b..."
  }
]
```

**Error Responses**:

- `400 Bad Request`: Missing or invalid userId parameter
- `500 Internal Server Error`: Database/server errors

**Note**: Expired tokens are automatically filtered out and will not appear in the response.

## Example Usage

### Create a Token

```bash
curl -X POST http://localhost:3000/api/tokens \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "123",
    "scopes": ["read", "write"],
    "expiresInMinutes": 60
  }'
```

### Get Tokens for a User

```bash
curl "http://localhost:3000/api/tokens?userId=123"
```

## Environment Variables

| Variable       | Description                  | Example                                            |
| -------------- | ---------------------------- | -------------------------------------------------- |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:password@localhost:5432/dbname` |

Create a `.env.local` file in the root directory with your database configuration. See `.env.example` for a template.

## Project Structure

```
access-tokens/
├── app/
│   └── api/
│       └── tokens/
│           └── route.ts          # API route handlers
├── lib/
│   ├── db/
│   │   └── prisma.ts              # Prisma client singleton
│   ├── types/
│   │   └── token.ts               # TypeScript type definitions
│   ├── utils/
│   │   └── token-generator.ts     # Token generation utility
│   └── validation/
│       └── schemas.ts              # Zod validation schemas
├── prisma/
│   └── schema.prisma              # Database schema
├── .env.example                    # Environment variables template
├── .env.local                      # Local environment variables (gitignored)
└── README.md                       # This file
```

## Assumptions and Simplifications

1. **No User Management**: The service assumes userIds are provided externally. There is no user creation or validation mechanism.

2. **No Token Revocation**: Tokens expire naturally based on their `expiresAt` timestamp. There is no manual revocation endpoint.

3. **No Rate Limiting**: For simplicity, there is no rate limiting on token creation endpoints.

4. **No Pagination**: The GET endpoint returns all non-expired tokens for a user. This assumes a reasonable number of tokens per user.

5. **No Token Refresh**: Tokens are created and expire. There is no refresh token mechanism.

6. **In-Memory Alternative**: The initial implementation used static data storage, which has been replaced with PostgreSQL in the final version.

## Development

### Database Migrations

To create a new migration:

```bash
npx prisma migrate dev --name migration_name
```

To push schema changes without migrations:

```bash
npx prisma db push
```

### View Database

To open Prisma Studio and view/edit data:

```bash
npx prisma studio
```

### Type Checking

```bash
npm run build
```

### Linting

```bash
npm run lint
```

## Testing

The API can be tested using curl, Postman, or any HTTP client. See the "Example Usage" section above for curl examples.

## License

This project was created as a technical assignment.
