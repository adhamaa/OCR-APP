# 🔧 GraphicsMagick Installation Guide

GraphicsMagick is required for PDF to image conversion. Follow the instructions for your operating system:

---

## Windows

### Option 1: Download Installer (Recommended)

1. **Download GraphicsMagick:**
   - Visit: http://www.graphicsmagick.org/download.html
   - Download the latest Windows installer (e.g., `GraphicsMagick-1.3.40-Q16-win64-dll.exe`)

2. **Install:**
   - Run the installer
   - **IMPORTANT:** Check "Add application directory to your PATH"
   - Complete the installation

3. **Verify Installation:**
   ```cmd
   gm version
   ```
   Should display GraphicsMagick version info

4. **Restart Terminal:**
   - Close all terminal/command prompt windows
   - Open a new terminal
   - Navigate back to your project

### Option 2: Using Chocolatey

```powershell
# In PowerShell (Run as Administrator)
choco install graphicsmagick
```

---

## macOS

### Using Homebrew (Recommended)

```bash
# Install Homebrew if you haven't already
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install GraphicsMagick
brew install graphicsmagick

# Verify installation
gm version
```

### Using MacPorts

```bash
sudo port install GraphicsMagick
```

---

## Linux

### Ubuntu / Debian

```bash
# Update package list
sudo apt-get update

# Install GraphicsMagick
sudo apt-get install -y graphicsmagick

# Verify installation
gm version
```

### CentOS / RHEL / Fedora

```bash
# Using yum
sudo yum install -y GraphicsMagick

# Or using dnf (Fedora)
sudo dnf install -y GraphicsMagick

# Verify installation
gm version
```

### Arch Linux

```bash
sudo pacman -S graphicsmagick
```

---

## After Installation

### 1. Verify Installation

```bash
# Check GraphicsMagick
gm version

# Should output something like:
# GraphicsMagick 1.3.40 2023-01-14 Q16
```

### 2. Install Node.js Dependencies

```bash
# Navigate to your project
cd "d:/TESTING GROUND/2026/OCR-APP"

# Install all dependencies
npm install

# Or install API dependencies specifically
cd apps/api
npm install
```

### 3. Run Database Migration

```bash
cd apps/api
npm run db:migrate
```

### 4. Start the Application

```bash
# From project root
cd ../..
npm run dev
```

---

## Troubleshooting

### "gm: command not found"

**Solution:**
1. Verify GraphicsMagick is installed
2. Restart your terminal/command prompt
3. Check PATH environment variable includes GraphicsMagick

**Windows:**
```cmd
echo %PATH%
```

**Mac/Linux:**
```bash
echo $PATH
```

### "Could not execute GraphicsMagick"

**Solution:**
1. Ensure GraphicsMagick is in your PATH
2. Try running `gm version` in terminal
3. Restart VS Code or your terminal
4. Reinstall GraphicsMagick with installer option

### Canvas Build Errors (Windows)

If you encounter canvas build errors:

```bash
# Install windows build tools (Run as Administrator)
npm install --global windows-build-tools

# Then reinstall canvas
cd apps/api
npm rebuild canvas
```

### Permission Errors (Linux/Mac)

```bash
# If you get permission errors
sudo apt-get install -y graphicsmagick

# Or use sudo for installation commands
```

---

## Alternative: ImageMagick

GraphicsMagick is preferred, but ImageMagick also works:

### Windows
Download from: https://imagemagick.org/script/download.php

### Mac
```bash
brew install imagemagick
```

### Linux
```bash
sudo apt-get install imagemagick
```

**Note:** pdf2pic works with both GraphicsMagick and ImageMagick.

---

## Quick Setup Script

### Windows (setup-gm.bat)

```batch
@echo off
echo Checking for GraphicsMagick...
gm version 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo GraphicsMagick not found!
    echo Please download and install from:
    echo http://www.graphicsmagick.org/download.html
    echo.
    echo Make sure to check "Add to PATH" during installation
    pause
    exit /b 1
)

echo GraphicsMagick found!
echo Installing Node.js dependencies...
cd apps\api
call npm install
cd ..\..

echo Running database migrations...
cd apps\api
call npm run db:migrate
cd ..\..

echo Setup complete!
pause
```

### Mac/Linux (setup-gm.sh)

```bash
#!/bin/bash

echo "Checking for GraphicsMagick..."
if ! command -v gm &> /dev/null; then
    echo "GraphicsMagick not found!"
    echo ""
    
    if [[ "$OSTYPE" == "darwin"* ]]; then
        echo "Installing with Homebrew..."
        brew install graphicsmagick
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        echo "Installing with apt..."
        sudo apt-get update
        sudo apt-get install -y graphicsmagick
    fi
fi

echo "GraphicsMagick found!"
echo "Installing Node.js dependencies..."
cd apps/api
npm install
cd ../..

echo "Running database migrations..."
cd apps/api
npm run db:migrate
cd ../..

echo "Setup complete!"
```

---

## Verification Checklist

- [ ] GraphicsMagick installed
- [ ] `gm version` works in terminal
- [ ] Node.js dependencies installed
- [ ] Database migrated
- [ ] Application starts without errors

---

## Still Having Issues?

1. Check the [ENHANCED-OCR-FEATURES.md](ENHANCED-OCR-FEATURES.md) guide
2. Restart your computer (sometimes PATH updates require a restart)
3. Try using ImageMagick instead of GraphicsMagick
4. Check for antivirus blocking the installation

---

**After successful installation, restart your terminal and run:**

```bash
npm run dev
```

Your enhanced OCR app should now work with PDF page conversion! 🎉
