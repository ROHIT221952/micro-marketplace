/**
 * Micro Marketplace - Self-Test Runner
 * Starts the API server, runs all endpoint tests, prints results
 */

const http = require('http');
const crypto = require('crypto');

// ======================== SERVER CODE ========================

const PORT = 5099;
const JWT_SECRET = 'micro_marketplace_secret_2024';

const db = { users: [], products: [] };

function generateId() { return crypto.randomBytes(12).toString('hex'); }
function hashPassword(p) {
  const s = crypto.randomBytes(16).toString('hex');
  const h = crypto.pbkdf2Sync(p, s, 1000, 32, 'sha256').toString('hex');
  return `${s}:${h}`;
}
function verifyPassword(p, stored) {
  const [s, h] = stored.split(':');
  return crypto.pbkdf2Sync(p, s, 1000, 32, 'sha256').toString('hex') === h;
}
function generateToken(id) {
  const hdr = Buffer.from('{"alg":"HS256"}').toString('base64url');
  const pay = Buffer.from(JSON.stringify({ id, exp: Date.now() + 86400000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${hdr}.${pay}`).digest('base64url');
  return `${hdr}.${pay}.${sig}`;
}
function verifyToken(token) {
  try {
    const [hdr, pay, sig] = token.split('.');
    const exp = crypto.createHmac('sha256', JWT_SECRET).update(`${hdr}.${pay}`).digest('base64url');
    if (sig !== exp) return null;
    const d = JSON.parse(Buffer.from(pay, 'base64url').toString());
    return d.exp > Date.now() ? d : null;
  } catch { return null; }
}
function jsonRes(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS' });
  res.end(JSON.stringify(data));
}
function readBody(req) {
  return new Promise((resolve) => {
    let b = ''; req.on('data', c => b += c); req.on('end', () => { try { resolve(b ? JSON.parse(b) : {}); } catch { resolve({}); } });
  });
}
function getAuth(req) {
  const h = req.headers['authorization'];
  if (!h || !h.startsWith('Bearer ')) return null;
  const d = verifyToken(h.slice(7));
  return d ? db.users.find(u => u._id === d.id) : null;
}

// Seed
function seed() {
  const u1 = { _id: generateId(), name: 'Alice Johnson', email: 'alice@example.com', password: hashPassword('password123'), favorites: [], createdAt: new Date().toISOString() };
  const u2 = { _id: generateId(), name: 'Bob Smith', email: 'bob@example.com', password: hashPassword('password123'), favorites: [], createdAt: new Date().toISOString() };
  db.users.push(u1, u2);

  const productData = [
    { title: 'Wireless Noise-Cancelling Headphones', price: 299.99, description: 'Premium over-ear headphones with 30-hour battery life and active noise cancellation for the ultimate audio experience.', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500', category: 'Electronics' },
    { title: 'Minimalist Leather Wallet', price: 49.99, description: 'Slim genuine leather wallet with RFID blocking technology. Holds up to 8 cards and cash without the bulk.', image: 'https://images.unsplash.com/photo-1627123424574-724758594913?w=500', category: 'Accessories' },
    { title: 'Ceramic Pour-Over Coffee Set', price: 79.99, description: 'Hand-crafted ceramic pour-over dripper with matching carafe. Perfect for coffee enthusiasts who love the ritual of brewing.', image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500', category: 'Kitchen' },
    { title: 'Mechanical Keyboard', price: 149.99, description: 'Compact 75% mechanical keyboard with Cherry MX switches, RGB backlighting, and aluminum frame. Perfect for programmers.', image: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=500', category: 'Electronics' },
    { title: 'Yoga Mat Premium', price: 89.99, description: 'Eco-friendly non-slip yoga mat made from natural rubber. Extra thick 6mm cushioning with alignment lines for perfect positioning.', image: 'https://images.unsplash.com/photo-1601925228004-5bf4d6f6ab1f?w=500', category: 'Sports' },
    { title: 'Stainless Steel Water Bottle', price: 34.99, description: 'Double-walled vacuum insulated bottle keeps drinks cold 24 hours or hot 12 hours. BPA-free with leak-proof lid.', image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500', category: 'Sports' },
    { title: 'Succulent Garden Kit', price: 59.99, description: 'Beautiful collection of 6 hand-picked succulents with premium soil, decorative pots, and care guide for home decoration.', image: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=500', category: 'Home & Garden' },
    { title: 'Portable Bluetooth Speaker', price: 119.99, description: '360-degree surround sound with deep bass, waterproof IPX7 rating, 20-hour playtime for outdoor adventures.', image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500', category: 'Electronics' },
    { title: 'Handmade Scented Candles Set', price: 44.99, description: 'Set of 4 artisan soy wax candles with essential oil blends: lavender, eucalyptus, vanilla, and sandalwood.', image: 'https://images.unsplash.com/photo-1603905615498-3d4c96b5cf7a?w=500', category: 'Home & Garden' },
    { title: 'Vintage Polaroid Camera', price: 89.99, description: 'Instant film camera with built-in flash and selfie mirror. Capture memories in the timeless polaroid style. Film sold separately.', image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500', category: 'Photography' },
  ];

  productData.forEach((p, i) => {
    db.products.push({ _id: generateId(), ...p, seller: i % 2 === 0 ? u1._id : u2._id, createdAt: new Date(Date.now() - i * 86400000).toISOString() });
  });

  u1.favorites = [db.products[0]._id, db.products[2]._id];
  u2.favorites = [db.products[1]._id];
}

// Router
const server = http.createServer(async (req, res) => {
  const [pathname, qs] = req.url.split('?');
  const query = Object.fromEntries(new URLSearchParams(qs || ''));
  const method = req.method;

  if (method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS' });
    return res.end();
  }

  try {
    // Health
    if (method === 'GET' && pathname === '/') return jsonRes(res, 200, { message: '🚀 Micro Marketplace API', version: '1.0.0', products: db.products.length, users: db.users.length });

    // Auth
    if (method === 'POST' && pathname === '/auth/register') {
      const { name, email, password } = await readBody(req);
      if (!name || name.length < 2) return jsonRes(res, 400, { success: false, message: 'Name must be at least 2 characters' });
      if (!email || !email.includes('@')) return jsonRes(res, 400, { success: false, message: 'Valid email required' });
      if (!password || password.length < 6) return jsonRes(res, 400, { success: false, message: 'Password must be at least 6 characters' });
      if (db.users.find(u => u.email === email.toLowerCase())) return jsonRes(res, 409, { success: false, message: 'Email already registered' });
      const user = { _id: generateId(), name, email: email.toLowerCase(), password: hashPassword(password), favorites: [], createdAt: new Date().toISOString() };
      db.users.push(user);
      return jsonRes(res, 201, { success: true, message: 'Registration successful', token: generateToken(user._id), user: { id: user._id, name: user.name, email: user.email } });
    }

    if (method === 'POST' && pathname === '/auth/login') {
      const { email, password } = await readBody(req);
      const user = db.users.find(u => u.email === (email || '').toLowerCase());
      if (!user || !verifyPassword(password, user.password)) return jsonRes(res, 401, { success: false, message: 'Invalid email or password' });
      return jsonRes(res, 200, { success: true, message: 'Login successful', token: generateToken(user._id), user: { id: user._id, name: user.name, email: user.email } });
    }

    if (method === 'GET' && pathname === '/auth/me') {
      const user = getAuth(req);
      if (!user) return jsonRes(res, 401, { success: false, message: 'Not authorized' });
      const favs = user.favorites.map(id => db.products.find(p => p._id === id)).filter(Boolean);
      return jsonRes(res, 200, { success: true, user: { ...user, password: undefined, favorites: favs } });
    }

    // Products list
    if (method === 'GET' && pathname === '/products') {
      const { search = '', page = '1', limit = '9' } = query;
      const p = Math.max(1, parseInt(page)), l = Math.min(50, Math.max(1, parseInt(limit)));
      let list = [...db.products].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
      if (search) { const q = search.toLowerCase(); list = list.filter(p => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)); }
      const total = list.length, pages = Math.ceil(total / l) || 1;
      return jsonRes(res, 200, { success: true, data: list.slice((p-1)*l, p*l), pagination: { page: p, limit: l, total, pages, hasNext: p < pages, hasPrev: p > 1 } });
    }

    // Product by ID
    const productIdMatch = pathname.match(/^\/products\/([a-f0-9]+)$/);
    if (productIdMatch) {
      const id = productIdMatch[1];
      if (method === 'GET') {
        const product = db.products.find(p => p._id === id);
        return product ? jsonRes(res, 200, { success: true, data: product }) : jsonRes(res, 404, { success: false, message: 'Product not found' });
      }
      if (method === 'PUT') {
        const user = getAuth(req);
        if (!user) return jsonRes(res, 401, { success: false, message: 'Not authorized' });
        const idx = db.products.findIndex(p => p._id === id);
        if (idx === -1) return jsonRes(res, 404, { success: false, message: 'Product not found' });
        if (db.products[idx].seller !== user._id) return jsonRes(res, 403, { success: false, message: 'Forbidden' });
        const body = await readBody(req);
        db.products[idx] = { ...db.products[idx], ...body, _id: id };
        return jsonRes(res, 200, { success: true, message: 'Product updated', data: db.products[idx] });
      }
      if (method === 'DELETE') {
        const user = getAuth(req);
        if (!user) return jsonRes(res, 401, { success: false, message: 'Not authorized' });
        const idx = db.products.findIndex(p => p._id === id);
        if (idx === -1) return jsonRes(res, 404, { success: false, message: 'Product not found' });
        if (db.products[idx].seller !== user._id) return jsonRes(res, 403, { success: false, message: 'Forbidden' });
        db.products.splice(idx, 1);
        return jsonRes(res, 200, { success: true, message: 'Product deleted' });
      }
    }

    if (method === 'POST' && pathname === '/products') {
      const user = getAuth(req);
      if (!user) return jsonRes(res, 401, { success: false, message: 'Not authorized' });
      const body = await readBody(req);
      const { title, price, description, image, category = 'General' } = body;
      if (!title || title.length < 3) return jsonRes(res, 400, { success: false, message: 'Title min 3 chars' });
      if (price === undefined || isNaN(price)) return jsonRes(res, 400, { success: false, message: 'Valid price required' });
      if (!description || description.length < 10) return jsonRes(res, 400, { success: false, message: 'Description min 10 chars' });
      const product = { _id: generateId(), title, price: parseFloat(price), description, image: image || '', category, seller: user._id, createdAt: new Date().toISOString() };
      db.products.unshift(product);
      return jsonRes(res, 201, { success: true, message: 'Product created', data: product });
    }

    // Favorites
    if (method === 'GET' && pathname === '/favorites') {
      const user = getAuth(req);
      if (!user) return jsonRes(res, 401, { success: false, message: 'Not authorized' });
      return jsonRes(res, 200, { success: true, data: user.favorites.map(id => db.products.find(p => p._id === id)).filter(Boolean) });
    }

    const favMatch = pathname.match(/^\/favorites\/([a-f0-9]+)$/);
    if (favMatch) {
      const user = getAuth(req);
      if (!user) return jsonRes(res, 401, { success: false, message: 'Not authorized' });
      const pid = favMatch[1];
      if (method === 'POST') {
        if (!db.products.find(p => p._id === pid)) return jsonRes(res, 404, { success: false, message: 'Product not found' });
        if (user.favorites.includes(pid)) return jsonRes(res, 409, { success: false, message: 'Already favorited' });
        user.favorites.push(pid);
        return jsonRes(res, 200, { success: true, message: 'Added to favorites' });
      }
      if (method === 'DELETE') {
        user.favorites = user.favorites.filter(id => id !== pid);
        return jsonRes(res, 200, { success: true, message: 'Removed from favorites' });
      }
    }

    jsonRes(res, 404, { success: false, message: 'Route not found' });
  } catch (err) {
    jsonRes(res, 500, { success: false, message: err.message });
  }
});

// ======================== TEST RUNNER ========================

function apiCall(method, path, body, token) {
  return new Promise((resolve) => {
    const bodyStr = body ? JSON.stringify(body) : null;
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (bodyStr) headers['Content-Length'] = Buffer.byteLength(bodyStr);

    const req = http.request({ host: 'localhost', port: PORT, path, method, headers }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch { resolve({ status: res.statusCode, body: data }); }
      });
    });
    req.on('error', (e) => resolve({ status: 0, body: { error: e.message } }));
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

const results = [];
let passed = 0, failed = 0;

function test(name, condition, info = '') {
  if (condition) {
    passed++;
    results.push(`  ✅ ${name}`);
  } else {
    failed++;
    results.push(`  ❌ ${name}${info ? ' → ' + info : ''}`);
  }
}

async function runTests() {
  console.log('\n' + '═'.repeat(60));
  console.log('  🧪  MICRO MARKETPLACE — API TEST SUITE');
  console.log('═'.repeat(60));

  let token1, token2, productId, newProductId;

  // ── Health ──
  console.log('\n📌 Health Check');
  const health = await apiCall('GET', '/');
  test('GET / returns 200', health.status === 200);
  test('API version present', !!health.body.version);
  test('10 products seeded', health.body.products === 10, `got ${health.body.products}`);

  // ── Auth: Register ──
  console.log('\n📌 Auth — Register');
  const reg1 = await apiCall('POST', '/auth/register', { name: 'Test User', email: 'testuser@test.com', password: 'test123' });
  test('POST /auth/register → 201', reg1.status === 201, `status: ${reg1.status}`);
  test('Registration returns token', !!reg1.body.token);
  test('Registration returns user object', !!reg1.body.user?.email);

  const regDup = await apiCall('POST', '/auth/register', { name: 'Test User', email: 'testuser@test.com', password: 'test123' });
  test('Duplicate email → 409', regDup.status === 409);

  const regBad = await apiCall('POST', '/auth/register', { name: 'X', email: 'notanemail', password: '123' });
  test('Invalid data → 400', regBad.status === 400);

  // ── Auth: Login ──
  console.log('\n📌 Auth — Login');
  const login1 = await apiCall('POST', '/auth/login', { email: 'alice@example.com', password: 'password123' });
  test('POST /auth/login → 200', login1.status === 200, `status: ${login1.status}`);
  test('Login returns JWT token', !!login1.body.token);
  test('Login returns user name', login1.body.user?.name === 'Alice Johnson');
  token1 = login1.body.token;

  const login2 = await apiCall('POST', '/auth/login', { email: 'bob@example.com', password: 'password123' });
  token2 = login2.body.token;
  test('Bob login works', login2.status === 200);

  const loginBad = await apiCall('POST', '/auth/login', { email: 'alice@example.com', password: 'wrongpassword' });
  test('Wrong password → 401', loginBad.status === 401);

  const loginFake = await apiCall('POST', '/auth/login', { email: 'nobody@nowhere.com', password: 'password123' });
  test('Non-existent user → 401', loginFake.status === 401);

  // ── Auth: Me ──
  console.log('\n📌 Auth — GET /auth/me');
  const me = await apiCall('GET', '/auth/me', null, token1);
  test('GET /auth/me → 200 with token', me.status === 200);
  test('Returns user data', me.body.user?.email === 'alice@example.com');
  const meNoAuth = await apiCall('GET', '/auth/me');
  test('GET /auth/me without token → 401', meNoAuth.status === 401);

  // ── Products: List ──
  console.log('\n📌 Products — List with Search & Pagination');
  const products = await apiCall('GET', '/products');
  test('GET /products → 200', products.status === 200);
  test('Returns array of products', Array.isArray(products.body.data));
  test('Returns pagination object', !!products.body.pagination);
  test('Pagination total = 10', products.body.pagination?.total === 10, `got ${products.body.pagination?.total}`);
  productId = products.body.data[0]._id;

  const page1 = await apiCall('GET', '/products?page=1&limit=3');
  test('Pagination limit=3 returns 3 items', page1.body.data?.length === 3, `got ${page1.body.data?.length}`);
  test('hasNext=true on page 1 of 4', page1.body.pagination?.hasNext === true);

  const page2 = await apiCall('GET', '/products?page=2&limit=3');
  test('Page 2 returns different items', page2.body.data?.[0]?._id !== page1.body.data?.[0]?._id);

  const search = await apiCall('GET', '/products?search=headphones');
  test('Search "headphones" returns results', search.body.data?.length > 0);
  test('Search results contain matching title', search.body.data?.[0]?.title?.toLowerCase().includes('headphone'));

  const searchNone = await apiCall('GET', '/products?search=xyznotfound999');
  test('Search with no results returns empty array', searchNone.body.data?.length === 0 && searchNone.status === 200);

  const catSearch = await apiCall('GET', '/products?search=electronics');
  test('Category search works', catSearch.body.data?.length > 0);

  // ── Products: Single ──
  console.log('\n📌 Products — Get Single');
  const single = await apiCall('GET', `/products/${productId}`);
  test('GET /products/:id → 200', single.status === 200);
  test('Returns product with title', !!single.body.data?.title);
  test('Returns product with price', typeof single.body.data?.price === 'number');

  const notFound = await apiCall('GET', '/products/000000000000000000000000');
  test('Unknown product ID → 404', notFound.status === 404);

  // ── Products: Create ──
  console.log('\n📌 Products — Create (Auth Required)');
  const noAuthCreate = await apiCall('POST', '/products', { title: 'Test', price: 9.99, description: 'Test description here', image: 'http://img.com/a.jpg' });
  test('Create without auth → 401', noAuthCreate.status === 401);

  const created = await apiCall('POST', '/products', { title: 'My New Gadget', price: 199.99, description: 'An amazing new gadget that does wonderful things and more.', image: 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=500', category: 'Electronics' }, token1);
  test('POST /products with auth → 201', created.status === 201, `status: ${created.status}`);
  test('Created product has _id', !!created.body.data?._id);
  test('Created product has correct title', created.body.data?.title === 'My New Gadget');
  newProductId = created.body.data?._id;

  const badCreate = await apiCall('POST', '/products', { title: 'Hi', price: -5, description: 'short' }, token1);
  test('Invalid product data → 400', badCreate.status === 400);

  // ── Products: Update ──
  console.log('\n📌 Products — Update (Owner Only)');
  const updated = await apiCall('PUT', `/products/${newProductId}`, { title: 'Updated Gadget Pro', price: 249.99 }, token1);
  test('PUT /products/:id (owner) → 200', updated.status === 200, `status: ${updated.status}`);
  test('Title updated correctly', updated.body.data?.title === 'Updated Gadget Pro');

  const forbidUpdate = await apiCall('PUT', `/products/${newProductId}`, { title: 'Hacked' }, token2);
  test('Non-owner update → 403', forbidUpdate.status === 403);

  // ── Favorites ──
  console.log('\n📌 Favorites');
  const favs = await apiCall('GET', '/favorites', null, token1);
  test('GET /favorites with auth → 200', favs.status === 200);
  test('Returns array', Array.isArray(favs.body.data));
  test('Alice has pre-seeded favorites', favs.body.data?.length >= 1);

  const firstProductId = products.body.data[products.body.data.length - 1]._id;
  const addFav = await apiCall('POST', `/favorites/${firstProductId}`, null, token1);
  test('POST /favorites/:id → 200', addFav.status === 200, `status: ${addFav.status} ${JSON.stringify(addFav.body)}`);

  const dupFav = await apiCall('POST', `/favorites/${firstProductId}`, null, token1);
  test('Duplicate favorite → 409', dupFav.status === 409);

  const removeFav = await apiCall('DELETE', `/favorites/${firstProductId}`, null, token1);
  test('DELETE /favorites/:id → 200', removeFav.status === 200);

  const favsAfter = await apiCall('GET', '/favorites', null, token1);
  const hadBefore = favs.body.data?.length;
  const hasAfter = favsAfter.body.data?.length;
  test('Favorite removed from list', hasAfter === hadBefore);

  // ── Products: Delete ──
  console.log('\n📌 Products — Delete (Owner Only)');
  const forbidDelete = await apiCall('DELETE', `/products/${newProductId}`, null, token2);
  test('Non-owner delete → 403', forbidDelete.status === 403);

  const deleted = await apiCall('DELETE', `/products/${newProductId}`, null, token1);
  test('DELETE /products/:id (owner) → 200', deleted.status === 200);

  const deletedGet = await apiCall('GET', `/products/${newProductId}`);
  test('Deleted product no longer found → 404', deletedGet.status === 404);

  // ── Edge Cases ──
  console.log('\n📌 Edge Cases');
  const noToken = await apiCall('GET', '/favorites');
  test('Favorites without token → 401', noToken.status === 401);
  const badRoute = await apiCall('GET', '/nonexistent');
  test('Unknown route → 404', badRoute.status === 404);

  // ── Summary ──
  console.log('\n' + '═'.repeat(60));
  results.forEach(r => console.log(r));
  console.log('\n' + '═'.repeat(60));
  console.log(`  📊 Results: ${passed} passed, ${failed} failed out of ${passed + failed} tests`);

  if (failed === 0) {
    console.log('  🎉 ALL TESTS PASSED!');
  } else {
    console.log(`  ⚠️  ${failed} test(s) failed`);
  }

  console.log('═'.repeat(60));

  // Sample API responses
  console.log('\n📦 SAMPLE API RESPONSES\n');

  console.log('GET /products?limit=2:');
  const sample = await apiCall('GET', '/products?limit=2');
  console.log(JSON.stringify(sample.body, null, 2));

  console.log('\nPOST /auth/login:');
  const sampleLogin = await apiCall('POST', '/auth/login', { email: 'alice@example.com', password: 'password123' });
  console.log(JSON.stringify({ ...sampleLogin.body, token: sampleLogin.body.token?.slice(0, 30) + '...[truncated]' }, null, 2));

  server.close(() => process.exit(failed > 0 ? 1 : 0));
}

seed();
server.listen(PORT, () => {
  console.log(`Server started on port ${PORT}, running tests...`);
  runTests().catch(err => { console.error(err); server.close(() => process.exit(1)); });
});
