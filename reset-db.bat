@echo off
echo Resetting database...
cd apps\api

REM Remove old database
if exist sqlite.db (
    del sqlite.db
    echo [92m✓ Removed old database[0m
)

REM Run migrations to create new database with correct schema
call npm run db:migrate

echo.
echo [92m✓ Database reset complete![0m
echo Now run: npm run dev
pause
