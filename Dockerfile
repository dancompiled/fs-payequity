# Stage 1: Build frontend
FROM node:18-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Ruby runtime
FROM ruby:3.3.1-slim

RUN apt-get update -qq && \
    apt-get install --no-install-recommends -y \
    build-essential libsqlite3-dev && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app/backend

# Install gems
COPY backend/Gemfile backend/Gemfile.lock ./
RUN bundle install --without test

# Copy backend code
COPY backend/ ./

# Copy built frontend into Rails public/ so it serves static files
COPY --from=frontend-build /app/frontend/dist/ ./public/

# Persistent volume for SQLite
RUN mkdir -p /data

ENV RAILS_ENV=development
ENV SECRET_KEY_BASE=dev-secret-key-change-in-production
ENV JWT_SECRET_KEY=dev-jwt-secret-change-in-production

# Startup script
RUN cat > /app/start.sh <<'SCRIPT'
#!/bin/bash
set -e

# Symlink SQLite DB to persistent volume
mkdir -p /data
ln -sf /data/development.sqlite3 /app/backend/db/development.sqlite3

cd /app/backend
bin/rails db:prepare
bin/rails db:seed

exec bin/rails server -b 0.0.0.0 -p 4000
SCRIPT
RUN chmod +x /app/start.sh

EXPOSE 4000

CMD ["/app/start.sh"]
