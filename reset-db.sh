#!/bin/bash

echo "Resetting database..."
cd apps/api

# Remove old database
if [ -f sqlite.db ]; then
    rm sqlite.db
    echo "✓ Removed old database"
fi

# Run migrations to create new database with correct schema
npm run db:migrate

echo ""
echo "✓ Database reset complete!"
echo "Now run: npm run dev"
