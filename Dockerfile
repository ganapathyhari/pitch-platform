# ─── Stage 1: Build ───────────────────────────────────────────────────────────
# Uses pnpm (matches the lockfile format — pnpm v9)
FROM node:22-alpine AS builder

# Enable corepack so pnpm is available without a separate install
# Pin pnpm to v9 to match the lockfile format and preserve pre-v10 install behavior
RUN corepack enable && corepack prepare pnpm@9 --activate

WORKDIR /app

# Copy manifests first — layer cache: only reinstall when these change
COPY package.json pnpm-lock.yaml ./

# Install all deps (including devDeps needed for Vite build)
# Use --no-frozen-lockfile so pnpm can reconcile the vite override in
# package.json that is not yet recorded in pnpm-lock.yaml.
RUN pnpm install --no-frozen-lockfile

# Copy source and build
COPY . .

# Build the Vite React app → ./dist
RUN pnpm build


# ─── Stage 2: Runtime ─────────────────────────────────────────────────────────
# Minimal image — only the built dist + the Express server + its two deps.
# No build tools, no source code, no secrets.
FROM node:22-alpine AS runtime

WORKDIR /app

# Install only the two production server packages
RUN npm install --no-package-lock --no-save \
    express@4.21.2 \
    http-proxy-middleware@3.0.3

# Copy built assets from builder
COPY --from=builder /app/dist ./dist

# Copy the production server
COPY server.js ./

# Non-root user — compliant with IBM container security policy
RUN addgroup -S pitch && adduser -S pitch -G pitch
USER pitch

# PORT is injected by Railway / Code Engine at runtime
ENV PORT=3000
ENV HOST=0.0.0.0

EXPOSE 3000

# LLM_API_KEY must be set as a runtime environment variable.
# It is never baked into this image.
CMD ["node", "server.js"]
