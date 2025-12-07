// Mock API for development and testing when backend is not available
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// Enable CORS for all routes
app.use(cors());
app.use(express.json());

// Mock data
const mockCategories = [
  {
    id: 1,
    name: 'Electronics',
    slug: 'electronics',
    description: 'Phones, computers, tablets, and gadgets',
    isActive: true,
    isFeatured: true,
    itemCount: 150,
    sortOrder: 1,
    emojiSymbol: '💻',
    colorCode: '#3B82F6',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 2,
    name: 'Home & Garden',
    slug: 'home-garden',
    description: 'Furniture, appliances, and garden supplies',
    isActive: true,
    isFeatured: true,
    itemCount: 89,
    sortOrder: 2,
    emojiSymbol: '🪑',
    colorCode: '#10B981',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 3,
    name: 'Fashion & Clothing',
    slug: 'fashion-clothing',
    description: 'Clothes, shoes, and accessories',
    isActive: true,
    isFeatured: true,
    itemCount: 234,
    sortOrder: 3,
    emojiSymbol: '👕',
    colorCode: '#F59E0B',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 4,
    name: 'Vehicles',
    slug: 'vehicles',
    description: 'Cars, motorcycles, and vehicle parts',
    isActive: true,
    isFeatured: true,
    itemCount: 67,
    sortOrder: 4,
    emojiSymbol: '🚗',
    colorCode: '#EF4444',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 5,
    name: 'Sports & Recreation',
    slug: 'sports-recreation',
    description: 'Sports equipment and outdoor gear',
    isActive: true,
    isFeatured: true,
    itemCount: 45,
    sortOrder: 5,
    emojiSymbol: '⚽',
    colorCode: '#8B5CF6',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 6,
    name: 'Books & Media',
    slug: 'books-media',
    description: 'Books, music, movies, and educational materials',
    isActive: true,
    isFeatured: true,
    itemCount: 123,
    sortOrder: 6,
    emojiSymbol: '📚',
    colorCode: '#06B6D4',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const mockListings = [
  {
    id: 1,
    title: 'iPhone 13 Pro Max - Excellent Condition',
    description: 'Barely used iPhone 13 Pro Max in excellent condition. Comes with original box and charger.',
    price: 850000,
    categoryId: 1,
    listingType: 'SELL',
    conditionType: 'LIKE_NEW',
    status: 'ACTIVE',
    location: 'Kampala',
    city: 'Kampala',
    mainImage: 'https://via.placeholder.com/400x300',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    viewCount: 45,
    favoriteCount: 8,
    contactCount: 3
  },
  {
    id: 2,
    title: 'Office Desk - Solid Wood',
    description: 'Beautiful solid wood office desk, perfect for home office setup.',
    price: 450000,
    categoryId: 2,
    listingType: 'SELL',
    conditionType: 'GOOD',
    status: 'ACTIVE',
    location: 'Entebbe',
    city: 'Entebbe',
    mainImage: 'https://via.placeholder.com/400x300',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    viewCount: 23,
    favoriteCount: 5,
    contactCount: 1
  },
  {
    id: 3,
    title: 'Designer Handbag - Authentic',
    description: 'Genuine designer handbag, authentic with certificate of authenticity.',
    price: 1200000,
    categoryId: 3,
    listingType: 'SELL',
    conditionType: 'NEW',
    status: 'ACTIVE',
    location: 'Jinja',
    city: 'Jinja',
    mainImage: 'https://via.placeholder.com/400x300',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    viewCount: 67,
    favoriteCount: 12,
    contactCount: 7
  }
];

// Helper function to simulate network delay
const simulateDelay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

// Categories endpoints
app.get('/api/categories/active', async (req, res) => {
  await simulateDelay();
  res.json(mockCategories);
});

app.get('/api/categories/popular', async (req, res) => {
  await simulateDelay();
  const limit = parseInt(req.query.limit) || 8;
  res.json(mockCategories.slice(0, limit));
});

app.get('/api/categories/featured', async (req, res) => {
  await simulateDelay();
  res.json(mockCategories.filter(cat => cat.isFeatured));
});

// Listings endpoints
app.get('/api/listings/featured', async (req, res) => {
  await simulateDelay();
  res.json(mockListings);
});

app.get('/api/listings/latest', async (req, res) => {
  await simulateDelay();
  const limit = parseInt(req.query.limit) || 10;
  res.json(mockListings.slice(0, limit));
});

app.get('/api/listings', async (req, res) => {
  await simulateDelay();
  // Simple pagination mock
  const page = parseInt(req.query.page) || 0;
  const size = parseInt(req.query.size) || 20;
  const start = page * size;
  const end = start + size;
  
  res.json({
    content: mockListings.slice(start, end),
    currentPage: page,
    totalPages: Math.ceil(mockListings.length / size),
    totalElements: mockListings.length,
    hasNext: end < mockListings.length,
    hasPrevious: page > 0
  });
});

// Search endpoint
app.get('/api/listings/search', async (req, res) => {
  await simulateDelay();
  const search = req.query.search?.toString().toLowerCase() || '';
  const filtered = mockListings.filter(listing => 
    listing.title.toLowerCase().includes(search) || 
    listing.description.toLowerCase().includes(search)
  );
  
  res.json({
    content: filtered,
    currentPage: 0,
    totalPages: 1,
    totalElements: filtered.length,
    hasNext: false,
    hasPrevious: false
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Auth endpoints
app.get('/api/auth/me', (req, res) => {
  res.json({ 
    id: 1, 
    firstName: 'John', 
    lastName: 'Doe', 
    email: 'john@example.com',
    userType: 'INDIVIDUAL',
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString()
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  // Mock user database
  const mockUsers = {
    'admin@linka.com': { password: 'admin123', userType: 'ADMIN', firstName: 'Admin', lastName: 'User' },
    'john@example.com': { password: 'password123', userType: 'BUYER', firstName: 'John', lastName: 'Doe' },
    'jane@example.com': { password: 'password123', userType: 'SELLER', firstName: 'Jane', lastName: 'Smith' }
  };
  
  const user = mockUsers[email];
  
  if (!user || user.password !== password) {
    return res.status(401).json({ 
      message: 'Invalid email or password',
      timestamp: new Date().toISOString(),
      path: '/api/auth/login'
    });
  }
  
  res.json({ 
    tokens: {
      accessToken: 'mock-access-token-' + Date.now(),
      refreshToken: 'mock-refresh-token-' + Date.now(),
      expiresIn: 3600,
      tokenType: 'Bearer'
    },
    user: {
      id: 1, 
      firstName: user.firstName, 
      lastName: user.lastName, 
      email: email,
      userType: user.userType,
      emailVerified: true,
      phoneNumber: '+256700000000',
      location: 'Kampala',
      city: 'Kampala',
      district: 'Kampala',
      status: 'ACTIVE',
      phoneVerified: true,
      lastLogin: new Date().toISOString(),
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: new Date().toISOString()
    },
    message: 'Login successful'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Mock API server running on http://localhost:${PORT}`);
  console.log(`📊 Available endpoints:`);
  console.log(`   GET /api/categories/active`);
  console.log(`   GET /api/categories/popular?limit=8`);
  console.log(`   GET /api/categories/featured`);
  console.log(`   GET /api/listings/featured`);
  console.log(`   GET /api/listings/latest?limit=10`);
  console.log(`   GET /api/listings?page=0&size=20`);
  console.log(`   GET /api/listings/search?q=search_term`);
  console.log(`   GET /api/health`);
  console.log(`   GET /api/auth/me`);
  console.log(`   POST /api/auth/login`);
});

module.exports = app;