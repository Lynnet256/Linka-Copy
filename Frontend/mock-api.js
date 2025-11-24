const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 8082;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('dist'));

// Mock data
const mockCategories = [
  {
    id: 1,
    name: 'Electronics',
    description: 'Electronic devices and gadgets',
    icon: 'laptop',
    imageUrl: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400',
    parentCategoryId: null,
    isActive: true,
    sortOrder: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 2,
    name: 'Vehicles',
    description: 'Cars, motorcycles, and other vehicles',
    icon: 'car',
    imageUrl: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400',
    parentCategoryId: null,
    isActive: true,
    sortOrder: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 3,
    name: 'Real Estate',
    description: 'Properties for sale or rent',
    icon: 'home',
    imageUrl: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400',
    parentCategoryId: null,
    isActive: true,
    sortOrder: 3,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 4,
    name: 'Fashion',
    description: 'Clothing and accessories',
    icon: 'shirt',
    imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400',
    parentCategoryId: null,
    isActive: true,
    sortOrder: 4,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 5,
    name: 'Home & Garden',
    description: 'Home improvement and garden supplies',
    icon: 'tree-pine',
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400',
    parentCategoryId: null,
    isActive: true,
    sortOrder: 5,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const mockListings = [
  {
    id: 1,
    title: 'MacBook Pro 16-inch M2',
    description: 'Excellent condition MacBook Pro with M2 chip, 16GB RAM, 512GB SSD. Perfect for professional work.',
    price: 185000,
    conditionType: 'LIKE_NEW',
    listingType: 'SELL',
    status: 'ACTIVE',
    sellerId: 1,
    categoryId: 1,
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800',
      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800'
    ],
    attributes: {
      brand: 'Apple',
      model: 'MacBook Pro',
      year: '2023',
      ram: '16GB',
      storage: '512GB SSD'
    },
    createdAt: '2025-11-20T10:00:00.000Z',
    updatedAt: '2025-11-20T10:00:00.000Z'
  },
  {
    id: 2,
    title: 'Toyota Corolla 2020',
    description: 'Well-maintained Toyota Corolla with excellent fuel efficiency. Recently serviced.',
    price: 12500000,
    conditionType: 'GOOD',
    listingType: 'SELL',
    status: 'ACTIVE',
    sellerId: 2,
    categoryId: 2,
    images: [
      'https://images.unsplash.com/photo-1549924231-f129b911e442?w=800'
    ],
    attributes: {
      make: 'Toyota',
      model: 'Corolla',
      year: '2020',
      mileage: '45000',
      transmission: 'Automatic'
    },
    createdAt: '2025-11-19T14:30:00.000Z',
    updatedAt: '2025-11-19T14:30:00.000Z'
  },
  {
    id: 3,
    title: '3 Bedroom Apartment - Kileleshwa',
    description: 'Spacious 3-bedroom apartment in Kileleshwa with modern finishes and excellent security.',
    price: 85000,
    conditionType: 'NEW',
    listingType: 'RENT',
    status: 'ACTIVE',
    sellerId: 3,
    categoryId: 3,
    images: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800'
    ],
    attributes: {
      bedrooms: '3',
      bathrooms: '2',
      sqft: '1200',
      furnished: 'Yes',
      parking: '2 spaces'
    },
    createdAt: '2025-11-18T09:15:00.000Z',
    updatedAt: '2025-11-18T09:15:00.000Z'
  }
];

// API Routes
app.get('/api/categories/popular', (req, res) => {
  const limit = parseInt(req.query.limit) || 8;
  res.json({
    data: mockCategories.slice(0, limit),
    total: mockCategories.length
  });
});

app.get('/api/listings/featured', (req, res) => {
  res.json({
    data: mockListings,
    total: mockListings.length
  });
});

app.get('/api/listings/latest', (req, res) => {
  const limit = parseInt(req.query.limit) || 8;
  res.json({
    data: mockListings.slice(0, limit),
    total: mockListings.length
  });
});

// Auth endpoints
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  // Mock authentication - accept any email/password
  if (email && password) {
    res.json({
      data: {
        accessToken: 'mock-jwt-token',
        refreshToken: 'mock-refresh-token',
        expiresIn: 900,
        tokenType: 'Bearer',
        user: {
          id: 1,
          firstName: 'John',
          lastName: 'Doe',
          email: email,
          userType: 'BUYER',
          emailVerified: true,
          phone: '+254700000000',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      }
    });
  } else {
    res.status(400).json({
      error: 'Invalid credentials'
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'UP',
    timestamp: new Date().toISOString(),
    service: 'LinkA Mock API'
  });
});

// Serve the frontend app for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`Mock API server running on http://localhost:${PORT}`);
  console.log('Mock data loaded:');
  console.log(`- ${mockCategories.length} categories`);
  console.log(`- ${mockListings.length} listings`);
});