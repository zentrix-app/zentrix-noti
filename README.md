# Zentrix Notification Service

NestJS service that stores waitlist subscribers in MongoDB through Prisma and exposes the registration API used by `zentrix-landingpage`.

## Flows

### Integration

```mermaid
flowchart LR
    User["Visitor (Browser)"] --> LP["zentrix-landingpage\nPOST /api/subscribers/register"]
    LP -->|"NOTI_API_BASE"| Proxy["Reverse Proxy\n(npm_network)"]
    Proxy --> App["zentrix-noti (NestJS :5000)\nGlobal Prefix: /api"]
    App --> Prisma["Prisma ORM"]
    Prisma --> Mongo[("MongoDB\n(collection: subscribers)")]
```

### Subscriber registration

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

## Local development

Requires Node.js 20+, pnpm, and reachable MongoDB. Configure `.env` with `DATABASE_URL`, `PORT` (default `5000`), and `ALLOWED_ORIGINS` (comma-separated caller origins), then:

```bash
pnpm install
pnpm prisma generate
pnpm prisma db push
pnpm dev
```

Health check: `GET http://localhost:5000/api/`. Swagger: `http://localhost:5000/api/docs`.

## API

`POST /api/subscribers/register` accepts `{ "email": "user@example.com" }`. Valid email is trimmed and lowercased; a new subscriber returns `201`, and a duplicate returns `409`.

```bash
curl -X POST http://localhost:5000/api/subscribers/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com"}'
```

## Deployment

The [Docker Compose configuration](docker-compose.yml) runs `ghcr.io/zentrix-app/zentrix-noti:latest` on the external `npm_network` and expects `.env` alongside the compose file, including the MongoDB `DATABASE_URL`.

```bash
docker network create npm_network
docker compose up -d
docker compose logs -f noti
```

The subscriber model and unique email constraint are defined in [`prisma/schema.prisma`](prisma/schema.prisma). CI deployment is configured in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
