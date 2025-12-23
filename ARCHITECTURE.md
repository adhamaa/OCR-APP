# 🎯 OCR Application - Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         User Browser                         │
│                    (http://localhost:3000)                   │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ HTTP/REST API
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                    Next.js Frontend                          │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  • File Upload UI (Drag & Drop)                     │   │
│  │  • Text Display Component                           │   │
│  │  • History View                                     │   │
│  │  • Tailwind CSS Styling                             │   │
│  └─────────────────────────────────────────────────────┘   │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ Axios HTTP Requests
                       │
┌──────────────────────▼──────────────────────────────────────┐
│              Node.js Express Backend                         │
│                (http://localhost:4000)                       │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  API Routes                                          │   │
│  │  • POST /api/ocr/upload                             │   │
│  │  • GET  /api/ocr/history                            │   │
│  │  • GET  /api/ocr/:id                                │   │
│  └─────────────────────┬───────────────────────────────┘   │
│                        │                                     │
│  ┌─────────────────────▼───────────────────────────────┐   │
│  │  OCR Service                                         │   │
│  │  • Tesseract.js (Image OCR)                         │   │
│  │  • pdf-parse (PDF Text Extraction)                  │   │
│  │  • Confidence Score Calculation                     │   │
│  └─────────────────────┬───────────────────────────────┘   │
│                        │                                     │
│  ┌─────────────────────▼───────────────────────────────┐   │
│  │  File Storage                                        │   │
│  │  • Multer (File Upload Handler)                     │   │
│  │  • Local Filesystem (./uploads/)                    │   │
│  └─────────────────────────────────────────────────────┘   │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ Drizzle ORM
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                   SQLite Database                            │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Table: ocr_results                                  │   │
│  │  • id (TEXT, PRIMARY KEY)                           │   │
│  │  • filename (TEXT)                                  │   │
│  │  • text (TEXT)                                      │   │
│  │  • confidence (REAL)                                │   │
│  │  • file_type (TEXT)                                 │   │
│  │  • created_at (TEXT)                                │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### Upload and Process Flow

```
1. User selects file (image/PDF)
        ↓
2. Frontend validates file type and size
        ↓
3. File sent to POST /api/ocr/upload
        ↓
4. Multer saves file to ./uploads/
        ↓
5. OCR Service processes file:
   • If image → Tesseract.js
   • If PDF → pdf-parse
        ↓
6. Extract text + confidence score
        ↓
7. Save result to SQLite database
        ↓
8. Return result to frontend
        ↓
9. Display extracted text to user
```

### History Retrieval Flow

```
1. User opens app / clicks refresh
        ↓
2. Frontend calls GET /api/ocr/history
        ↓
3. Backend queries database (latest 10)
        ↓
4. Return array of results
        ↓
5. Display in history section
```

## Technology Stack

### Frontend Stack
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Build Tool**: Next.js built-in

### Backend Stack
- **Runtime**: Node.js
- **Framework**: Express
- **Language**: TypeScript
- **OCR Engine**: Tesseract.js
- **PDF Parser**: pdf-parse
- **File Upload**: Multer
- **Database**: SQLite
- **ORM**: Drizzle ORM

### Development Tools
- **Monorepo**: Turborepo
- **Package Manager**: npm workspaces
- **Type Checking**: TypeScript
- **Code Formatting**: Prettier
- **Linting**: ESLint

## File Type Support

| File Type | Extension | MIME Type | Processing Method |
|-----------|-----------|-----------|-------------------|
| JPEG | .jpg, .jpeg | image/jpeg | Tesseract.js |
| PNG | .png | image/png | Tesseract.js |
| GIF | .gif | image/gif | Tesseract.js |
| WEBP | .webp | image/webp | Tesseract.js |
| PDF | .pdf | application/pdf | pdf-parse |

## Security Considerations

- File size limited to 10MB
- File type validation on both frontend and backend
- CORS enabled for localhost development
- Files stored with unique names to prevent overwrites
- UUID-based database IDs

## Performance Optimizations

- Tesseract worker reuse (singleton pattern)
- Database indexes on created_at for history queries
- File streaming for large files
- SQLite WAL mode for better concurrency

## Scalability Considerations

### Current Limitations
- Single server instance
- Local file storage
- SQLite (single file database)

### Future Improvements
- Add Redis for caching
- Implement cloud storage (S3, Azure Blob)
- Use PostgreSQL for production
- Add job queue for async processing
- Implement load balancing
- Add CDN for static assets

## Monitoring & Debugging

### Logs
- Backend logs to console
- Database operations logged
- File upload status logged

### Health Check
- Endpoint: `GET /health`
- Returns: `{ status: 'ok', timestamp: '...' }`

### Database Inspection
```bash
cd apps/api
npm run db:studio
```

## Error Handling

- Frontend displays user-friendly error messages
- Backend returns structured error responses
- File validation prevents invalid uploads
- OCR failures handled gracefully
- Database errors logged and reported
