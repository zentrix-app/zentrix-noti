FROM node:20-alpine AS builder

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy package configuration
COPY package.json pnpm-lock.yaml ./
# Copy prisma directory to generate client
COPY prisma ./prisma/

# Install all dependencies
RUN pnpm install

# Copy all code and build
COPY . .
RUN pnpm prisma generate
RUN pnpm run build

# Stage 2: Run
FROM node:20-alpine

WORKDIR /app
ENV NODE_ENV=production

RUN npm install -g pnpm

# Copy package files and prisma schema
COPY package.json pnpm-lock.yaml ./
COPY prisma ./prisma/

# Install production deps AND prisma (needed for db push at runtime)
RUN pnpm install --prod --frozen-lockfile && pnpm add prisma

# Generate Prisma client in stage-2
RUN pnpm prisma generate

# Copy built files from builder stage
COPY --from=builder /app/dist ./dist

# Expose port
EXPOSE 5000

# Launch command
CMD ["sh", "-c", "pnpm prisma db push --skip-generate 2>&1 || true; pnpm run start:prod"]

