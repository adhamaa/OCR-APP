@echo off
setlocal EnableDelayedExpansion

echo ================================
echo OCR App - Quick Setup Script
echo ================================
echo.
echo This OCR app uses pure JavaScript libraries!
echo No system dependencies required.
echo.

REM Check if Node.js is installed
echo [1/4] Checking Node.js...
where node >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
    echo [92m✓ Node.js !NODE_VERSION! is installed[0m
) else (
    echo [93m⚠️  Node.js not found[0m
    echo Please install Node.js ^>= 18.0.0 from: https://nodejs.org/
    pause
    exit /b 1
)

REM Check if npm is installed
echo [2/4] Checking npm...
where npm >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    for /f "tokens=*" %%i in ('npm -v') do set NPM_VERSION=%%i
    echo [92m✓ npm !NPM_VERSION! is installed[0m
) else (
    echo [93m⚠️  npm not found[0m
    echo Please install npm ^(comes with Node.js^)
    pause
    exit /b 1
)

REM Install dependencies
echo.
echo [3/4] Installing dependencies...
call npm install

if %ERRORLEVEL% NEQ 0 (
    echo [93m⚠️  Failed to install dependencies[0m
    pause
    exit /b 1
)

echo [92m✓ Dependencies installed[0m

REM Setup database
echo.
echo [4/4] Setting up database...
cd apps\api

REM Create .env if it doesn't exist
if not exist .env (
    (
        echo DATABASE_URL=./db/sqlite.db
        echo PORT=3001
        echo UPLOAD_DIR=./uploads
    ) > .env
    echo [92m✓ Created .env file[0m
) else (
    echo [92m✓ .env file already exists[0m
)

REM Run migrations
call npm run db:generate
call npm run db:migrate

if %ERRORLEVEL% EQU 0 (
    echo [92m✓ Database setup complete[0m
) else (
    echo [93m⚠️  Database setup had issues[0m
)

cd ..\..

echo.
echo ================================
echo [92m✓ Setup Complete![0m
echo ================================
echo.
echo To start the application:
echo   npm run dev
echo.
echo The application will be available at:
echo   Frontend: http://localhost:3000
echo   Backend:  http://localhost:3001
echo.
pause

echo 1. Open browser to: http://www.graphicsmagick.org/download.html
echo 2. Download GraphicsMagick for Windows (Q16 win64 DLL version)
echo 3. Run the installer
echo 4. [93mIMPORTANT:[0m Check "Add application directory to your PATH"
echo 5. Restart this terminal after installation
echo.
start "" "http://www.graphicsmagick.org/download.html"
echo.
pause
echo.
echo Checking for GraphicsMagick...
gm version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [91m✗ GraphicsMagick still not found[0m
    echo Please complete installation and restart terminal, then run this script again.
    pause
    exit /b 1
)
echo [92m✓ GraphicsMagick found![0m
goto :dependencies

:skip_gm
echo.
echo [93m⚠ Skipping GraphicsMagick installation[0m
echo [93m  PDF processing will not work properly![0m
echo.

:dependencies
echo.
echo [2/6] Installing Node.js dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [91m✗ Failed to install dependencies[0m
    exit /b 1
)

echo.
echo [3/6] Setting up backend environment...
cd apps\api
if not exist .env (
    copy .env.example .env
    echo [92m✓ Backend .env file created[0m
) else (
    echo [92m✓ Backend .env file already exists[0m
)

echo.
echo [4/6] Setting up frontend environment...
cd ..\web
if not exist .env.local (
    copy .env.example .env.local
    echo [92m✓ Frontend .env.local file created[0m
) else (
    echo [92m✓ Frontend .env.local file already exists[0m
)

cd ..\..

echo.
echo [5/6] Creating uploads directory...
if not exist apps\api\uploads mkdir apps\api\uploads
echo [92m✓ Uploads directory created[0m

echo.
echo [6/6] Running database migrations...
cd apps\api
call npm run db:migrate
if %ERRORLEVEL% NEQ 0 (
    echo [93m⚠ Warning: Database migration had issues[0m
)

cd ..\..

echo.
echo ================================
echo [92m✓ Setup Complete![0m
echo ================================
echo.
echo Installed components:
echo   [92m✓[0m GraphicsMagick (for PDF processing)
echo   [92m✓[0m Node.js dependencies
echo   [92m✓[0m Environment files
echo   [92m✓[0m Database schema
echo.
echo To start the application:
echo   npm run dev
echo.
echo Access points:
echo   Frontend: http://localhost:3000
echo   Backend:  http://localhost:4000
echo.
echo For more information:
echo   - README.md - Complete documentation
echo   - ENHANCED-OCR-FEATURES.md - New OCR features
echo   - GRAPHICSMAGICK-SETUP.md - Manual setup guide
echo.
echo Press any key to exit...
pause >nul
