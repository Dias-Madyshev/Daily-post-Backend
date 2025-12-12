#!/usr/bin/env bash
# exit on error
set -o errexit

# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Push database schema (for first deploy)
# npx prisma db push

# Run database migrations (uncomment for subsequent deploys)
# npx prisma migrate deploy

echo "Build completed successfully!"
