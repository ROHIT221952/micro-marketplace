# 🛍️ Micro Marketplace — Full Stack App

A complete full-stack marketplace with **Backend API**, **React Web App**, and **Flutter Mobile App**.

---

## 📁 Folder Structure

```
micro-marketplace/
│
├── 📂 backend/                  ← Node.js + Express REST API
│   ├── middleware/
│   │   └── auth.js              ← JWT authentication middleware
│   ├── models/
│   │   ├── User.js              ← User schema (Mongoose)
│   │   └── Product.js           ← Product schema (Mongoose)
│   ├── routes/
│   │   ├── auth.js              ← /auth/register, /auth/login, /auth/me
│   │   ├── products.js          ← CRUD /products + search + pagination
│   │   └── favorites.js         ← Add/remove/list favorites
│   ├── server.js                ← Main Express server (requires MongoDB)
│   ├── server-standalone.js     ← Zero-dependency server (no MongoDB!)
│   ├── seed.js                  ← Database seed script (10 products, 2 users)
│   ├── test-runner.js           ← Full API test suite (52 tests)
│   ├── package.json
│   ├── .env                     ← Environment variables
│   └── .env.example
│
├── 📂 web/                      ← React Web Application
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js        ← Navigation bar
│   │   │   └── ProductCard.js   ← Product card with heart animation
│   │   ├── context/
│   │   │   └── AuthContext.js   ← Global auth state (JWT + favorites)
│   │   ├── pages/
│   │   │   ├── LoginPage.js
│   │   │   ├── RegisterPage.js
│   │   │   ├── ProductsPage.js  ← Browse + search + pagination
│   │   │   ├── ProductDetailPage.js
│   │   │   └── FavoritesPage.js
│   │   ├── services/
│   │   │   └── api.js           ← Axios API calls
│   │   ├── App.js               ← Router + protected routes
│   │   ├── index.js
│   │   └── index.css            ← Global styles + animations
│   ├── package.json
│   └── .env
│
├── 📂 mobile/                   ← Flutter Mobile App
│   ├── lib/
│   │   ├── models/
│   │   │   └── product.dart
│   │   ├── providers/
│   │   │   └── auth_provider.dart
│   │   ├── screens/
│   │   │   ├── login_screen.dart
│   │   │   ├── register_screen.dart
│   │   │   ├── home_screen.dart
│   │   │   ├── products_screen.dart
│   │   │   ├── product_detail_screen.dart
│   │   │   └── favorites_screen.dart
│   │   ├── services/
│   │   │   └── api_service.dart
│   │   └── main.dart
│   └── pubspec.yaml
│
└── 📂 docs/
    ├── README.md                ← This file
    └── marketplace-webapp-demo.html ← Open in browser for instant demo!
```

---

## 🚀 Quick Start

### Option A — Standalone Mode (No MongoDB needed)

```bash
# Mac/Linux
./start-standalone.sh

# Windows
start-standalone.bat
```

Then open `docs/marketplace-webapp-demo.html` in your browser.
API runs at `http://localhost:5001`

---

### Option B — Full Mode (with MongoDB)

**Prerequisites:** Node.js 18+, MongoDB

```bash
# Mac/Linux
./start.sh

# Windows
start.bat
```

Automatically installs dependencies, seeds DB, and starts both servers.

---

### Manual Setup

**Backend:**
```bash
cd backend
npm install
npm run seed      # Seed 10 products + 2 users
npm run dev       # http://localhost:5000
```

**Web App:**
```bash
cd web
npm install
npm start         # http://localhost:3000
```

**Mobile App:**
```bash
cd mobile
flutter pub get
# Edit lib/services/api_service.dart — set correct API URL
flutter run
```

**Run Tests:**
```bash
node backend/test-runner.js   # 52 tests, no npm install needed
```

---

## 🔑 Test Credentials

| Email | Password |
|-------|----------|
| alice@example.com | password123 |
| bob@example.com | password123 |

---

## 📡 API Reference

Base URL: `http://localhost:5000`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | — | Register user |
| POST | `/auth/login` | — | Login, get JWT |
| GET | `/auth/me` | ✅ | Current user |
| GET | `/products` | — | List (search + pagination) |
| GET | `/products/:id` | — | Single product |
| POST | `/products` | ✅ | Create product |
| PUT | `/products/:id` | ✅ Owner | Update product |
| DELETE | `/products/:id` | ✅ Owner | Delete product |
| GET | `/favorites` | ✅ | User's favorites |
| POST | `/favorites/:id` | ✅ | Add favorite |
| DELETE | `/favorites/:id` | ✅ | Remove favorite |

Query params: `?search=headphones&page=1&limit=9`
Auth header: `Authorization: Bearer <token>`

---

## 🛠️ Tech Stack

| Layer | Tech |
|-------|------|
| Backend | Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs |
| Web | React 18, React Router v6, Axios, Context API |
| Mobile | Flutter, Provider, http, shared_preferences |
| Standalone | Node.js built-ins only (no npm needed) |

---

## ✅ Test Results

```
52 tests → 52 PASSED
Covers: Auth, CRUD, Search, Pagination, Favorites, Edge cases, Authorization
```
