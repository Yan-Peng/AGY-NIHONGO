# =============================================================================
# Stage 1: Install dependencies (cached unless package*.json changes)
# =============================================================================
FROM node:22-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then \
      npm ci --no-audit --no-fund || npm install --no-audit --no-fund; \
    else \
      npm install --no-audit --no-fund; \
    fi

# =============================================================================
# Stage 2: CI quality gate (usage: docker build --target test .)
# =============================================================================
FROM deps AS test
WORKDIR /app

COPY . .
RUN npm run lint \
  && npm run typecheck \
  && npm test -- --ci

# =============================================================================
# Stage 3: Build production static bundle (Vite + StyleX + TypeScript)
# =============================================================================
FROM deps AS builder
WORKDIR /app

ARG VITE_BASE_PATH=/
ENV VITE_BASE_PATH=${VITE_BASE_PATH}

COPY . .
RUN npm run build

# =============================================================================
# Stage 4: Lightweight non-root Nginx runtime for SPA hosting
# =============================================================================
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1

CMD ["nginx", "-g", "daemon off;"]
