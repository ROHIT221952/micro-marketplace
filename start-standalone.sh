#!/bin/bash

echo ""
echo "╔══════════════════════════════════════════════════════╗"
echo "║   🚀  STANDALONE MODE (No MongoDB needed!)           ║"
echo "║   In-memory database — perfect for demo/testing      ║"
echo "╚══════════════════════════════════════════════════════╝"
echo ""

if ! command -v node &>/dev/null; then
  echo "❌ Node.js not found. Install from https://nodejs.org"
  exit 1
fi

echo "✅ Node.js $(node -v)"
echo ""
echo "🚀 Starting API server on http://localhost:5001..."
echo "   (Data resets on restart — use MongoDB version for persistence)"
echo ""
echo "   Test Credentials:"
echo "   📧 alice@example.com  /  🔑 password123"
echo "   📧 bob@example.com    /  🔑 password123"
echo ""
echo "   📄 Open docs/marketplace-webapp-demo.html in your browser"
echo "      for the full web UI demo!"
echo ""

node backend/server-standalone.js
