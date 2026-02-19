/**
 * Micro Marketplace - Standalone Server
 * Zero external dependencies - uses only Node.js built-ins
 * In-memory database (data resets on restart)
 */

const http = require('http');
const crypto = require('crypto');
const url = require('url');

const PORT = 5001;
const JWT_SECRET = 'micro_marketplace_secret_2024';

// ============================================================
// IN-MEMORY DATABASE
// ============================================================

const db = {
  users: [],
  products: [],
};

// ============================================================
// SEED DATA
// ============================================================

function seedData() {
  // Users (passwords hashed)
  const users = [
    { name: 'Alice Johnson', email: 'alice@example.com', password: 'password123' },
    { name: 'Bob Smith', email: 'bob@example.com', password: 'password123' },
  ];

  const createdUsers = users.map(u => ({
    _id: generateId(),
    name: u.name,
    email: u.email,
    password: hashPassword(u.password),
    favorites: [],
    createdAt: new Date().toISOString(),
  }));

  db.users.push(...createdUsers);

  const products = [
    {
      title: 'Wireless Noise-Cancelling Headphones',
      price: 299.99,
      description: 'Premium over-ear headphones with 30-hour battery life, active noise cancellation, and crystal-clear audio for the ultimate listening experience.',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
      category: 'Electronics',
    },
    {
      title: 'Minimalist Leather Wallet',
      price: 49.99,
      description: 'Slim and elegant genuine leather wallet with RFID blocking technology. Holds up to 8 cards and cash without the bulk.',
      image: 'https://images.unsplash.com/photo-1627123424574-724758594913?w=500',
      category: 'Accessories',
    },
    {
      title: 'Ceramic Pour-Over Coffee Set',
      price: 79.99,
      description: 'Hand-crafted ceramic pour-over dripper with matching carafe. Perfect for coffee enthusiasts who appreciate the ritual of brewing.',
      image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500',
      category: 'Kitchen',
    },
    {
      title: 'Mechanical Keyboard',
      price: 149.99,
      description: 'Compact 75% mechanical keyboard with Cherry MX switches, RGB backlighting, and aluminum frame. Perfect for programmers and typists.',
      image: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=500',
      category: 'Electronics',
    },
    {
      title: 'Yoga Mat Premium',
      price: 89.99,
      description: 'Eco-friendly non-slip yoga mat made from natural rubber. Extra thick 6mm cushioning with alignment lines for perfect positioning.',
      image: 'https://images.unsplash.com/photo-1601925228004-5bf4d6f6ab1f?w=500',
      category: 'Sports',
    },
    {
      title: 'Stainless Steel Water Bottle',
      price: 34.99,
      description: 'Double-walled vacuum insulated bottle keeps drinks cold 24 hours or hot 12 hours. BPA-free with leak-proof lid, 32oz capacity.',
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500',
      category: 'Sports',
    },
    {
      title: 'Succulent Garden Kit',
      price: 59.99,
      description: 'Beautiful collection of 6 hand-picked succulents with premium soil, pots, and care guide. Perfect for home or office decoration.',
      image: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=500',
      category: 'Home & Garden',
    },
    {
      title: 'Portable Bluetooth Speaker',
      price: 119.99,
      description: '360° sound with deep bass, waterproof IPX7 rating, 20-hour playtime. Perfect for outdoor adventures and home use.',
      image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500',
      category: 'Electronics',
    },
    {
      title: 'Handmade Scented Candles Set',
      price: 44.99,
      description: 'Set of 4 artisan soy wax candles with essential oil blends. Scents include lavender, eucalyptus, vanilla, and sandalwood.',
      image: 'https://images.unsplash.com/photo-1603905615498-3d4c96b5cf7a?w=500',
      category: 'Home & Garden',
    },
    {
      title: 'Vintage Polaroid Camera',
      price: 89.99,
      description: 'Instant film camera with built-in flash and selfie mirror. Capture memories in the timeless polaroid style. Film sold separately.',
      image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500',
      category: 'Photography',
    },
  ];

  const createdProducts = products.map((p, i) => ({
    _id: generateId(),
    ...p,
    seller: createdUsers[i % 2]._id,
    createdAt: new Date(Date.now() - i * 86400000).toISOString(),
  }));

  db.products.push(...createdProducts);

  // Add some favorites
  db.users[0].favorites = [createdProducts[0]._id, createdProducts[2]._id, createdProducts[7]._id];
  db.users[1].favorites = [createdProducts[1]._id, createdProducts[4]._id];

  console.log(`✅ Seeded ${db.users.length} users and ${db.products.length} products`);
}

// ============================================================
// UTILITIES
// ============================================================

function generateId() {
  return crypto.randomBytes(12).toString('hex');
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const verifyHash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return hash === verifyHash;
}

function generateToken(userId) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({ id: userId, exp: Math.floor(Date.now() / 1000) + 7 * 86400 })).toString('base64url');
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${payload}`).digest('base64url');
  return `${header}.${payload}.${sig}`;
}

function verifyToken(token) {
  try {
    const [header, payload, sig] = token.split('.');
    const expectedSig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${payload}`).digest('base64url');
    if (sig !== expectedSig) return null;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch { return null; }
}

function json(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

function getAuth(req) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7);
  const decoded = verifyToken(token);
  if (!decoded) return null;
  return db.users.find(u => u._id === decoded.id) || null;
}

// ============================================================
// ROUTE HANDLERS
// ============================================================

const routes = {
  // Health check
  'GET /': (req, res) => json(res, 200, { message: '🚀 Micro Marketplace API running', version: '1.0.0' }),

  // AUTH
  'POST /auth/register': async (req, res) => {
    const body = await readBody(req);
    const { name, email, password } = body;
    if (!name || name.length < 2) return json(res, 400, { success: false, message: 'Name must be at least 2 characters' });
    if (!email || !email.includes('@')) return json(res, 400, { success: false, message: 'Valid email required' });
    if (!password || password.length < 6) return json(res, 400, { success: false, message: 'Password must be at least 6 characters' });
    if (db.users.find(u => u.email === email.toLowerCase())) return json(res, 409, { success: false, message: 'Email already registered' });

    const user = { _id: generateId(), name, email: email.toLowerCase(), password: hashPassword(password), favorites: [], createdAt: new Date().toISOString() };
    db.users.push(user);
    const token = generateToken(user._id);
    json(res, 201, { success: true, message: 'Registration successful', token, user: { id: user._id, name: user.name, email: user.email } });
  },

  'POST /auth/login': async (req, res) => {
    const body = await readBody(req);
    const { email, password } = body;
    if (!email || !password) return json(res, 400, { success: false, message: 'Email and password required' });
    const user = db.users.find(u => u.email === email.toLowerCase());
    if (!user || !verifyPassword(password, user.password)) return json(res, 401, { success: false, message: 'Invalid email or password' });
    const token = generateToken(user._id);
    json(res, 200, { success: true, message: 'Login successful', token, user: { id: user._id, name: user.name, email: user.email } });
  },

  'GET /auth/me': (req, res) => {
    const user = getAuth(req);
    if (!user) return json(res, 401, { success: false, message: 'Not authorized' });
    const favProducts = user.favorites.map(id => db.products.find(p => p._id === id)).filter(Boolean);
    json(res, 200, { success: true, user: { ...user, password: undefined, favorites: favProducts } });
  },

  // PRODUCTS
  'GET /products': (req, res, params) => {
    const { search = '', page = '1', limit = '9' } = params;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    let filtered = db.products;
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }
    const total = filtered.length;
    const pages = Math.ceil(total / limitNum) || 1;
    const start = (pageNum - 1) * limitNum;
    const data = filtered.slice(start, start + limitNum);
    json(res, 200, { success: true, data, pagination: { page: pageNum, limit: limitNum, total, pages, hasNext: pageNum < pages, hasPrev: pageNum > 1 } });
  },

  'GET /products/:id': (req, res, params) => {
    const product = db.products.find(p => p._id === params.id);
    if (!product) return json(res, 404, { success: false, message: 'Product not found' });
    json(res, 200, { success: true, data: product });
  },

  'POST /products': async (req, res) => {
    const user = getAuth(req);
    if (!user) return json(res, 401, { success: false, message: 'Not authorized' });
    const body = await readBody(req);
    const { title, price, description, image, category = 'General' } = body;
    if (!title || title.length < 3) return json(res, 400, { success: false, message: 'Title must be at least 3 characters' });
    if (price === undefined || isNaN(price) || price < 0) return json(res, 400, { success: false, message: 'Valid price required' });
    if (!description || description.length < 10) return json(res, 400, { success: false, message: 'Description must be at least 10 characters' });
    if (!image) return json(res, 400, { success: false, message: 'Image URL required' });
    const product = { _id: generateId(), title, price: parseFloat(price), description, image, category, seller: user._id, createdAt: new Date().toISOString() };
    db.products.unshift(product);
    json(res, 201, { success: true, message: 'Product created', data: product });
  },

  'PUT /products/:id': async (req, res, params) => {
    const user = getAuth(req);
    if (!user) return json(res, 401, { success: false, message: 'Not authorized' });
    const idx = db.products.findIndex(p => p._id === params.id);
    if (idx === -1) return json(res, 404, { success: false, message: 'Product not found' });
    if (db.products[idx].seller !== user._id) return json(res, 403, { success: false, message: 'Not authorized to update this product' });
    const body = await readBody(req);
    db.products[idx] = { ...db.products[idx], ...body, _id: params.id, updatedAt: new Date().toISOString() };
    json(res, 200, { success: true, message: 'Product updated', data: db.products[idx] });
  },

  'DELETE /products/:id': (req, res, params) => {
    const user = getAuth(req);
    if (!user) return json(res, 401, { success: false, message: 'Not authorized' });
    const idx = db.products.findIndex(p => p._id === params.id);
    if (idx === -1) return json(res, 404, { success: false, message: 'Product not found' });
    if (db.products[idx].seller !== user._id) return json(res, 403, { success: false, message: 'Not authorized' });
    db.products.splice(idx, 1);
    json(res, 200, { success: true, message: 'Product deleted' });
  },

  // FAVORITES
  'GET /favorites': (req, res) => {
    const user = getAuth(req);
    if (!user) return json(res, 401, { success: false, message: 'Not authorized' });
    const favProducts = user.favorites.map(id => db.products.find(p => p._id === id)).filter(Boolean);
    json(res, 200, { success: true, data: favProducts });
  },

  'POST /favorites/:id': (req, res, params) => {
    const user = getAuth(req);
    if (!user) return json(res, 401, { success: false, message: 'Not authorized' });
    if (!db.products.find(p => p._id === params.id)) return json(res, 404, { success: false, message: 'Product not found' });
    if (user.favorites.includes(params.id)) return json(res, 409, { success: false, message: 'Already in favorites' });
    user.favorites.push(params.id);
    json(res, 200, { success: true, message: 'Added to favorites' });
  },

  'DELETE /favorites/:id': (req, res, params) => {
    const user = getAuth(req);
    if (!user) return json(res, 401, { success: false, message: 'Not authorized' });
    user.favorites = user.favorites.filter(id => id !== params.id);
    json(res, 200, { success: true, message: 'Removed from favorites' });
  },
};

// ============================================================
// ROUTER
// ============================================================

function matchRoute(method, pathname) {
  const key = `${method} ${pathname}`;
  if (routes[key]) return { handler: routes[key], params: {} };

  for (const routeKey of Object.keys(routes)) {
    const [rMethod, rPath] = routeKey.split(' ');
    if (rMethod !== method) continue;
    const routeParts = rPath.split('/');
    const pathParts = pathname.split('/');
    if (routeParts.length !== pathParts.length) continue;
    const params = {};
    let match = true;
    for (let i = 0; i < routeParts.length; i++) {
      if (routeParts[i].startsWith(':')) {
        params[routeParts[i].slice(1)] = pathParts[i];
      } else if (routeParts[i] !== pathParts[i]) {
        match = false; break;
      }
    }
    if (match) return { handler: routes[routeKey], params };
  }
  return null;
}

// ============================================================
// SERVER
// ============================================================

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;
  const query = parsed.query;

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    });
    return res.end();
  }

  const match = matchRoute(req.method, pathname);
  if (!match) return json(res, 404, { success: false, message: 'Route not found' });

  try {
    await match.handler(req, res, { ...match.params, ...query });
  } catch (err) {
    console.error('Error:', err.message);
    json(res, 500, { success: false, message: 'Internal server error' });
  }
});

seedData();

server.listen(PORT, () => {
  console.log(`\n🚀 Micro Marketplace API running at http://localhost:${PORT}`);
  console.log(`\n📋 Test Credentials:`);
  console.log(`   alice@example.com / password123`);
  console.log(`   bob@example.com   / password123`);
  console.log(`\n📦 Products loaded: ${db.products.length}`);
  console.log(`\n🔗 Endpoints:`);
  console.log(`   GET    http://localhost:${PORT}/products`);
  console.log(`   POST   http://localhost:${PORT}/auth/login`);
  console.log(`   GET    http://localhost:${PORT}/favorites`);
});
