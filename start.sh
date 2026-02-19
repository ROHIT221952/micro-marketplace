#!/bin/bash

echo ""
echo "╔══════════════════════════════════════════════════════╗"
echo "║        🛍️  MICRO MARKETPLACE - STARTUP SCRIPT        ║"
echo "╚══════════════════════════════════════════════════════╝"
echo ""

# ── Check Node.js ──
if ! command -v node &>/dev/null; then
  echo "❌ Node.js not found. Please install from https://nodejs.org"
  exit 1
fi
echo "✅ Node.js $(node -v) found"

# ── Check MongoDB ──
if ! command -v mongod &>/dev/null; then
  echo ""
  echo "⚠️  MongoDB not found locally."
  echo "   Option 1: Install MongoDB → https://www.mongodb.com/try/download/community"
  echo "   Option 2: Use MongoDB Atlas free tier → https://cloud.mongodb.com"
  echo "             Then update backend/.env with your Atlas URI"
  echo ""
  echo "   👉 To run WITHOUT MongoDB (in-memory demo mode):"
  echo "      cd backend && node server-standalone.js"
  echo ""
  read -p "   Press Enter to continue with MongoDB, or Ctrl+C to use standalone mode..."
fi

# ── Install Backend ──
echo ""
echo "📦 Installing backend dependencies..."
cd backend
npm install
if [ $? -ne 0 ]; then echo "❌ Backend npm install failed"; exit 1; fi

# ── Seed Database ──
echo ""
echo "🌱 Seeding database with sample data..."
npm run seed
echo ""
echo "   Test Credentials:"
echo "   📧 alice@example.com  /  🔑 password123"
echo "   📧 bob@example.com    /  🔑 password123"

# ── Start Backend ──
echo ""
echo "🚀 Starting backend on http://localhost:5000..."
npm run dev &
BACKEND_PID=$!
cd ..

# ── Install & Start Web ──
echo ""
echo "📦 Installing web app dependencies..."
cd web
npm install
if [ $? -ne 0 ]; then echo "❌ Web npm install failed"; exit 1; fi

echo ""
echo "🌐 Starting web app on http://localhost:3000..."
npm start &
WEB_PID=$!
cd ..

echo ""
echo "╔══════════════════════════════════════════════════════╗"
echo "║  ✅  Both services started!                          ║"
echo "║                                                      ║"
echo "║  🌐  Web App  → http://localhost:3000                ║"
echo "║  🔧  Backend  → http://localhost:5000                ║"
echo "║                                                      ║"
echo "║  Press Ctrl+C to stop all services                   ║"
echo "╚══════════════════════════════════════════════════════╝"
echo ""

# Wait and cleanup
trap "echo ''; echo 'Stopping services...'; kill $BACKEND_PID $WEB_PID 2>/dev/null; exit 0" INT
wait
