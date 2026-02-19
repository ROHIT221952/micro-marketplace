@echo off
chcp 65001 >nul
echo.
echo ╔══════════════════════════════════════════════════════╗
echo ║        🛍️  MICRO MARKETPLACE - STARTUP SCRIPT        ║
echo ╚══════════════════════════════════════════════════════╝
echo.

:: Check Node.js
node -v >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js not found. Install from https://nodejs.org
    pause
    exit /b 1
)
echo ✅ Node.js found

echo.
echo 📦 Installing backend dependencies...
cd backend
call npm install
if errorlevel 1 (echo ❌ Backend install failed & pause & exit /b 1)

echo.
echo 🌱 Seeding database...
call npm run seed

echo.
echo 🚀 Starting backend on http://localhost:5000 ...
start "Backend Server" cmd /k "npm run dev"
cd ..

echo.
echo 📦 Installing web app dependencies...
cd web
call npm install
if errorlevel 1 (echo ❌ Web install failed & pause & exit /b 1)

echo.
echo 🌐 Starting web app on http://localhost:3000 ...
start "Web App" cmd /k "npm start"
cd ..

echo.
echo ╔══════════════════════════════════════════════════════╗
echo ║  ✅  Services starting in separate windows!          ║
echo ║                                                      ║
echo ║  🌐  Web App  ^→  http://localhost:3000               ║
echo ║  🔧  Backend  ^→  http://localhost:5000               ║
echo ║                                                      ║
echo ║  Test: alice@example.com / password123               ║
echo ╚══════════════════════════════════════════════════════╝
echo.
pause
