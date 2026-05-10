# Stage 1: Build
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

# Stage 2: Runtime
FROM node:20-alpine

# Security: Install updates and security patches
RUN apk update && apk upgrade && rm -rf /var/cache/apk/*

WORKDIR /app

# Security: Don't run as root
RUN addgroup -S devsec && adduser -S devsec -G devsec
USER devsec

COPY --from=build /app/node_modules ./node_modules
COPY . .

# Security: Create logs directory with correct permissions
USER root
RUN mkdir -p /app/logs && chown -R devsec:devsec /app/logs
USER devsec

EXPOSE 5000

ENV NODE_ENV=production

CMD ["node", "server.js"]
