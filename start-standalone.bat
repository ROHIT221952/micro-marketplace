@echo off
chcp 65001 >nul
echo.
echo ╔══════════════════════════════════════════════════════╗
echo ║   🚀  STANDALONE MODE (No MongoDB needed!)           ║
echo ║   In-memory database — perfect for demo/testing      ║
echo ╚══════════════════════════════════════════════════════╝
echo.
echo ✅ Starting API server on http://localhost:5001
echo.
echo    Test: alice@example.com / password123
echo    Open docs\marketplace-webapp-demo.html in browser!
echo.
node backend\server-standalone.js
pause
