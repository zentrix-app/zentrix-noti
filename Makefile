.PHONY: dev-up dev-down prod-up prod-down logs prune migrate generate

# Local Development
dev-up:
	docker network create zentrix-noti 2>/dev/null || true
	docker-compose up -d mongodb

dev-down:
	docker compose down

# Production / VPS
prod-up:
	docker network create zentrix-noti 2>/dev/null || true
	docker compose up -d --build noti

prod-down:
	docker compose stop noti

# Utils
logs:
	docker compose logs -f noti

prune:
	docker image prune -f

# Database
migrate:
	pnpm prisma migrate dev

generate:
	pnpm prisma generate
