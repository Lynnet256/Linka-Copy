import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNavigationService } from '../services/navigationService';
import { 
  Menu, 
  X, 
  Home, 
  User, 
  Plus, 
  LogOut, 
  Bell, 
  Search,
  MessageCircle,
  HelpCircle,
  Settings,
  ShoppingBag,
  UserCheck,
  Shield
} from 'lucide-react';
import { Button } from './ui/Button';

const UnifiedNavbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const navigationService = useNavigationService();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      await navigationService.navigateToCategories();
      setIsProfileMenuOpen(false);
      setIsMobileMenuOpen(false);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handlePostAd = async () => {
    await navigationService.navigateToStartSelling();
    setIsMobileMenuOpen(false);
  };

  const handleItemClick = (path: string, requiresAuth?: boolean) => {
    if (requiresAuth && !isAuthenticated) {
      navigate('/app/login');
      return;
    }
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  const isActiveRoute = (path: string) => {
    return location.pathname === path || 
           (path === '/app/home' && location.pathname === '/');
  };

  const isHomePage = location.pathname === '/app/home' || location.pathname === '/';

  // Mock notifications
  const notifications = [
    { id: 1, title: 'New message', message: 'You have a new message from John', time: '2m ago', unread: true },
    { id: 2, title: 'Price drop alert', message: 'Item in your wishlist is now 20% off', time: '1h ago', unread: true }
  ];
  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden md:block sticky top-0 z-50 border-b border-white/20 backdrop-blur-md transition-all duration-300">
        <div 
          className="bg-gradient-to-r from-red-900 to-red-800"
          style={{
            background: 'linear-gradient(135deg, rgba(75, 14, 30, 0.95), rgba(108, 31, 47, 0.95))'
          }}
        >
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-center py-4">
              {/* Logo */}
              <Link 
                to="/" 
                className="text-2xl font-bold text-white hover:text-yellow-300 transition-colors drop-shadow-sm"
              >
                LinkA
              </Link>

              {/* Desktop Navigation Items */}
              <div className="flex space-x-6">
                {[
                  { path: '/app/home', label: 'Home', icon: Home },
                  { path: '/app/categories', label: 'Categories', icon: ShoppingBag },
                  { path: '/app/search', label: 'Search', icon: Search },
                  { path: '/app/about', label: 'About', icon: UserCheck },
                  { path: '/app/business', label: 'Business Portal', icon: Shield }
                ].map((item) => {
                  const Icon = item.icon;
                  const isActive = isActiveRoute(item.path);
                  
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200 ${
                        isActive 
                          ? 'bg-white/20 text-white shadow-lg' 
                          : 'text-white/80 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <Icon size={18} />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              {/* Desktop Auth Section */}
              <div className="flex items-center space-x-4">
                {isAuthenticated && user ? (
                  <>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={handlePostAd}
                      className="flex items-center space-x-1 border-white/30 text-white hover:bg-white hover:text-red-900 backdrop-blur-sm"
                    >
                      <Plus size={16} />
                      <span>Post Ad</span>
                    </Button>
                    
                    {/* Notifications */}
                    <div className="relative">
                      <button 
                        onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                        className="flex items-center space-x-1 text-white/90 hover:text-yellow-300 transition-colors p-2 rounded-lg hover:bg-white/10"
                      >
                        <Bell size={18} />
                        {unreadCount > 0 && (
                          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                            {unreadCount > 9 ? '9+' : unreadCount}
                          </span>
                        )}
                      </button>
                    </div>

                    {/* Profile Dropdown */}
                    <div className="relative">
                      <button
                        onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                        className="flex items-center space-x-2 text-white/90 hover:text-yellow-300 transition-colors p-2 rounded-lg hover:bg-white/10"
                      >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-600 flex items-center justify-center">
                          <span className="text-sm font-semibold text-red-900">
                            {user.firstName?.charAt(0) || 'U'}
                          </span>
                        </div>
                        <span className="font-medium">{user.firstName}</span>
                      </button>
                      
                      {isProfileMenuOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white/95 backdrop-blur-md rounded-lg shadow-xl border border-white/20 z-50">
                          <div className="py-1">
                            <div className="px-4 py-2 text-sm text-gray-700 font-medium border-b">
                              {user.firstName} {user.lastName}
                            </div>
                            <Link
                              to="/app/profile"
                              className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                              onClick={() => setIsProfileMenuOpen(false)}
                            >
                              <User size={16} className="mr-2" />
                              Profile
                            </Link>
                            <Link
                              to="/app/settings"
                              className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                              onClick={() => setIsProfileMenuOpen(false)}
                            >
                              <Settings size={16} className="mr-2" />
                              Settings
                            </Link>
                            <button
                              onClick={handleLogout}
                              className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                            >
                              <LogOut size={16} className="mr-2" />
                              Logout
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <Link 
                      to="/app/login" 
                      className="text-white/90 hover:text-yellow-300 transition-colors font-medium px-4 py-2"
                    >
                      Login
                    </Link>
                    <Link 
                      to="/app/register"
                      className="bg-yellow-500 hover:bg-yellow-400 text-red-900 font-semibold px-4 py-2 rounded-lg transition-colors"
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Top Navigation */}
      <nav className="md:hidden sticky top-0 z-40 border-b border-white/20 backdrop-blur-md bg-gradient-to-r from-red-900 to-red-800">
        <div className="px-4">
          <div className="flex justify-between items-center h-16">
            {/* App Title */}
            <Link to="/" className="flex-shrink-0 flex items-center">
              <h1 className="text-xl font-bold text-white hover:text-yellow-300 transition-colors">
                LinkA
              </h1>
            </Link>
            
            {/* Mobile Action Buttons */}
            <div className="flex items-center space-x-3">
              {/* Search */}
              <Link 
                to="/app/search" 
                className="p-2 text-white hover:text-yellow-300 hover:bg-white/10 rounded-full transition-all duration-200"
                aria-label="Search"
              >
                <Search size={20} />
              </Link>
              
              {/* Notifications */}
              {isAuthenticated && (
                <button
                  className="p-2 text-white hover:text-yellow-300 hover:bg-white/10 rounded-full transition-all duration-200 relative"
                  aria-label="Notifications"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 text-white hover:text-yellow-300 hover:bg-white/10 rounded-full transition-all duration-200"
                aria-label="Menu"
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm">
          <div className="absolute top-0 right-0 w-80 max-w-full h-full bg-white/95 backdrop-blur-md shadow-xl">
            <div className="p-6">
              {/* Header */}
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-bold text-gray-900">Menu</h2>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100"
                >
                  <X size={24} />
                </button>
              </div>

              {/* User Info */}
              {isAuthenticated && user && (
                <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-yellow-50 rounded-lg border border-red-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-600 flex items-center justify-center">
                      <span className="text-lg font-semibold text-red-900">
                        {user.firstName?.charAt(0) || 'U'}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {user.firstName} {user.lastName}
                      </h3>
                      <p className="text-sm text-gray-600">{user.email}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Items */}
              <div className="space-y-2 mb-6">
                {[
                  { path: '/app/home', label: 'Home', icon: Home },
                  { path: '/app/categories', label: 'Categories', icon: ShoppingBag },
                  { path: '/app/search', label: 'Search', icon: Search },
                  { path: '/app/about', label: 'About', icon: UserCheck },
                  { path: '/app/business', label: 'Business Portal', icon: Shield }
                ].map((item) => {
                  const Icon = item.icon;
                  const isActive = isActiveRoute(item.path);
                  
                  return (
                    <button
                      key={item.path}
                      onClick={() => handleItemClick(item.path)}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 text-left ${
                        isActive 
                          ? 'bg-red-100 text-red-900 border-l-4 border-red-500' 
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Icon size={20} />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Quick Actions */}
              {isAuthenticated ? (
                <div className="space-y-2 mb-6">
                  <button
                    onClick={handlePostAd}
                    className="w-full flex items-center justify-center space-x-2 bg-yellow-500 hover:bg-yellow-400 text-red-900 font-semibold px-4 py-3 rounded-lg transition-colors"
                  >
                    <Plus size={20} />
                    <span>Post Ad</span>
                  </button>
                  
                  <button
                    onClick={() => handleItemClick('/app/profile')}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <User size={20} />
                    <span>Profile</span>
                  </button>
                  
                  <button
                    onClick={() => handleItemClick('/app/settings')}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <Settings size={20} />
                    <span>Settings</span>
                  </button>
                  
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <LogOut size={20} />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2 mb-6">
                  <button
                    onClick={() => handleItemClick('/app/login')}
                    className="w-full flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-3 rounded-lg transition-colors"
                  >
                    <User size={20} />
                    <span>Login</span>
                  </button>
                  
                  <button
                    onClick={() => handleItemClick('/app/register')}
                    className="w-full flex items-center justify-center space-x-2 bg-yellow-500 hover:bg-yellow-400 text-red-900 font-semibold px-4 py-3 rounded-lg transition-colors"
                  >
                    <UserCheck size={20} />
                    <span>Sign Up</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50">
        <div 
          className="flex justify-around items-center py-2 backdrop-blur-md border-t border-white/20"
          style={{
            background: 'linear-gradient(135deg, rgba(75, 14, 30, 0.95), rgba(108, 31, 47, 0.95))'
          }}
        >
          {[
            { path: '/app/home', label: 'Home', icon: Home },
            { path: '/app/profile', label: 'Profile', icon: User, requiresAuth: true },
            { path: '/app/chatbot', label: 'AI Chat', icon: MessageCircle },
            { path: '/app/help', label: 'Help', icon: HelpCircle }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = isActiveRoute(item.path);
            const isDisabled = item.requiresAuth && !isAuthenticated;

            return (
              <button
                key={item.path}
                onClick={() => handleItemClick(item.path, item.requiresAuth)}
                disabled={isDisabled}
                className={`flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-all duration-200 min-h-[3rem] ${
                  isActive && !isDisabled 
                    ? 'bg-white/20 text-white shadow-lg' 
                    : isDisabled
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon 
                  size={20} 
                  className={`mb-1 ${isActive ? 'drop-shadow-sm' : ''}`}
                />
                <span className="text-xs font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Backdrop for dropdowns */}
      {(isProfileMenuOpen || isNotificationsOpen) && (
        <div 
          className="fixed inset-0 z-30" 
          onClick={() => {
            setIsProfileMenuOpen(false);
            setIsNotificationsOpen(false);
          }}
        />
      )}
    </>
  );
};

export default UnifiedNavbar;