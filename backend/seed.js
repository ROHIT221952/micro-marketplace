const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Product = require('./models/Product');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/micro_marketplace';

const users = [
  {
    name: 'Alice Johnson',
    email: 'alice@example.com',
    password: 'password123',
  },
  {
    name: 'Bob Smith',
    email: 'bob@example.com',
    password: 'password123',
  },
];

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

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users
    const createdUsers = await User.create(users);
    console.log(`👥 Created ${createdUsers.length} users`);

    // Create products assigned to users
    const productsWithSellers = products.map((product, index) => ({
      ...product,
      seller: createdUsers[index % 2]._id,
    }));

    const createdProducts = await Product.create(productsWithSellers);
    console.log(`📦 Created ${createdProducts.length} products`);

    // Add some favorites
    createdUsers[0].favorites = [createdProducts[0]._id, createdProducts[2]._id, createdProducts[7]._id];
    createdUsers[1].favorites = [createdProducts[1]._id, createdProducts[4]._id];
    await createdUsers[0].save();
    await createdUsers[1].save();
    console.log('❤️  Added favorites');

    console.log('\n🎉 Seed completed successfully!');
    console.log('\n📋 Test Credentials:');
    console.log('  User 1: alice@example.com / password123');
    console.log('  User 2: bob@example.com / password123');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
