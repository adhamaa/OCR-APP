# Command Reference Guide

## 📦 Package Manager Commands

### Root Level Commands

#### Install Dependencies
```bash
npm install              # Install all dependencies for all workspaces
```

#### Run All Apps
```bash
npm run dev             # Run all apps in development mode
npm run build           # Build all apps for production
npm run lint            # Lint all apps
npm run clean           # Clean all build artifacts
```

---

### Backend Commands (apps/api)

#### Navigation
```bash
cd apps/api
```

#### Development
```bash
npm run dev             # Start development server with hot reload (tsx watch)
npm run build           # Compile TypeScript to JavaScript
npm run start           # Start production server
npm run lint            # Run ESLint
npm run clean           # Remove dist folder
```

#### Database
```bash
npm run db:migrate      # Run database migrations
npm run db:generate     # Generate migration files
npm run db:push         # Push schema changes to database
npm run db:studio       # Open Drizzle Studio (database GUI)
```

#### Testing API
```bash
# Health check
curl http://localhost:4000/health

# Upload file
curl -X POST http://localhost:4000/api/ocr/upload \
  -F "file=@path/to/image.jpg"

# Get history
curl http://localhost:4000/api/ocr/history

# Get specific result
curl http://localhost:4000/api/ocr/<id>
```

---

### Frontend Commands (apps/web)

#### Navigation
```bash
cd apps/web
```

#### Development
```bash
npm run dev             # Start Next.js development server
npm run build           # Build Next.js for production
npm run start           # Start Next.js production server
npm run lint            # Run Next.js linter
npm run clean           # Remove .next folder
```

---

### Shared Types Package (packages/types)

#### Navigation
```bash
cd packages/types
```

#### Development
```bash
npm run build           # Compile TypeScript types
npm run clean           # Remove dist folder
```

---

## 🔧 Installation Commands

### Install Specific Package

#### To Root
```bash
npm install <package-name> -w <workspace-name>
```

#### To Backend
```bash
npm install <package-name> -w api
# or
cd apps/api && npm install <package-name>
```

#### To Frontend
```bash
npm install <package-name> -w web
# or
cd apps/web && npm install <package-name>
```

### Install Dev Dependencies
```bash
npm install -D <package-name> -w <workspace-name>
```

### Examples
```bash
# Install express to backend
npm install express -w api

# Install React library to frontend
npm install react-icons -w web

# Install dev dependency to root
npm install -D prettier
```

---

## 🗃️ Database Commands

### SQLite Commands
```bash
# Access SQLite CLI
sqlite3 apps/api/sqlite.db

# Backup database
cp apps/api/sqlite.db apps/api/sqlite.db.backup

# Reset database
cd apps/api
rm sqlite.db
npm run db:migrate
```

### Drizzle Studio
```bash
cd apps/api
npm run db:studio
# Opens at http://localhost:4983
```

---

## 🚀 Deployment Commands

### Build for Production
```bash
# Build everything
npm run build

# Or build individually
cd apps/api && npm run build
cd apps/web && npm run build
```

### Start Production Servers
```bash
# Backend
cd apps/api
npm start

# Frontend (separate terminal)
cd apps/web
npm start
```

---

## 🧹 Cleanup Commands

### Clean Build Artifacts
```bash
npm run clean                          # Clean all
cd apps/api && npm run clean          # Clean backend
cd apps/web && npm run clean          # Clean frontend
```

### Remove All Dependencies
```bash
rm -rf node_modules apps/*/node_modules packages/*/node_modules
rm package-lock.json
npm install
```

### Reset Everything
```bash
# Remove all build artifacts and dependencies
rm -rf node_modules apps/*/node_modules packages/*/node_modules
rm -rf apps/api/dist apps/web/.next packages/types/dist
rm -rf apps/api/sqlite.db apps/api/uploads
rm package-lock.json

# Reinstall
npm install

# Reinitialize database
cd apps/api && npm run db:migrate
```

---

## 🔍 Debugging Commands

### Check Running Processes
```bash
# Check what's using port 3000
lsof -i :3000          # Mac/Linux
netstat -ano | findstr :3000   # Windows

# Check what's using port 4000
lsof -i :4000          # Mac/Linux
netstat -ano | findstr :4000   # Windows
```

### Kill Process
```bash
# Mac/Linux
kill -9 <PID>

# Windows
taskkill /PID <PID> /F
```

### View Logs
```bash
# Backend logs (if running in background)
tail -f apps/api/logs/*.log

# Frontend logs
# Visible in terminal where npm run dev was run
```

---

## 📊 Turbo Commands

### Run Specific Task
```bash
npx turbo run dev --filter=api      # Run only backend
npx turbo run dev --filter=web      # Run only frontend
```

### Force Rebuild
```bash
npx turbo run build --force
```

### Clear Turbo Cache
```bash
npx turbo clean
rm -rf .turbo
```

---

## 🔐 Environment Setup

### Copy Environment Files
```bash
# Backend
cp apps/api/.env.example apps/api/.env

# Frontend
cp apps/web/.env.example apps/web/.env.local
```

### Edit Environment Files
```bash
# Mac/Linux
nano apps/api/.env
nano apps/web/.env.local

# Windows
notepad apps/api/.env
notepad apps/web/.env.local
```

---

## 🧪 Testing Commands

### Test Upload
```bash
# Using curl
curl -X POST http://localhost:4000/api/ocr/upload \
  -F "file=@test-image.jpg"

# Using PowerShell (Windows)
$response = Invoke-WebRequest -Uri "http://localhost:4000/api/ocr/upload" `
  -Method Post -InFile "test-image.jpg"
```

---

## 📱 Quick Start Sequences

### First Time Setup
```bash
# Windows
setup.bat

# Mac/Linux
chmod +x setup.sh
./setup.sh
```

### Daily Development
```bash
# Single command from root
npm run dev

# Or start separately
# Terminal 1: Backend
cd apps/api && npm run dev

# Terminal 2: Frontend
cd apps/web && npm run dev
```

### Before Committing
```bash
npm run lint
npm run build
```

---

## 💡 Pro Tips

### Faster Installs
```bash
# Use --legacy-peer-deps if having issues
npm install --legacy-peer-deps
```

### Watch for Changes
```bash
# Backend already uses tsx watch
# Frontend already uses Next.js watch

# Watch types package
cd packages/types
npm run build -- --watch
```

### Check Package Versions
```bash
npm list                # All packages
npm list --depth=0      # Only top-level
npm outdated            # Check for updates
```

### Update Packages
```bash
npm update              # Update all
npm update <package>    # Update specific
```

---

## 🆘 Help Commands

```bash
npm help                # npm help
turbo --help           # Turbo help
next --help            # Next.js help
```

---

## 📝 Notes

- Always run `npm install` from the root directory
- Use workspace flags (`-w`) to install to specific apps
- Backend runs on port 4000, frontend on port 3000
- Database is at `apps/api/sqlite.db`
- Uploads are stored in `apps/api/uploads/`
