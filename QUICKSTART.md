# Quick Start Guide

## 🚀 Fast Setup (Windows)

Run the setup script:
```bash
setup.bat
```

Then start the app:
```bash
npm run dev
```

## 🚀 Fast Setup (Mac/Linux)

```bash
chmod +x setup.sh
./setup.sh
npm run dev
```

## 📝 Manual Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   # Backend
   cd apps/api
   cp .env.example .env
   
   # Frontend
   cd ../web
   cp .env.example .env.local
   cd ../..
   ```

3. **Initialize database**
   ```bash
   cd apps/api
   npm run db:migrate
   cd ../..
   ```

4. **Start development servers**
   ```bash
   npm run dev
   ```

## 🌐 Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **Health Check**: http://localhost:4000/health

## 📤 Using the App

1. Open http://localhost:3000 in your browser
2. Click "Select File" and choose an image or PDF
3. Click "Extract Text"
4. View the extracted text and confidence score
5. Copy text or view history

## 🎯 Testing the API

### Upload a file:
```bash
curl -X POST http://localhost:4000/api/ocr/upload \
  -F "file=@path/to/your/image.jpg"
```

### Get history:
```bash
curl http://localhost:4000/api/ocr/history
```

## 🔧 Troubleshooting

### Port Already in Use
Change the ports in environment files:
- Backend: `apps/api/.env` → Change PORT
- Frontend: `apps/web/.env.local` → Update NEXT_PUBLIC_API_URL

### Dependencies Not Installing
```bash
rm -rf node_modules
rm package-lock.json
npm install
```

### Database Issues
```bash
cd apps/api
rm sqlite.db
npm run db:migrate
```

## 📦 Project Structure

```
OCR-APP/
├── apps/
│   ├── api/          # Backend (Node.js + Express)
│   └── web/          # Frontend (Next.js)
├── packages/
│   └── types/        # Shared TypeScript types
├── setup.bat         # Windows setup script
├── setup.sh          # Unix setup script
└── package.json      # Root package file
```

## 💡 Tips

- Use `npm run dev` from root to run both apps simultaneously
- Backend logs show upload directory and database location
- Files are saved in `apps/api/uploads/`
- Database is `apps/api/sqlite.db`
- Press Ctrl+C to stop the servers

## 📚 Next Steps

- Check [README.md](README.md) for full documentation
- Explore API endpoints in [apps/api/README.md](apps/api/README.md)
- Learn about frontend in [apps/web/README.md](apps/web/README.md)
