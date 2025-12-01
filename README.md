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

**For Local Development:**

- **Node.js** (v18 or higher)
- **npm** or **yarn** or **pnpm**
- **PostgreSQL** (v12 or higher) - running locally or accessible remotely

**For Docker (Recommended):**

- **Docker** (v20 or higher)
- **Docker Compose** (v2 or higher)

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

### Option 1: Local PostgreSQL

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

### Option 2: Docker (Recommended)

The project includes Docker Compose configuration for easy setup with PostgreSQL.

1. **Start the services**:

   ```bash
   docker compose up --build
   ```

   This will:

   - Build the Next.js application
   - Start PostgreSQL database (on host port 5433)
   - Start the application (on host port 3000)

2. **Set up the database schema** (first time only):

   ```bash
   docker compose exec app npx prisma db push
   ```

3. **Access the application**:

   - Web UI: http://localhost:3000
   - API: http://localhost:3000/api/tokens
   - Database: localhost:5433 (if you need external access)

**Note**: The PostgreSQL container uses port 5433 on the host to avoid conflicts with existing PostgreSQL instances. The app connects internally using Docker's network.

**Docker Commands**:

```bash
# Start services in background
docker compose up -d

# View logs
docker compose logs app
docker compose logs postgres

# Stop services
docker compose down

# Stop and remove volumes (clean slate)
docker compose down -v

# Rebuild after code changes
docker compose up --build
```

## Running the Project

### Development Mode (Local)

```bash
npm run dev
```

The API will be available at `http://localhost:3000`

### Production Build (Local)

```bash
npm run build
npm start
```

### Docker (Recommended for Production-like Environment)

1. **Build and start containers**:

   ```bash
   docker compose up --build
   ```

2. **Access the application**:

   - Web UI: http://localhost:3000
   - API endpoints: http://localhost:3000/api/tokens

3. **Run database migrations** (first time only):

   ```bash
   docker compose exec app npx prisma db push
   ```

4. **View logs**:

   ```bash
   docker compose logs -f app
   ```

5. **Stop containers**:

   ```bash
   docker compose down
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

### Local Development

Create a `.env.local` file in the root directory with your database configuration. See `.env.example` for a template.

### Docker

When using Docker Compose, the `DATABASE_URL` is automatically set in the `docker-compose.yml` file. The app connects to the PostgreSQL container using Docker's internal network.

**Docker Environment Variables** (set in `docker-compose.yml`):

- `DATABASE_URL`: `postgresql://postgres:postgres@postgres:5432/access_tokens`
- `NODE_ENV`: `production`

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

### Unit Tests

The project includes a comprehensive test suite using Jest.

**Run all tests**:

```bash
npm test
```

**Run tests in watch mode** (for development):

```bash
npm run test:watch
```

**Run tests with coverage report**:

```bash
npm run test:coverage
```

#### Test Coverage

The test suite includes **20 tests** across 3 test files:

1. **Token Generator Tests** (`lib/utils/__tests__/token-generator.test.ts`)

   - Generates non-empty strings
   - Generates unique tokens
   - Uses UUID v4 format
   - Generates multiple unique tokens

2. **Validation Schema Tests** (`lib/validation/__tests__/schemas.test.ts`)

   - Validates createTokenSchema with valid data
   - Rejects empty userId
   - Rejects empty scopes array
   - Rejects non-positive expiresInMinutes
   - Rejects non-integer expiresInMinutes
   - Trims userId whitespace
   - Validates getTokensQuerySchema
   - Rejects empty userId in query parameters
   - Trims query userId whitespace

3. **API Route Tests** (`app/api/tokens/__tests__/route.test.ts`)
   - POST endpoint creates token with valid data
   - POST rejects empty userId
   - POST rejects empty scopes
   - POST rejects invalid expiresInMinutes
   - GET returns tokens for valid userId
   - GET rejects missing userId
   - GET rejects empty userId

**Test Results**:

```
Test Suites: 3 passed, 3 total
Tests:       20 passed, 20 total
```

### Manual API Testing

The API can be tested using curl, Postman, or any HTTP client. See the "Example Usage" section above for curl examples.

**Testing with Docker**:

If running in Docker, use `localhost:3000` for API requests:

```bash
# Create a token
curl -X POST http://localhost:3000/api/tokens \
  -H "Content-Type: application/json" \
  -d '{"userId":"123","scopes":["read","write"],"expiresInMinutes":60}'

# Get tokens
curl "http://localhost:3000/api/tokens?userId=123"
```

**Note**: The unit tests use mocked Prisma client and don't require a database connection. For integration tests that test the full database flow, you would need to set up a test database.

## License

This project was created as a technical assignment.
