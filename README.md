<p align="center">
  <a href="https://zentrix.app" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Zentrix Logo" /></a>
</p>

# Zentrix Notification Server

A NestJS notification server with PostgreSQL and Resend email integration. Handles subscriber registration with email notifications.

## Features

- Subscriber registration with email verification flow
- Transactional email delivery via Resend
- PostgreSQL database with Prisma ORM
- Docker Compose for local development
- Swagger API documentation at `/api/docs`

## Prerequisites

- Node.js 20+
- pnpm 10+
- Docker & Docker Compose (for local database)
- PostgreSQL (or use the provided docker-compose)

## Setup

```bash
# Install dependencies
pnpm install

# Generate Prisma client
pnpm prisma generate

# Start PostgreSQL via Docker
docker network create web 2>/dev/null || true
docker-compose up -d postgres

# Run migrations
pnpm prisma migrate dev

# Start development server
pnpm run start:dev
```

## Environment Variables

```bash
DATABASE_URL=postgresql://user:password@localhost:5432/noti_server
RESEND_API_KEY=re_your_api_key_here
PORT=3001
ALLOWED_ORIGINS=http://localhost:3000
```

## Common Commands

```bash
pnpm run build        # Compile TypeScript
pnpm run start       # Run in development mode
pnpm run start:dev   # Run with watch mode
pnpm run start:prod  # Run production build
pnpm run lint        # Lint with ESLint
pnpm run format      # Format with Prettier
pnpm run test        # Run unit tests
pnpm run test:watch  # Run tests in watch mode
pnpm run test:e2e   # Run e2e tests
pnpm run test:cov    # Run tests with coverage
pnpm prisma generate # Generate Prisma client
pnpm prisma migrate  # Apply database migrations
```

## Docker

```bash
# Start all services
docker network create web 2>/dev/null || true
docker-compose up -d

# View logs
docker-compose logs -f noti-server
```

## API

- `POST /subscribers/register` — Register a new subscriber
- Swagger UI — `/api/docs` (when server is running)

## License

UNLICENSED — Private project
