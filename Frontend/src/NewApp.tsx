import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import UnifiedNavbar from './components/UnifiedNavbar';
import EnhancedProfile from './components/EnhancedProfile';
import { Button } from './components/ui/Button';

// Simple Home Page
const Home: React.FC = () => (
  <div className="min-h-screen bg-gray-50 pb-20 md:pb-8">
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Welcome to LinkA</h1>
        <p className="text-xl text-gray-600 mb-8">Uganda's trusted marketplace platform</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold mb-2">Buy Items</h3>
            <p className="text-gray-600">Find great deals from local sellers</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold mb-2">Sell Items</h3>
            <p className="text-gray-600">List your items for sale</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold mb-2">Connect</h3>
            <p className="text-gray-600">Meet buyers and sellers in your area</p>
          </div>
        </div>

        <div className="flex justify-center space-x-4">
          <Button 
            onClick={() => window.location.href = '/app/categories'}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Browse Categories
          </Button>
          <Button 
            onClick={() => window.location.href = '/app/post-ad'}
            className="bg-yellow-500 text-red-900 px-6 py-3 rounded-lg hover:bg-yellow-400 font-semibold"
          >
            Post Ad
          </Button>
        </div>
      </div>
    </div>
  </div>
);

// Categories Page
const Categories: React.FC = () => {
  const categories = [
    { name: 'Electronics', icon: '💻', count: 150 },
    { name: 'Vehicles', icon: '🚗', count: 75 },
    { name: 'Real Estate', icon: '🏠', count: 50 },
    { name: 'Fashion', icon: '👕', count: 200 },
    { name: 'Services', icon: '🔧', count: 80 },
    { name: 'Jobs', icon: '💼', count: 100 },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Categories</h1>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories.map((category, index) => (
            <div key={index} className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer">
              <div className="text-center">
                <div className="text-4xl mb-3">{category.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{category.name}</h3>
                <p className="text-gray-600">{category.count} items</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Search Page
const Search: React.FC = () => (
  <div className="min-h-screen bg-gray-50 pb-20 md:pb-8">
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Search</h1>
      <div className="max-w-md">
        <input
          type="text"
          placeholder="Search for items..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button className="mt-4 w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700">
          Search
        </button>
      </div>
    </div>
  </div>
);

// About Page
const About: React.FC = () => (
  <div className="min-h-screen bg-gray-50 pb-20 md:pb-8">
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">About LinkA</h1>
      <div className="bg-white rounded-lg shadow-sm p-8">
        <p className="text-gray-600 mb-4">
          LinkA is Uganda's trusted marketplace platform connecting buyers and sellers across the country.
        </p>
        <p className="text-gray-600 mb-4">
          Our mission is to make buying and selling as easy and secure as possible, with a focus on 
          local communities and trusted transactions.
        </p>
        <h3 className="text-xl font-semibold mb-4">Why Choose LinkA?</h3>
        <ul className="list-disc list-inside text-gray-600 space-y-2">
          <li>Trusted platform with verified users</li>
          <li>Local community focus</li>
          <li>Mobile money integration</li>
          <li>Secure messaging system</li>
          <li>Free to use</li>
        </ul>
      </div>
    </div>
  </div>
);

// Business Portal Page
const Business: React.FC = () => (
  <div className="min-h-screen bg-gray-50 pb-20 md:pb-8">
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Business Portal</h1>
      <div className="bg-white rounded-lg shadow-sm p-8">
        <p className="text-gray-600 mb-4">
          LinkA Business Portal provides enterprise-grade tools for businesses to manage their presence on our platform.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">Analytics Dashboard</h3>
            <p className="text-gray-600">Track your business performance and insights</p>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">Bulk Management</h3>
            <p className="text-gray-600">Manage multiple listings and inventory</p>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">API Access</h3>
            <p className="text-gray-600">Integrate with your existing systems</p>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">Priority Support</h3>
            <p className="text-gray-600">Dedicated account management</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Chatbot Page
const Chatbot: React.FC = () => (
  <div className="min-h-screen bg-gray-50 pb-20 md:pb-8">
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">AI Assistant</h1>
      <div className="bg-white rounded-lg shadow-sm p-8">
        <p className="text-gray-600 mb-4">
          Get instant help from our AI assistant for buying, selling, and platform guidance.
        </p>
        <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
          <p className="text-blue-800">AI Chat feature coming soon!</p>
        </div>
      </div>
    </div>
  </div>
);

// Help Page
const Help: React.FC = () => (
  <div className="min-h-screen bg-gray-50 pb-20 md:pb-8">
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Help & Support</h1>
      <div className="bg-white rounded-lg shadow-sm p-8">
        <p className="text-gray-600 mb-4">
          Get help with using LinkA platform, account issues, and general support.
        </p>
        <div className="space-y-4">
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">Getting Started</h3>
            <p className="text-gray-600">Learn how to create an account and start selling</p>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">Safety & Security</h3>
            <p className="text-gray-600">Guidelines for safe transactions</p>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">Account Management</h3>
            <p className="text-gray-600">Manage your profile and settings</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Login Page (Simple)
const Login: React.FC = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center pb-20 md:pb-8">
    <div className="bg-white p-8 rounded-lg shadow-sm w-full max-w-md">
      <h2 className="text-2xl font-bold text-center mb-6">Sign In</h2>
      <form className="space-y-4">
        <input
          type="email"
          placeholder="Email"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
        >
          Sign In
        </button>
      </form>
      <div className="text-center mt-4">
        <a href="/app/register" className="text-blue-600 hover:text-blue-500">
          Don't have an account? Sign up
        </a>
      </div>
    </div>
  </div>
);

// Register Page (Simple)
const Register: React.FC = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center pb-20 md:pb-8">
    <div className="bg-white p-8 rounded-lg shadow-sm w-full max-w-md">
      <h2 className="text-2xl font-bold text-center mb-6">Sign Up</h2>
      <form className="space-y-4">
        <input
          type="text"
          placeholder="First Name"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="text"
          placeholder="Last Name"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="email"
          placeholder="Email"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
        >
          Sign Up
        </button>
      </form>
      <div className="text-center mt-4">
        <a href="/app/login" className="text-blue-600 hover:text-blue-500">
          Already have an account? Sign in
        </a>
      </div>
    </div>
  </div>
);

// 404 Page
const NotFound: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center pb-20 md:pb-8">
    <div className="text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
      <p className="text-gray-600 mb-8">Page not found</p>
      <a href="/" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
        Go back home
      </a>
    </div>
  </div>
);

// Main Layout Component
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <UnifiedNavbar />
      <main className="transition-all duration-300 ease-in-out">
        {children}
      </main>
    </div>
  );
};

// Main App Component
function NewApp() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Root route - redirect to home */}
          <Route path="/" element={<Navigate to="/app/home" replace />} />
          
          {/* Auth routes */}
          <Route path="/app/login" element={<Login />} />
          <Route path="/app/register" element={<Register />} />
          
          {/* Main routes with unified layout */}
          <Route path="/app/home" element={
            <Layout>
              <Home />
            </Layout>
          } />
          
          <Route path="/app/categories" element={
            <Layout>
              <Categories />
            </Layout>
          } />
          
          <Route path="/app/search" element={
            <Layout>
              <Search />
            </Layout>
          } />
          
          <Route path="/app/about" element={
            <Layout>
              <About />
            </Layout>
          } />
          
          <Route path="/app/business" element={
            <Layout>
              <Business />
            </Layout>
          } />
          
          <Route path="/app/chatbot" element={
            <Layout>
              <Chatbot />
            </Layout>
          } />
          
          <Route path="/app/help" element={
            <Layout>
              <Help />
            </Layout>
          } />
          
          <Route path="/app/profile" element={
            <Layout>
              <EnhancedProfile />
            </Layout>
          } />
          
          {/* 404 route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default NewApp;