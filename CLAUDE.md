# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A NestJS notification server with MongoDB database. Handles subscriber registration with email storage.

## Common Commands

```bash
pnpm install           # Install dependencies
pnpm run build         # Compile TypeScript
pnpm run start:dev     # Run with watch mode
pnpm run start:prod    # Run compiled production build
pnpm run lint          # Lint with ESLint (auto-fix)
pnpm run test          # Run unit tests
pnpm prisma generate   # Generate Prisma client after schema changes
pnpm prisma migrate dev # Apply database migrations
```

## Architecture

### Module Structure
```
AppModule
├── PrismaModule (global)     - Database access via PrismaService
├── Common (global)           - Global filters and interceptors
└── SubscriberModule          - Subscriber registration flow
```

### Key Implementation Details

**PrismaService** (`src/prisma.service.ts`): Extends `PrismaClient` directly. Handles connection lifecycle via `OnModuleInit`/`OnModuleDestroy`.

**Global Handlers** (`src/common`):
- `TransformInterceptor`: Wraps successful responses in `{ success: true, data, timestamp }`.
- `AllExceptionsFilter`: Catches all exceptions and returns `{ success: false, statusCode, message, timestamp, path }`. Handles P2002 (duplicate email) as HTTP 409 Conflict.
- `LoggerMiddleware`: Logs every incoming request's method, URL, status code, and duration to the terminal.

**SubscriberService** (`src/subscriber/subscriber.service.ts`): Email is normalized to lowercase before storing. Relies on database unique constraint and global filter for duplicate handling.

### Database Schema
MongoDB via Prisma ORM. The `subscribers` collection:
- `id` (ObjectId string, primary key)
- `email` (unique, normalized lowercase)
- `status` (enum: PENDING, VERIFIED, UNSUBSCRIBED)
- `createdAt`, `updatedAt` timestamps

### Environment Variables
```
DATABASE_URL      # MongoDB Atlas connection string
PORT=5000
ALLOWED_ORIGINS   # Comma-separated CORS origins
```

### API Documentation
- `POST /subscribers/register` — Register subscriber (accepts `{ email }`)
- `GET /` — Health check (returns `{ status, database }`)
- Swagger UI at `/api/docs`
