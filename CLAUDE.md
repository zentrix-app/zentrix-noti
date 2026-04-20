# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A NestJS notification server with PostgreSQL database and Resend email integration. The primary feature is subscriber registration with email notifications.

## Common Commands

```bash
pnpm install           # Install dependencies
pnpm run build         # Compile TypeScript
pnpm run start         # Run in development mode
pnpm run start:dev     # Run with watch mode
pnpm run start:prod     # Run compiled production build
pnpm run lint          # Lint with ESLint (auto-fix)
pnpm run format        # Format with Prettier
pnpm run test          # Run unit tests
pnpm run test:watch    # Run tests in watch mode
pnpm run test:e2e       # Run e2e tests
pnpm run test:cov      # Run tests with coverage
pnpm prisma generate   # Generate Prisma client after schema changes
pnpm prisma migrate dev # Apply database migrations
```

## Architecture

### Module Structure
```
AppModule
├── PrismaModule (global)     - Database access via PrismaService
├── MailModule                - Email sending via Resend
└── SubscriberModule          - Subscriber registration flow
```

### Key Implementation Details

**PrismaService** (`src/prisma.service.ts`): Uses `@prisma/adapter-pg` with a raw `pg.Pool` instead of the default Prisma connection. The adapter is passed to the PrismaClient constructor. This requires DATABASE_URL environment variable.

**SubscriberService** (`src/subscriber/subscriber.service.ts`): Orchestrates the registration flow:
1. Check if email already exists (throws ConflictException if duplicate)
2. Create subscriber record in database
3. Send welcome email via MailService (failure is warned but doesn't fail registration)

**MailService** (`src/mail/mail.service.ts`): Uses Resend SDK for transactional email. Requires RESEND_API_KEY environment variable.

**SubscriberController** (`src/subscriber/subscriber.controller.ts`): REST endpoint at `POST /subscribers/register` with Swagger documentation.

### Database Schema
PostgreSQL via Prisma ORM. The `subscribers` table has:
- `id` (UUID, primary key)
- `email` (unique string)
- `status` (enum: PENDING, VERIFIED, UNSUBSCRIBED)
- `createdAt`, `updatedAt` timestamps

### Environment Variables
```
DATABASE_URL      # PostgreSQL connection string
RESEND_API_KEY    # Resend email API key
```

### API Documentation
Swagger UI available at `/api/docs` when the server is running.
