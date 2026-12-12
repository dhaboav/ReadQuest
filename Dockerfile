# ============================================
# Stage 1: Base
# ============================================

FROM ghcr.io/pnpm/pnpm:12 AS base

RUN pnpm runtime set node 26 -g

WORKDIR /app


# ============================================
# Stage 2: Dependencies
# ============================================

FROM base AS dependencies

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN --mount=type=cache,id=pnpm,target=/var/cache/pnpm \
    pnpm install \
    --store-dir /var/cache/pnpm \
    --frozen-lockfile


# ============================================
# Stage 3: Build
# ============================================

FROM base AS builder

COPY --from=dependencies /app/node_modules ./node_modules

COPY . .

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN pnpm build

# ============================================
# Stage 4: Production
# ============================================

FROM node:26-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

COPY --from=builder --chown=node:node /app/public ./public

RUN mkdir -p .next && chown node:node .next

COPY --from=builder --chown=node:node /app/.next/standalone ./

COPY --from=builder --chown=node:node /app/.next/static ./.next/static

USER node

EXPOSE 3000

CMD ["node", "server.js"]
