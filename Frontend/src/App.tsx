import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import SplashPage from './pages/SplashPage';

// Simple, working components first
const Home: React.FC = () => (
  <div className="min-h-screen bg-gray-50 pb-20">
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">LinkA Marketplace</h1>
        <p className="text-xl text-gray-600 mb-8">Welcome to Uganda's trusted marketplace</p>
        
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
          <Link to="/categories" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
            Browse Categories
          </Link>
          <Link to="/post-ad" className="bg-yellow-500 text-red-900 px-6 py-3 rounded-lg hover:bg-yellow-400 font-semibold">
            Post Ad
          </Link>
        </div>
      </div>
    </div>
  </div>
);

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
    <div className="min-h-screen bg-gray-50 pb-20">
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

const Search: React.FC = () => (
  <div className="min-h-screen bg-gray-50 pb-20">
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

const About: React.FC = () => (
  <div className="min-h-screen bg-gray-50 pb-20">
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

const PostAd: React.FC = () => (
  <div className="min-h-screen bg-gray-50 pb-20">
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Post an Ad</h1>
      <div className="bg-white rounded-lg shadow-sm p-8">
        <form className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
            <input
              type="text"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter item title"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Describe your item"
            ></textarea>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Price (UGX)</label>
            <input
              type="number"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
          >
            Post Ad
          </button>
        </form>
      </div>
    </div>
  </div>
);

const Profile: React.FC = () => (
  <div className="min-h-screen bg-gray-50 pb-20">
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Profile</h1>
      <div className="bg-white rounded-lg shadow-sm p-8">
        <p className="text-gray-600">User profile and account settings would be displayed here.</p>
      </div>
    </div>
  </div>
);

const Settings: React.FC = () => (
  <div className="min-h-screen bg-gray-50 pb-20">
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Settings</h1>
      <div className="bg-white rounded-lg shadow-sm p-8">
        <p className="text-gray-600">App settings and preferences would be displayed here.</p>
      </div>
    </div>
  </div>
);

const HelpPage: React.FC = () => (
  <div className="min-h-screen bg-gray-50 pb-20">
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Help & Support</h1>
      <div className="bg-white rounded-lg shadow-sm p-8">
        <p className="text-gray-600">Help documentation and support options would be displayed here.</p>
      </div>
    </div>
  </div>
);

const Login: React.FC = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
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
        <Link to="/register" className="text-blue-600 hover:text-blue-500">
          Don't have an account? Sign up
        </Link>
      </div>
    </div>
  </div>
);

const Register: React.FC = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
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
        <Link to="/login" className="text-blue-600 hover:text-blue-500">
          Already have an account? Sign in
        </Link>
      </div>
    </div>
  </div>
);

// Enterprise-grade bottom navigation with Home, Post, Profile tabs
const BottomNavbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [showPostModal, setShowPostModal] = useState(false);

  const navItems = [
    {
      path: '/home',
      label: 'Home',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
      requiresAuth: false
    },
    {
      path: '/post-ad',
      label: 'Post',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      ),
      requiresAuth: false,
      action: 'modal' // Special action for Post button
    },
    {
      path: '/profile',
      label: 'Profile',
      icon: (
        isAuthenticated && user ? (
          <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
            <span className="text-xs font-semibold text-white">
              {user.firstName?.charAt(0) || 'U'}
            </span>
          </div>
        ) : (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        )
      ),
      requiresAuth: false
    }
  ];

  const handleItemClick = (item: any) => {
    if (item.action === 'modal') {
      setShowPostModal(true);
      return;
    }
    
    navigate(item.path);
  };

  // Post Modal Component
  const PostModal = () => {
    const [postData, setPostData] = useState({
      title: '',
      description: '',
      price: '',
      category: '',
      condition: 'new'
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      // Handle post submission logic here
      console.log('Post data:', postData);
      setShowPostModal(false);
      navigate('/post-ad');
    };

    if (!showPostModal) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
        <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Quick Post</h2>
              <button
                onClick={() => setShowPostModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={postData.title}
                  onChange={(e) => setPostData({...postData, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="What are you selling?"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price (UGX)</label>
                <input
                  type="number"
                  required
                  value={postData.price}
                  onChange={(e) => setPostData({...postData, price: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={postData.description}
                  onChange={(e) => setPostData({...postData, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Describe your item..."
                />
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Quick Post
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Mobile Bottom Navbar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
        <div 
          className="flex justify-around items-center py-3 backdrop-blur-md border-t border-white/20"
          style={{
            background: 'linear-gradient(135deg, rgba(75, 14, 30, 0.95), rgba(108, 31, 47, 0.95))'
          }}
        >
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || 
              (item.path === '/home' && location.pathname === '/');
            const isDisabled = item.requiresAuth && !isAuthenticated;

            return (
              <button
                key={item.path}
                onClick={() => handleItemClick(item)}
                disabled={isDisabled}
                className={`
                  flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-all duration-200 min-h-[3rem]
                  ${item.action === 'modal' 
                    ? 'bg-yellow-500 text-red-900 hover:bg-yellow-400 transform hover:scale-105 shadow-lg border-2 border-yellow-300' 
                    : isActive && !isDisabled 
                    ? 'bg-white/20 text-white shadow-lg' 
                    : isDisabled
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                  }
                `}
              >
                <div className="mb-1 flex items-center justify-center">
                  {typeof item.icon === 'string' ? (
                    <span className={`text-xl ${item.action === 'modal' ? 'text-2xl' : ''}`}>
                      {item.icon}
                    </span>
                  ) : (
                    item.icon
                  )}
                </div>
                <span className="text-xs font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      
      {/* Post Modal */}
      <PostModal />
    </>
  );
};

// Enhanced top navigation component with app title, notification bell, and search icon
const TopNavbar: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const [showNotifications, setShowNotifications] = React.useState(false);
  const navigate = useNavigate();
  
  // Mock notifications for demo
  const notifications = [
    { id: 1, title: 'New message', message: 'You have a new message from John', time: '2m ago', unread: true },
    { id: 2, title: 'Price drop alert', message: 'Item in your wishlist is now 20% off', time: '1h ago', unread: true },
    { id: 3, title: 'Order update', message: 'Your order has been shipped', time: '1d ago', unread: false },
  ];
  
  const unreadCount = notifications.filter(n => n.unread).length;
  
  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 md:hidden sticky top-0 z-40">
      <div className="px-4">
        <div className="flex justify-between items-center h-16">
          {/* App Title */}
          <div className="flex items-center">
            <Link to="/home" className="flex-shrink-0 flex items-center">
              <h1 className="text-xl font-bold bg-gradient-to-r from-red-900 to-yellow-500 bg-clip-text text-transparent">
                LinkA
              </h1>
            </Link>
          </div>
          
          {/* Right side icons */}
          <div className="flex items-center space-x-3">
            {/* Search Icon */}
            <Link 
              to="/search" 
              className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all duration-200 relative"
              aria-label="Search"
            >
              <svg 
                className="w-5 h-5" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
                />
              </svg>
            </Link>
            
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all duration-200 relative"
                aria-label="Notifications"
              >
                <svg 
                  className="w-5 h-5" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M15 17h5l-5 5-5-5h5V3h2v14zM10.5 17H7a1 1 0 00-1 1v1a1 1 0 001 1h3.5a1 1 0 001-1v-1a1 1 0 00-1-1z" 
                  />
                </svg>
                
                {/* Notification badge */}
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              
              {/* Notifications dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                  <div className="p-4 border-b border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
                    {unreadCount > 0 && (
                      <p className="text-sm text-gray-500">{unreadCount} new</p>
                    )}
                  </div>
                  
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`p-4 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors ${
                            notification.unread ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h4 className="text-sm font-medium text-gray-900">
                                {notification.title}
                              </h4>
                              <p className="text-sm text-gray-600 mt-1">
                                {notification.message}
                              </p>
                              <p className="text-xs text-gray-400 mt-2">
                                {notification.time}
                              </p>
                            </div>
                            {notification.unread && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full ml-2 mt-1"></div>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-gray-500">
                        <p>No notifications yet</p>
                      </div>
                    )}
                  </div>
                  
                  {notifications.length > 0 && (
                    <div className="p-3 border-t border-gray-100">
                      <button
                        onClick={() => setShowNotifications(false)}
                        className="w-full text-center text-sm text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Mark all as read
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* User Profile Icon/Avatar */}
            <Link
              to={isAuthenticated ? "/profile" : "/login"}
              className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all duration-200"
              aria-label="Profile"
            >
              {isAuthenticated && user ? (
                <div className="w-5 h-5 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                  <span className="text-xs font-semibold text-white">
                    {user.firstName?.charAt(0) || 'U'}
                  </span>
                </div>
              ) : (
                <svg 
                  className="w-5 h-5" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" 
                  />
                </svg>
              )}
            </Link>
          </div>
        </div>
      </div>
      
      {/* Backdrop for notifications dropdown */}
      {showNotifications && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setShowNotifications(false)}
        ></div>
      )}
    </nav>
  );
};

// Desktop navigation component
const DesktopNavbar: React.FC = () => (
  <nav className="hidden md:block bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between h-16">
        <div className="flex items-center">
          <Link to="/" className="flex-shrink-0 flex items-center">
            <h1 className="text-xl font-bold text-blue-600">Linka</h1>
          </Link>
          <div className="ml-10 flex items-baseline space-x-4">
            <Link to="/home" className="text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium">
              Home
            </Link>
            <Link to="/categories" className="text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium">
              Categories
            </Link>
            <Link to="/search" className="text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium">
              Search
            </Link>
            <Link to="/about" className="text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium">
              About
            </Link>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <Link to="/login" className="text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium">
            Login
          </Link>
          <Link 
            to="/register"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  </nav>
);

// Enhanced Layout component with responsive design
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { goBack, previousPath } = useBackButtonNavigation();
  const location = useLocation();
  
  // Check if current device is mobile
  const [isMobile, setIsMobile] = React.useState(false);
  
  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  const mainTabs = ['/home', '/post-ad', '/profile'];
  const isMainTab = mainTabs.includes(location.pathname);
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop Navigation - Hidden on mobile */}
      <DesktopNavbar />
      
      {/* Top Navbar - Mobile only */}
      <TopNavbar />
      
      {/* Main Content with responsive padding */}
      <main className={`
        transition-all duration-300 ease-in-out
        ${isMobile ? 'pb-20 pt-0' : 'pb-0 pt-16'} 
        ${isMainTab && isMobile ? 'min-h-screen' : ''}
      `}>
        {children}
      </main>
      
      {/* Enhanced Bottom Navigation - Mobile only */}
      <BottomNavbar />
      
      {/* Mobile-specific UI enhancements */}
      {isMobile && isMainTab && (
        <div className="fixed bottom-24 left-0 right-0 flex justify-center z-30 pointer-events-none">
          <div className="bg-black/10 backdrop-blur-sm rounded-full px-4 py-2">
            <div className="flex items-center space-x-2 text-white text-sm">
              {previousPath && mainTabs.includes(previousPath) && (
                <button
                  onClick={goBack}
                  className="flex items-center space-x-1 hover:bg-white/20 rounded-full px-3 py-1 transition-colors pointer-events-auto"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  <span>Back</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 404 Component
const NotFound: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center pb-20">
    <div className="text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
      <p className="text-gray-600 mb-8">Page not found</p>
      <Link to="/" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
        Go back home
      </Link>
    </div>
  </div>
);

// Custom hook for back button navigation
const useBackButtonNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [previousPath, setPreviousPath] = React.useState<string | null>(null);
  
  // Track navigation history
  React.useEffect(() => {
    const currentPath = location.pathname;
    
    // Skip tracking for certain routes
    const skipTracking = ['/splash', '/login', '/register', '/404'];
    if (skipTracking.includes(currentPath)) return;
    
    setPreviousPath(prev => prev === currentPath ? prev : currentPath);
  }, [location.pathname]);
  
  // Handle browser back button
  React.useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      // Custom back button handling for mobile tabs
      const mainTabs = ['/home', '/post-ad', '/profile'];
      
      if (mainTabs.includes(location.pathname) && previousPath) {
        // If we're on a main tab and have a previous tab, go back to previous tab
        event.preventDefault();
        navigate(previousPath, { replace: true });
      } else if (mainTabs.includes(location.pathname)) {
        // If we're on the first main tab, navigate to the splash screen
        event.preventDefault();
        navigate('/splash', { replace: true });
      }
      // Otherwise, let the browser handle it normally
    };
    
    window.addEventListener('popstate', handlePopState);
    
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [navigate, location.pathname, previousPath]);
  
  const goBack = React.useCallback(() => {
    if (previousPath) {
      navigate(previousPath, { replace: true });
    } else {
      navigate('/splash', { replace: true });
    }
  }, [navigate, previousPath]);
  
  return { goBack, previousPath, currentPath: location.pathname };
};

// Main App Component
function App() {
  const [hasError, setHasError] = useState(false);

  // Error boundary for the entire app
  if (hasError) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        padding: '20px',
        textAlign: 'center',
        backgroundColor: '#f3f4f6',
        fontFamily: 'system-ui, sans-serif'
      }}>
        <h1 style={{ color: '#dc2626', marginBottom: '16px' }}>LinkA Marketplace</h1>
        <p style={{ color: '#6b7280', marginBottom: '20px' }}>
          Application error. Please refresh the page.
        </p>
        <button 
          onClick={() => window.location.reload()} 
          style={{
            backgroundColor: '#3b82f6',
            color: 'white',
            padding: '10px 20px',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          Reload Page
        </button>
      </div>
    );
  }



  try {
    return (
      <Router>
        <Routes>
          {/* Root route - redirect to home */}
          <Route path="/" element={<Navigate to="/home" replace />} />
          
          {/* Splash page */}
          <Route path="/splash" element={<SplashPage />} />
          
          {/* Auth routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Main routes with layout */}
          <Route path="/home" element={
            <Layout>
              <Home />
            </Layout>
          } />
          
          <Route path="/categories" element={
            <Layout>
              <Categories />
            </Layout>
          } />
          
          <Route path="/search" element={
            <Layout>
              <Search />
            </Layout>
          } />
          
          <Route path="/about" element={
            <Layout>
              <About />
            </Layout>
          } />
          
          <Route path="/post-ad" element={
            <Layout>
              <PostAd />
            </Layout>
          } />
          
          <Route path="/profile" element={
            <Layout>
              <Profile />
            </Layout>
          } />
          
          <Route path="/settings" element={
            <Layout>
              <Settings />
            </Layout>
          } />
          
          <Route path="/help" element={
            <Layout>
              <HelpPage />
            </Layout>
          } />
          
          {/* 404 route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    );
  } catch (error) {
    console.error('App render error:', error);
    setHasError(true);
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        padding: '20px',
        textAlign: 'center',
        backgroundColor: '#f3f4f6',
        fontFamily: 'system-ui, sans-serif'
      }}>
        <h1 style={{ color: '#dc2626', marginBottom: '16px' }}>LinkA Marketplace</h1>
        <p style={{ color: '#6b7280', marginBottom: '20px' }}>
          Loading...
        </p>
        <div style={{
          width: '40px',
          height: '40px',
          border: '4px solid #e5e7eb',
          borderTop: '4px solid #3b82f6',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }
}

export default App;