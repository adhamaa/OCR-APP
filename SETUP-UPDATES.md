# 🔄 Setup Scripts Updated!

## What's New

The setup scripts (`setup.sh` and `setup.bat`) have been enhanced with automatic dependency installation!

### ✨ New Features

#### 1. **OS Detection** (Unix/Linux/macOS)
- Automatically detects your operating system
- Identifies Linux distribution (Debian, RedHat, Arch)
- Adapts installation commands accordingly

#### 2. **Automatic GraphicsMagick Installation**
- **Linux (Debian/Ubuntu):** Uses `apt-get`
- **Linux (RedHat/CentOS/Fedora):** Uses `dnf` or `yum`
- **Linux (Arch):** Uses `pacman`
- **macOS:** Uses Homebrew (if installed)
- **Windows:** Interactive installer download with options

#### 3. **Verification & Validation**
- Checks if GraphicsMagick is already installed
- Verifies installation after completion
- Provides clear error messages if installation fails

#### 4. **Enhanced User Experience**
- Color-coded output (✓ ✗ ⚠)
- Step-by-step progress indicators
- Helpful error messages with solutions
- Comprehensive completion summary

---

## 🚀 How to Use

### Unix/Linux/macOS

```bash
# Make executable (if not already)
chmod +x setup.sh

# Run the setup
./setup.sh
```

**What it does:**
1. Detects your OS
2. Installs GraphicsMagick automatically
3. Installs Node.js dependencies
4. Sets up environment files
5. Creates required directories
6. Runs database migrations

**Sudo Access:**
- May prompt for password to install GraphicsMagick
- Required for system package manager (apt, yum, pacman)

---

### Windows

```cmd
setup.bat
```

**What it does:**
1. Checks for GraphicsMagick
2. If not found, offers 3 options:
   - **Option 1:** Automatic download and install (recommended)
   - **Option 2:** Manual installation with browser
   - **Option 3:** Skip (not recommended)
3. Installs Node.js dependencies
4. Sets up environment files
5. Creates required directories
6. Runs database migrations

**Administrator Access:**
- GraphicsMagick installer may require admin rights
- Right-click installer and "Run as Administrator" if needed

---

## 📋 What Gets Installed

### System Dependencies
- **GraphicsMagick** (required for PDF processing)
  - Version: Latest stable (1.3.x)
  - Location: System PATH
  - Used by: pdf2pic for PDF to image conversion

### Node.js Dependencies
All packages in `package.json` including:
- Frontend packages (Next.js, React, etc.)
- Backend packages (Express, Tesseract.js, etc.)
- New OCR packages (pdf2pic, sharp, canvas)

### Configuration Files
- `apps/api/.env` (backend configuration)
- `apps/web/.env.local` (frontend configuration)

### Directories
- `apps/api/uploads/` (file upload storage)

### Database
- SQLite database initialized with schema
- Tables created for OCR results

---

## 🔍 OS-Specific Details

### Linux (Debian/Ubuntu)
```bash
# Installs via:
sudo apt-get update
sudo apt-get install -y graphicsmagick
```

### Linux (RedHat/CentOS/Fedora)
```bash
# Installs via:
sudo dnf install -y GraphicsMagick
# or
sudo yum install -y GraphicsMagick
```

### Linux (Arch)
```bash
# Installs via:
sudo pacman -S --noconfirm graphicsmagick
```

### macOS
```bash
# Requires Homebrew
brew install graphicsmagick

# If Homebrew not installed, script will prompt to install it first
```

### Windows
- Downloads installer from SourceForge
- Interactive GUI installation
- Automatic PATH configuration option
- Fallback to manual installation if download fails

---

## 🛠️ Troubleshooting

### "GraphicsMagick installation failed"

**Linux/Mac:**
- Check internet connection
- Ensure you have sudo/admin privileges
- Try manual installation from package manager

**Windows:**
- Ensure you have admin rights
- Check antivirus isn't blocking download
- Use Option 2 for manual installation

### "Homebrew not found" (macOS)

Install Homebrew first:
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

Then run setup.sh again.

### "Permission denied" (Linux/Mac)

Make the script executable:
```bash
chmod +x setup.sh
```

### "npm install failed"

- Check Node.js is installed: `node --version`
- Clear npm cache: `npm cache clean --force`
- Delete node_modules and try again

### "Database migration issues"

Usually safe to ignore if setting up for the first time. The database will be created on first run.

---

## ✅ Verification

After setup completes, verify installation:

```bash
# Check GraphicsMagick
gm version

# Should output:
# GraphicsMagick 1.3.x YYYY-MM-DD Q16

# Check Node.js dependencies
npm list --depth=0

# Start the application
npm run dev
```

---

## 🔄 Running Setup Again

Safe to run multiple times:
- Skips already installed components
- Updates dependencies if needed
- Recreates missing files only
- Won't overwrite existing `.env` files

---

## 🎯 Manual Installation (If Needed)

If automatic installation fails, follow:
- [GRAPHICSMAGICK-SETUP.md](GRAPHICSMAGICK-SETUP.md) - Detailed manual setup
- [ENHANCED-OCR-FEATURES.md](ENHANCED-OCR-FEATURES.md) - Feature documentation

---

## 💡 Tips

1. **Run as regular user first** - Script will prompt for sudo when needed
2. **Check output carefully** - Look for ✓ (success) or ✗ (failure) indicators
3. **Keep terminal open** - Don't close during installation
4. **Restart terminal** after installation completes (especially on Windows)
5. **Check PATH** - Ensure GraphicsMagick is accessible: `gm version`

---

## 📊 What Success Looks Like

```
================================
✓ Setup Complete!
================================

Installed components:
  ✓ GraphicsMagick (for PDF processing)
  ✓ Node.js dependencies
  ✓ Environment files
  ✓ Database schema

To start the application:
  npm run dev

Access points:
  Frontend: http://localhost:3000
  Backend:  http://localhost:4000
```

---

## 🆘 Still Having Issues?

1. Check system requirements:
   - Node.js 18+ installed
   - npm 10+ installed
   - Internet connection active
   - Sufficient disk space (500MB+)

2. Try manual steps:
   - Install GraphicsMagick manually
   - Run `npm install` manually
   - Copy `.env.example` files manually
   - Run `npm run db:migrate` manually

3. Check documentation:
   - [README.md](README.md) - Main documentation
   - [GRAPHICSMAGICK-SETUP.md](GRAPHICSMAGICK-SETUP.md) - Manual setup
   - [QUICKSTART.md](QUICKSTART.md) - Quick start guide

---

## 🎉 Next Steps

After successful setup:

1. **Start the application:**
   ```bash
   npm run dev
   ```

2. **Access the frontend:**
   - Open http://localhost:3000
   - Upload a test PDF
   - See the enhanced OCR in action!

3. **Read the docs:**
   - [ENHANCED-OCR-FEATURES.md](ENHANCED-OCR-FEATURES.md) - New features
   - [COMMANDS.md](COMMANDS.md) - All available commands

---

**Happy OCR processing! 🎯**
