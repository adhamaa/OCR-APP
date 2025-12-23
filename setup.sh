#!/bin/bash

echo "================================"
echo "OCR App - Quick Setup Script"
echo "================================"
echo ""
echo "This OCR app uses pure JavaScript libraries!"
echo "No system dependencies required."
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
echo "[1/4] Checking Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo -e "${GREEN}✓ Node.js ${NODE_VERSION} is installed${NC}"
else
    echo -e "${YELLOW}⚠️  Node.js not found${NC}"
    echo "Please install Node.js >= 18.0.0 from: https://nodejs.org/"
    exit 1
fi

# Check if npm is installed
echo "[2/4] Checking npm..."
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    echo -e "${GREEN}✓ npm ${NPM_VERSION} is installed${NC}"
else
    echo -e "${YELLOW}⚠️  npm not found${NC}"
    echo "Please install npm (comes with Node.js)"
    exit 1
fi

# Install dependencies
echo ""
echo "[3/4] Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo -e "${YELLOW}⚠️  Failed to install dependencies${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Dependencies installed${NC}"

# Setup database
echo ""
echo "[4/4] Setting up database..."
cd apps/api

# Create .env if it doesn't exist
if [ ! -f .env ]; then
    echo "DATABASE_URL=./db/sqlite.db" > .env
    echo "PORT=3001" >> .env
    echo "UPLOAD_DIR=./uploads" >> .env
    echo -e "${GREEN}✓ Created .env file${NC}"
else
    echo -e "${GREEN}✓ .env file already exists${NC}"
fi

# Run migrations
npm run db:generate
npm run db:migrate

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Database setup complete${NC}"
else
    echo -e "${YELLOW}⚠️  Database setup had issues${NC}"
fi

cd ../..

echo ""
echo "================================"
echo -e "${GREEN}✓ Setup Complete!${NC}"
echo "================================"
echo ""
echo "To start the application:"
echo "  npm run dev"
echo ""
echo "The application will be available at:"
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:3001"
echo ""
