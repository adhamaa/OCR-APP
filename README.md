# OCR Application

A full-stack OCR (Optical Character Recognition) application built with Next.js, Node.js, TypeScript, and Drizzle ORM in a Turborepo monorepo.

## 🚀 Features

- **Multi-format Support**: Extract text from images (JPEG, PNG, GIF, WEBP) and PDF files
- **Real-time Processing**: Fast OCR processing with confidence scores
- **History Tracking**: View and manage previously processed documents
- **Modern UI**: Clean, responsive interface built with Next.js and Tailwind CSS
- **Type-safe**: Full TypeScript support across frontend and backend
- **Database Storage**: SQLite database with Drizzle ORM for result persistence

## 📁 Project Structure

```
ocr-app/
├── apps/
│   ├── web/                # Next.js frontend application
│   │   ├── src/
│   │   │   ├── app/       # Next.js app router
│   │   │   └── ...
│   │   └── package.json
│   └── api/                # Node.js TypeScript backend
│       ├── src/
│       │   ├── db/        # Drizzle ORM configuration
│       │   ├── routes/    # API routes
│       │   ├── services/  # Business logic
│       │   └── index.ts   # Server entry point
│       └── package.json
├── packages/
│   └── types/             # Shared TypeScript types
└── package.json           # Root package.json
```

## 🛠️ Tech Stack

### Frontend (apps/web)
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS framework
- **Axios**: HTTP client for API requests

### Backend (apps/api)
- **Node.js**: JavaScript runtime
- **Express**: Web framework
- **TypeScript**: Type-safe development
- **Tesseract.js**: OCR engine for image processing
- **PDF.js (pdfjs-dist)**: Pure JavaScript PDF rendering
- **Sharp**: Image preprocessing for better OCR accuracy
- **Drizzle ORM**: Type-safe database toolkit
- **SQLite**: Lightweight database
- **Multer**: File upload handling

### Monorepo
- **Turborepo**: High-performance build system
- **npm workspaces**: Package management

## 📦 Installation

### Prerequisites
- Node.js >= 18.0.0
- npm >= 10.0.0
- **No system dependencies required!** All PDF processing uses pure JavaScript

### Quick Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Backend (.env in apps/api):
   ```bash
   cd apps/api
   cp .env.example .env
   ```

   Frontend (.env.local in apps/web):
   ```bash
   cd apps/web
   cp .env.example .env.local
   ```

4. **Initialize the database**
   ```bash
   cd apps/api
   npm run db:migrate
   ```

## 🚀 Running the Application

### Development Mode

Run both frontend and backend:
```bash
npm run dev
```

Or run them separately:

**Backend:**
```bash
cd apps/api
npm run dev
```
Server runs on: http://localhost:4000

**Frontend:**
```bash
cd apps/web
npm run dev
```
Frontend runs on: http://localhost:3000

### Production Build

```bash
npm run build
```

## 📝 API Endpoints

### POST /api/ocr/upload
Upload and process a file with OCR.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: file (image or PDF)

**Response:**
```json
{
  "id": "uuid",
  "filename": "document.pdf",
  "text": "Extracted text...",
  "confidence": 0.95,
  "createdAt": "2025-12-16T..."
}
```

### GET /api/ocr/history
Get list of processed documents.

**Query Parameters:**
- `limit` (optional): Number of results (default: 10)

**Response:**
```json
[
  {
    "id": "uuid",
    "filename": "document.pdf",
    "text": "Extracted text...",
    "confidence": 0.95,
    "createdAt": "2025-12-16T..."
  }
]
```

### GET /api/ocr/:id
Get a specific OCR result by ID.

**Response:**
```json
{
  "id": "uuid",
  "filename": "document.pdf",
  "text": "Extracted text...",
  "confidence": 0.95,
  "fileType": "application/pdf",
  "fileSize": 1024,
  "createdAt": "2025-12-16T..."
}
```

## 🗃️ Database Schema

### ocr_results Table
- `id` (TEXT, PRIMARY KEY): Unique identifier
- `filename` (TEXT): Original filename
- `original_path` (TEXT): File path on server
- `text` (TEXT): Extracted text content
- `confidence` (REAL): OCR confidence score (0-1)
- `file_type` (TEXT): MIME type of file
- `file_size` (INTEGER): File size in bytes
- `created_at` (TEXT): Timestamp of creation

## 🔧 Available Scripts

### Root
- `npm run dev`: Run all apps in development mode
- `npm run build`: Build all apps
- `npm run lint`: Lint all apps
- `npm run clean`: Clean all build artifacts

### Backend (apps/api)
- `npm run dev`: Start development server with hot reload
- `npm run build`: Build TypeScript to JavaScript
- `npm run start`: Start production server
- `npm run db:migrate`: Run database migrations
- `npm run db:studio`: Open Drizzle Studio

### Frontend (apps/web)
- `npm run dev`: Start Next.js development server
- `npm run build`: Build Next.js application
- `npm run start`: Start Next.js production server
- `npm run lint`: Run ESLint

## 📄 Environment Variables

### Backend (apps/api/.env)
```env
PORT=4000
DATABASE_URL=./sqlite.db
UPLOAD_DIR=./uploads
```

### Frontend (apps/web/.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

## 🔐 File Upload Limits

- Maximum file size: 10MB
- Supported formats:
  - Images: JPEG, PNG, GIF, WEBP
  - Documents: PDF

## 🎨 UI Features

- Drag-and-drop file upload
- Real-time processing status
- Confidence score display
- Copy-to-clipboard functionality
- Recent history view with pagination
- Responsive design for mobile and desktop

## 🐛 Troubleshooting

### Port Already in Use
If ports 3000 or 4000 are in use:
- Change `PORT` in `apps/api/.env`
- Update `NEXT_PUBLIC_API_URL` in `apps/web/.env.local`

### Database Issues
Reset the database:
```bash
cd apps/api
rm sqlite.db
npm run db:migrate
```

### Tesseract Worker Issues
If OCR processing fails, the Tesseract worker will auto-initialize on the first request.

## 📦 Adding New Dependencies

For workspace-specific dependencies:
```bash
cd apps/web  # or apps/api
npm install package-name
```

For shared dependencies:
```bash
npm install -w packages/types package-name
```

## 🔨 Development Tips

1. **Hot Reload**: Both frontend and backend support hot reload in development
2. **Type Safety**: Use the shared types package for consistent types across apps
3. **Database Inspection**: Use Drizzle Studio to inspect the database:
   ```bash
   cd apps/api
   npm run db:studio
   ```

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Drizzle ORM Documentation](https://orm.drizzle.team/docs/overview)
- [Turborepo Documentation](https://turbo.build/repo/docs)
- [Tesseract.js Documentation](https://tesseract.projectnaptha.com/)

## 🤝 Contributing

1. Create a new branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

MIT License - feel free to use this project for learning and development.
