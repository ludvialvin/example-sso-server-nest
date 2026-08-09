FROM node:22-alpine AS builder

RUN corepack enable && corepack prepare pnpm@11.1.1 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

FROM node:22-alpine AS runner

RUN corepack enable && corepack prepare pnpm@11.1.1 --activate

ENV NODE_ENV=production
WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN apk add --no-cache make g++ python3 \
    && pnpm install --prod --frozen-lockfile \
    && apk del make g++ python3

COPY --from=builder /app/dist ./dist

EXPOSE 3001
CMD ["node", "dist/main"]
