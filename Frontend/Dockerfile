# syntax=docker/dockerfile:1
# Multi-stage Dockerfile for Next.js using `next build` + `next start`
# Uses node:20-alpine (Next.js requires Node >=20.9)

FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app

# ---- deps stage: install dependencies ----
FROM base AS deps
COPY package.json package-lock.json* yarn.lock* pnpm-lock.yaml* ./
# Use npm install; add --legacy-peer-deps if your deps require it
RUN npm install --legacy-peer-deps

# ---- builder stage: copy source and build ----
FROM base AS builder
# copy node_modules from deps stage (not from builder!)
COPY --from=deps /app/node_modules ./node_modules
# copy source
COPY . .
# build the Next.js app
RUN npm run build

# ---- runner stage: only runtime artifacts ----
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0

# create non-root user
RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 nextjs

# copy only what's needed for runtime
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=deps    /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

USER nextjs
EXPOSE 3000

# ensure package.json has start script "next start -p 3000"
CMD ["npm", "start"]
