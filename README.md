# Zentrix Notification Server

A NestJS notification server with MongoDB database. Handles subscriber registration with email storage, deployed with Docker and Traefik reverse proxy.

## Features

- Subscriber registration with email storage
- MongoDB database with Prisma ORM
- Traefik reverse proxy integration (`zentrix-noti.duckdns.org`)
- Docker-based deployment
- GitHub Actions CI/CD for VPS deployment
- Swagger API documentation at `/api/docs`

## Prerequisites

- Node.js 20+
- pnpm 10+
- Docker & Docker Compose
- MongoDB Atlas connection string (or local Docker MongoDB)

## Quick Start (Local Development)

```bash
# Install dependencies
pnpm install

# Generate Prisma client
pnpm prisma generate

# Start MongoDB via Docker
docker network create web 2>/dev/null || true
docker-compose up -d mongodb

# Run migrations
pnpm prisma migrate dev

# Start development server
pnpm run start:dev

# Or run everything with Docker
docker network create web 2>/dev/null || true
docker-compose up -d
```

## Environment Variables

```bash
DATABASE_URL=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/noti_server?retryWrites=true&w=majority
PORT=5000
ALLOWED_ORIGINS=https://zentrix.app,https://admin.zentrix.app
NODE_ENV=production
```

## Common Commands

```bash
# Development
pnpm run start:dev     # Run with watch mode
pnpm run start          # Run in development mode

# Production
pnpm run build          # Compile TypeScript
pnpm run start:prod     # Run production build

# Code Quality
pnpm run lint           # Lint with ESLint (auto-fix)
pnpm run format         # Format with Prettier

# Testing
pnpm run test           # Run unit tests
pnpm run test:watch     # Run tests in watch mode
pnpm run test:e2e       # Run e2e tests
pnpm run test:cov       # Run tests with coverage

# Database
pnpm prisma generate    # Generate Prisma client
pnpm prisma migrate      # Apply database migrations
```

## Docker & Makefile

The project uses Docker Compose with a Makefile for easy management:

```bash
# Local Development
make dev-up             # Start MongoDB container
make dev-down           # Stop all services

# Production (VPS)
make prod-up            # Build and run server in production mode
make prod-down          # Stop production server
make logs               # View server logs (follow mode)
make prune              # Clean up unused Docker images
```

## Deployment (VPS)

See [START_PROJECT_VPS.md](./START_PROJECT_VPS.md) for detailed VPS setup instructions.

### Quick Deploy

1. SSH into your VPS and clone the repository:

   ```bash
   git clone <repo_url> /home/moltbot/zentrix-noti
   cd /home/moltbot/zentrix-noti
   ```

2. Create `.env` file with your configuration

3. Deploy using Makefile:
   ```bash
   make prod-up
   ```

### Automated Deployment (GitHub Actions)

Push to `main` branch to trigger automatic deployment via GitHub Actions.

Required Actions Secrets:

- `VPS_HOST` - VPS IP address or hostname
- `VPS_USER` - SSH username
- `VPS_SSH_KEY` - SSH private key
- `VPS_PORT` - SSH port (default: 22)

## API

Base URL: `http://zentrix-noti.duckdns.org` (VPS) or `http://localhost:5000` (local)

| Endpoint                    | Method | Description               |
| --------------------------- | ------ | ------------------------- |
| `/api/subscribers/register` | POST   | Register a new subscriber |
| `/api/`                     | GET    | Health check              |
| `/api/docs`                 | GET    | Swagger UI documentation  |

### Register Subscriber

```bash
curl -X POST http://localhost:5000/api/subscribers/register \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com"}'
```

## Architecture

```
AppModule
├── PrismaModule (global)     - Database access via PrismaService
├── Common (global)           - Global filters and interceptors
│   ├── TransformInterceptor   - Wraps responses in { success, data, timestamp }
│   ├── AllExceptionsFilter    - Handles all exceptions (P2002 → 409 Conflict)
│   └── LoggerMiddleware       - Logs HTTP requests
└── SubscriberModule          - Subscriber registration flow
    ├── SubscriberController   - POST /subscribers/register
    └── SubscriberService      - Email normalization and storage
```

### Database Schema

MongoDB via Prisma ORM. Collection: `subscribers`

- `id` (ObjectId string, primary key)
- `email` (unique, normalized lowercase)
- `status` (enum: PENDING, VERIFIED, UNSUBSCRIBED)
- `createdAt`, `updatedAt` timestamps

## License

UNLICENSED — Private project
imestamps

## License

UNLICENSED — Private project
