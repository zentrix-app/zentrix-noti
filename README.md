# Zentrix Notification Server (`zentrix-noti`)

> NestJS service with Prisma ORM & MongoDB for waitlist/subscriber registration in the Zentrix ecosystem.

---

## Key Features

- Email subscriber registration with validation (`class-validator`), normalization (lowercase + trim), and duplicate detection (`P2002` → `409 Conflict`).
- Standardized response wrapping (`TransformInterceptor`) and global error handling (`AllExceptionsFilter`).
- MongoDB persistence via Prisma ORM (`subscribers` collection).
- Swagger API documentation at `/api/docs`.
- Health check endpoint at `GET /api/`.
- Docker Compose deployment connected to Nginx Proxy Manager (`npm_network`) via GHCR image (`ghcr.io/zentrix-app/zentrix-noti:latest`).

---

## Architecture & Flow

### 1. Deployment & Integration Architecture

```mermaid
flowchart LR
    User["Visitor (Browser)"] --> LP["zentrix-landingpage\nPOST /api/subscribers/register"]
    LP -->|"NOTI_API_BASE"| Proxy["Reverse Proxy\n(npm_network)"]
    Proxy --> App["zentrix-noti (NestJS :5000)\nGlobal Prefix: /api"]
    App --> Prisma["Prisma ORM"]
    Prisma --> Mongo[("MongoDB\n(collection: subscribers)")]
```

### 2. Subscriber Registration Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Caller as Client / zentrix-landingpage
    participant Pipe as ValidationPipe
    participant Ctrl as SubscriberController
    participant Svc as SubscriberService
    participant DB as MongoDB (Prisma)
    participant Wrap as TransformInterceptor / AllExceptionsFilter

    Caller->>Pipe: POST /api/subscribers/register { email }
    alt Invalid DTO payload
        Pipe-->>Wrap: BadRequestException (400)
        Wrap-->>Caller: { success: false, statusCode: 400, message, path, timestamp }
    else Valid payload
        Pipe->>Ctrl: RegisterSubscriberDto
        Ctrl->>Svc: register(email)
        Svc->>DB: subscriber.create({ email: normalizedEmail })
        alt New email inserted (status: PENDING)
            DB-->>Svc: Subscriber { id, email, status }
            Svc-->>Wrap: { message: "Successfully registered", subscriberId }
            Wrap-->>Caller: 201 { success: true, data: { message, subscriberId }, timestamp }
        else Duplicate email (Prisma P2002)
            DB-->>Wrap: PrismaClientKnownRequestError (P2002)
            Wrap-->>Caller: 409 { success: false, statusCode: 409, message: "Email already registered", path, timestamp }
        end
    end
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | NestJS 11, TypeScript 5.7, Express |
| **Validation & Docs** | `class-validator`, `class-transformer`, `@nestjs/swagger` |
| **Database & ORM** | MongoDB, Prisma ORM 6 |
| **Deployment** | Docker Compose (`npm_network`), GHCR, GitHub Actions |

---

## Getting Started

**Prerequisites:** Node.js 20+, `pnpm`, and a reachable MongoDB instance (Atlas or local Docker).

```bash
# 1. Install dependencies
pnpm install

# 2. Configure environment variables (.env)
DATABASE_URL=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/noti_server?retryWrites=true&w=majority
PORT=5000
ALLOWED_ORIGINS=https://zentrix.cash
NODE_ENV=development

# 3. Generate Prisma client & push schema
pnpm prisma generate
pnpm prisma db push

# 4. Run development server (watch mode)
pnpm dev
```

Once running:
- **Health check:** `http://localhost:5000/api/`
- **Swagger UI:** `http://localhost:5000/api/docs`

### Docker Compose (Production / VPS)

`docker-compose.yml` runs the prebuilt GHCR image (`ghcr.io/zentrix-app/zentrix-noti:latest`) on the external `npm_network` (expects `.env` in the same directory and an external MongoDB via `DATABASE_URL`):

```bash
docker network create npm_network 2>/dev/null || true
docker compose up -d
docker compose logs -f noti
```

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/` | Health check (`{ status, database }`) |
| `POST` | `/api/subscribers/register` | Register a new subscriber email (`PENDING`) |
| `GET` | `/api/docs` | Swagger UI documentation |

### `POST /api/subscribers/register`

```bash
curl -X POST http://localhost:5000/api/subscribers/register \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com"}'
```

**Success (`201 Created`):**

```json
{
  "success": true,
  "data": {
    "message": "Successfully registered",
    "subscriberId": "67f1a2b3c4d5e6f7a8b9c0d1"
  },
  "timestamp": "2026-04-30T00:00:00.000Z"
}
```

**Duplicate Email (`409 Conflict`):**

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

## Database Schema

MongoDB collection `subscribers` defined in [prisma/schema.prisma](prisma/schema.prisma):

- `id` (`String`, `@db.ObjectId`, primary key)
- `email` (`String`, `@unique`, normalized lowercase)
- `status` (`SubscriberStatus`: `PENDING` | `VERIFIED` | `UNSUBSCRIBED`, default `PENDING`)
- `createdAt`, `updatedAt` (`DateTime`)

---

## Available Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start NestJS server in watch mode (`nest start --watch`) |
| `pnpm build` | Compile production build (`dist/`) |
| `pnpm start:prod` | Run compiled production server (`node dist/main`) |
| `pnpm start:debug` | Start in debug watch mode |
| `pnpm lint` | Run ESLint with auto-fix |
| `pnpm format` | Format `src/` and `test/` with Prettier |
| `pnpm test` | Run Jest unit tests |
| `pnpm test:watch` | Run Jest in watch mode |
| `pnpm test:cov` | Run Jest with coverage report |
| `pnpm test:e2e` | Run end-to-end tests (`test/jest-e2e.json`) |

---

## CI/CD Workflows

- `.github/workflows/deploy.yml`: Build/push GHCR image & deploy to VPS.
- `.github/workflows/merge-forward-feat.yml`: Automated merge-forward workflow.
- `.github/workflows/pr-description.yml`: PR description validation/automation.

---

## Project Structure

```text
prisma/
└── schema.prisma                     # MongoDB Subscriber model & enum
src/
├── main.ts                           # Bootstrap, /api prefix, CORS, ValidationPipe, Swagger
├── app.module.ts                     # Root module
├── app.controller.ts / app.service.ts # Health endpoint (GET /api/)
├── prisma.module.ts / prisma.service.ts # Prisma client lifecycle
├── common/
│   ├── filters/all-exceptions.filter.ts  # Global error filter (incl. Prisma P2002 -> 409)
│   ├── interceptors/transform.interceptor.ts # Standard { success, data, timestamp } wrapper
│   └── middleware/                   # Request logger middleware
└── subscriber/
    ├── subscriber.module.ts
    ├── subscriber.controller.ts      # POST /api/subscribers/register
    ├── subscriber.service.ts         # Email normalization & Prisma create
    ├── subscriber.service.spec.ts    # Unit tests
    └── dto/                          # RegisterSubscriberDto
test/                                 # E2E tests
```

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| Connection refused to MongoDB | Verify `DATABASE_URL` in `.env` and network access to your MongoDB host |
| `409 Conflict` (`P2002`) | Email already registered in `subscribers` collection |
| CORS errors | Add the caller origin (e.g. `https://zentrix.cash`) to `ALLOWED_ORIGINS` |
| Docker network `npm_network` not found | Run `docker network create npm_network` before `docker compose up -d` |

---

## License

UNLICENSED — Private project
