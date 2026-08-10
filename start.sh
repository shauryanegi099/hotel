#!/bin/sh
# Ensure the database exists and schema is up-to-date
npx prisma db push --skip-generate 2>/dev/null || echo "Prisma db push skipped (using existing db)"

# Run Next.js standalone server
node server.js
