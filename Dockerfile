FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@latest --activate
WORKDIR /app

# Install dependencies
FROM base AS deps
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/api/package.json apps/api/
COPY packages/agent-core/package.json packages/agent-core/
COPY packages/agent-email/package.json packages/agent-email/
COPY packages/agent-planner/package.json packages/agent-planner/
COPY packages/agent-reporting/package.json packages/agent-reporting/
COPY packages/ai-provider/package.json packages/ai-provider/
COPY packages/auth/package.json packages/auth/
COPY packages/config/package.json packages/config/
COPY packages/database/package.json packages/database/
COPY packages/shared/package.json packages/shared/
COPY packages/integrations/outlook/package.json packages/integrations/outlook/
COPY packages/integrations/gmail/package.json packages/integrations/gmail/
COPY packages/integrations/calendar/package.json packages/integrations/calendar/
COPY packages/integrations/slack/package.json packages/integrations/slack/
RUN pnpm install --frozen-lockfile

# Build
FROM deps AS build
COPY . .
RUN pnpm --filter @desk-kaiser/api... build

# Production image
FROM node:22-alpine AS runner
RUN corepack enable && corepack prepare pnpm@latest --activate
WORKDIR /app

# Create non-root user
RUN addgroup -S deskkaiser && adduser -S deskkaiser -G deskkaiser
RUN mkdir -p /app/data && chown -R deskkaiser:deskkaiser /app/data

COPY --from=build /app .

ENV NODE_ENV=production
ENV DB_PATH=/app/data/desk-kaiser.db
ENV PORT=3000
ENV HOST=0.0.0.0

EXPOSE 3000
VOLUME ["/app/data"]

USER deskkaiser
CMD ["node", "apps/api/dist/index.js"]
