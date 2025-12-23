# Backend API

Node.js TypeScript backend for the OCR application.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy environment file:
   ```bash
   cp .env.example .env
   ```

3. Run database migrations:
   ```bash
   npm run db:migrate
   ```

4. Start development server:
   ```bash
   npm run dev
   ```

## Environment Variables

Create a `.env` file with:
```env
PORT=4000
DATABASE_URL=./sqlite.db
UPLOAD_DIR=./uploads
```

## API Routes

- `POST /api/ocr/upload` - Upload and process file
- `GET /api/ocr/history` - Get processing history
- `GET /api/ocr/:id` - Get specific result
- `GET /health` - Health check

## Database Commands

- `npm run db:migrate` - Run migrations
- `npm run db:studio` - Open Drizzle Studio

## Scripts

- `npm run dev` - Development mode with hot reload
- `npm run build` - Build TypeScript
- `npm run start` - Start production server
- `npm run lint` - Run linter
