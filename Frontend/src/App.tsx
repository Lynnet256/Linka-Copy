import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import SplashPage from './pages/SplashPage';
import SplashScreen from './components/ui/SplashScreen';
import ProfilePage from './pages/ProfilePage';
import Login from './pages/Login';
import Register from './pages/Register';
import PostAd from './pages/PostAd';
import VideosPage from './pages/VideosPage';
import ChatPage from './pages/ChatPage';
import ChatbotPage from './pages/ChatbotPage';
import { ProtectedRoute } from './contexts/AuthContext';
import EnterpriseBottomNavbar from './components/EnterpriseBottomNavbar';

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





// Enterprise Bottom Navigation Bar - Enhanced with comprehensive features
const BottomNavbar: React.FC = () => {
  return (
    <EnterpriseBottomNavbar
      showLabels={true}
      enableDeepLinking={true}
      enablePerformanceOptimization={true}
    />
  );
};

// Enhanced top navigation component with app title, notification bell, and search icon
const TopNavbar: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [showNotifications, setShowNotifications] = React.useState(false);
  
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
              to="/profile"
              className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all duration-200"
              aria-label="Profile"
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
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" 
                />
              </svg>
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
          <Link to="/register" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  </nav>
);

// Enhanced Layout component with responsive design
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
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
      
      {/* Main Content with responsive padding - Adjusted for expanded navbar */}
      <main className={`
        transition-all duration-300 ease-in-out
        ${isMobile ? 'pb-20 pt-0' : 'pb-0 pt-16'} 
        ${isMainTab && isMobile ? 'min-h-screen' : ''}
      `}>
        {children}
      </main>
      
      {/* Enhanced Bottom Navigation - Mobile only */}
      <BottomNavbar />
      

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


// Main App Component
function App() {
  const [hasError, setHasError] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [appReady, setAppReady] = useState(false);
  const { isAuthenticated, isLoading } = useAuth();

  // Mark app as ready when auth loading completes
  useEffect(() => {
    if (!isLoading) {
      setAppReady(true);
    }
  }, [isLoading]);

  // Handle splash screen completion
  const handleSplashComplete = () => {
    setShowSplash(false);
  };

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
      <>
        {/* Splash Screen - shows on startup and page reloads */}
        {showSplash && (
          <SplashScreen
            minDuration={2000}
            isAppLoaded={appReady}
            onLoadComplete={handleSplashComplete}
            loadingMessage="Loading LinkA..."
          />
        )}
        
        <Router>
          <Routes>
            {/* Root route - redirect to home */}
            <Route path="/" element={<Navigate to="/home" replace />} />
            
            {/* Legacy React splash page for fallback */}
            <Route path="/splash-react" element={<SplashPage />} />
          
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
            <ProtectedRoute requiredAuth={true}>
              <Layout>
                <PostAd />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/profile" element={
            <ProtectedRoute requiredAuth={true}>
              <Layout>
                <ProfilePage />
              </Layout>
            </ProtectedRoute>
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
          
          {/* Videos page - TikTok-style video feed */}
          <Route path="/videos" element={
            <VideosPage />
          } />
          
          {/* Chat page - WhatsApp-style group chat */}
          <Route path="/chat" element={
            <ProtectedRoute requiredAuth={true}>
              <ChatPage />
            </ProtectedRoute>
          } />
          
          {/* Chatbot page - AI assistant */}
          <Route path="/chatbot" element={<ChatbotPage />} />
          <Route path="/app/chatbot" element={<ChatbotPage />} />
          
          {/* 404 route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
      </>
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