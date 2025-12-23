# Frontend Web App

Next.js frontend for the OCR application.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy environment file:
   ```bash
   cp .env.example .env.local
   ```

3. Start development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000)

## Environment Variables

Create a `.env.local` file with:
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

## Features

- File upload (images and PDFs)
- Real-time OCR processing
- Text extraction results
- Copy to clipboard
- Processing history
- Responsive design

## Scripts

- `npm run dev` - Development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run linter
