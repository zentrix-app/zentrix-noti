# Zentrix Notification Server

> A NestJS notification server with MongoDB for subscriber registration.

### Key Features

- Subscriber registration with email storage
- MongoDB database with Prisma ORM
- Traefik reverse proxy integration (`zentrix-noti.duckdns.org`)
- Docker-based deployment
- GitHub Actions CI/CD for VPS deployment
- Swagger API documentation at `/api/docs`

### Architecture Overview

```
┌─────────────┐     ┌─────────────┐     ┌─────────────────┐
│   Client    │────▶│   Traefik   │────▶│  NestJS Backend │
│  (Browser)  │◀────│  (Reverse   │◀────│   (REST API)    │
└─────────────┘     │   Proxy)    │     └────────┬────────┘
                     └─────────────┘              │
                                        ┌──────────▼──────────┐
                                        │       MongoDB       │
                                        │      (Atlas/Docker)  │
                                        └─────────────────────┘
```

### Tech Stack

| Layer           | Technology                           |
| --------------- | ------------------------------------ |
| **Backend**     | NestJS, TypeScript, Prisma ORM       |
| **Database**    | MongoDB Atlas / Docker MongoDB        |
| **Proxy**       | Traefik (VPS)                        |
| **Deployment**  | Docker, Docker Compose, GitHub Actions|

---

## ⚡ Get Running in 2 Minutes (Recommended)

**Prerequisites:** Docker 24.0+ · Docker Compose 2.20+ · Make · Git 2.40+

```bash
# 1. Clone & configure
git clone https://github.com/zentrix-app/zentrix-noti-server.git
cd zentrix-noti-server

# 2. Start everything
make dev-up

# 3. Open
http://localhost:5000/api/docs # Swagger API docs
```

Stop: `make dev-down` | Logs: `make logs`

When you run `make dev-up`, database setup automatically:

1. A MongoDB container starts with a named volume for data persistence.
2. The NestJS backend waits for MongoDB to be healthy, then runs all pending migrations on startup.

**Services:** mongodb :27017 · backend :5000

---

## 💻 Native Development

Requires: Node 20+ · pnpm 10+ · MongoDB (Atlas or Docker)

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
```

Set these environment variables:

```env
DATABASE_URL=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/noti_server?retryWrites=true&w=majority
PORT=5000
ALLOWED_ORIGINS=https://zentrix.app,https://admin.zentrix.app
NODE_ENV=development
```

---

### Database Setup

**Prerequisites:** MongoDB Atlas connection string (or local Docker MongoDB)

**Step 1 — Configure environment:**

```bash
cp .env.example .env
```

Edit `.env` with your MongoDB connection string:

```env
DATABASE_URL=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/noti_server?retryWrites=true&w=majority
PORT=5000
ALLOWED_ORIGINS=https://zentrix.app,https://admin.zentrix.app
```

**Step 2 — Start MongoDB via Docker (local):**

```bash
docker network create web 2>/dev/null || true
docker-compose up -d mongodb
```

**Step 3 — Run migrations:**

```bash
pnpm prisma migrate dev
```

---

## Database Management

```bash
# Connect to MongoDB Atlas via CLI
mongosh "mongodb+srv://<user>:<password>@<cluster>.mongodb.net/noti_server"

# Or connect to local Docker MongoDB
docker exec -it $(docker-compose ps -q mongodb) mongosh mongodb://localhost:27017/noti_server
```

### Common Commands (Prisma)

```bash
pnpm prisma generate    # Generate Prisma client
pnpm prisma migrate     # Apply database migrations
pnpm prisma studio     # Open Prisma Studio (GUI)
pnpm prisma validate    # Validate schema
```

---

## Testing

```bash
pnpm test          # Unit tests
pnpm test:cov      # + coverage report
pnpm test:watch    # Watch mode
pnpm test:e2e       # End-to-end tests
```

### Unit Test Cases Summary

**subscriber.service.spec.ts**

- `register` — normalize email to lowercase, create subscriber with PENDING status
- `register` — throw ConflictException if duplicate email (P2002)
- `findAll` — return paginated subscribers
- `findById` — return subscriber by ID or null
- `updateStatus` — update subscriber status (PENDING → VERIFIED → UNSUBSCRIBED)

---

## Troubleshooting

| Symptom                                    | Fix                                                               |
| ------------------------------------------ | ----------------------------------------------------------------- |
| `ECONNREFUSED 127.0.0.1:27017` (MongoDB)   | Run `docker-compose up -d mongodb` or check Docker is running      |
| `P2002` Unique constraint violation        | Email already registered — check database or use different email   |
| CORS errors                                | Ensure `ALLOWED_ORIGINS` includes your frontend domain             |
| Traefik 404                                | Check `docker-compose.yml` labels for correct Traefik rules        |
| `pnpm: command not found`                  | `npm install -g pnpm`                                             |
| Migration failed                           | Verify `DATABASE_URL` is correct and MongoDB is reachable         |
| CI/CD SSH fails                            | Check `~/.ssh/authorized_keys` on VPS; update `VPS_SSH_KEY` in GitHub Secrets |

---

## 🚀 Production Deployment (VPS)

**1. Prepare VPS** — install Docker, clone repo, create `.env`

**2. GitHub Secrets** → Settings → Secrets and variables → Actions:

| Secret         | Value                                  |
| -------------- | ------------------------------------ |
| `VPS_HOST`     | VPS IP address                        |
| `VPS_USER`     | SSH username (e.g., `ubuntu`)         |
| `VPS_SSH_KEY`  | Private key contents (`~/.ssh/id_rsa`) |

**3. Push to `main`** — CI/CD automatically:

1. Run tests
2. Build Docker image
3. Push to GHCR
4. SSH into VPS
5. Pull image + recreate containers

---

## API Reference

Base URL: `http://zentrix-noti.duckdns.org` (VPS) or `http://localhost:5000` (local)

| Endpoint                     | Method | Description                      |
| --------------------------- | ------ | -------------------------------- |
| `POST /api/subscribers/register` | POST   | Register a new subscriber     |
| `GET /api/`                 | GET    | Health check                     |
| `GET /api/docs`             | GET    | Swagger UI documentation         |

### Register Subscriber

```bash
curl -X POST http://localhost:5000/api/subscribers/register \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com"}'
```

**Response (201 Created):**

```json
{
  "success": true,
  "data": {
    "id": "67f1a2b3c4d5e6f7a8b9c0d1",
    "email": "user@example.com",
    "status": "PENDING",
    "createdAt": "2026-04-30T00:00:00.000Z",
    "updatedAt": "2026-04-30T00:00:00.000Z"
  },
  "timestamp": "2026-04-30T00:00:00.000Z"
}
```

**Duplicate Email (409 Conflict):**

```json
{
  "success": false,
  "statusCode": 409,
  "message": "Email already registered",
  "timestamp": "2026-04-30T00:00:00.000Z",
  "path": "/api/subscribers/register"
}
```

---

## Project Structure

```
src/
├── main.ts                     # Application entry point
├── app.module.ts               # Root module
├── prisma.service.ts           # Prisma client wrapper
├── common/
│   ├── filters/
│   │   └── all-exceptions.filter.ts    # Global exception handler
│   ├── interceptors/
│   │   └── transform.interceptor.ts   # Response wrapper
│   └── middleware/
│       └── logger.middleware.ts        # Request logger
└── subscriber/
    ├── subscriber.module.ts
    ├── subscriber.controller.ts
    ├── subscriber.service.ts
    ├── subscriber.service.spec.ts
    ├── dto/
    │   └── register-subscriber.dto.ts
    └── entities/
        └── subscriber.entity.ts
```

### Database Schema

MongoDB via Prisma ORM. Collection: `subscribers`

- `id` (ObjectId string, primary key)
- `email` (unique, normalized lowercase)
- `status` (enum: PENDING, VERIFIED, UNSUBSCRIBED)
- `createdAt`, `updatedAt` timestamps

---

## License

UNLICENSED — Private project
