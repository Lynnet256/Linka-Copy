import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNavigationService } from '../services/navigationService';
import { Button } from './ui/Button';
import { Menu, X, User, Plus, LogOut, Bell } from 'lucide-react';

const HomeNavbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigationService = useNavigationService();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isHomePage = location.pathname === '/app/home' || location.pathname === '/';

  const handleLogout = async () => {
    try {
      await logout();
      await navigationService.navigateToCategories();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handlePostAd = async () => {
    await navigationService.navigateToStartSelling();
  };

  return (
    <nav 
      className="sticky top-0 z-50 border-b border-white/20 backdrop-blur-md transition-all duration-300"
      style={{
        background: isHomePage 
          ? 'linear-gradient(135deg, rgba(75, 14, 30, 0.95), rgba(108, 31, 47, 0.95))'
          : 'linear-gradient(135deg, rgba(75, 14, 30, 0.95), rgba(108, 31, 47, 0.95))'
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

          {/* Desktop Navigation - Visible on all pages */}
          <div className="hidden md:flex space-x-6">
            <Link 
              to="/app/categories" 
              className="text-white/90 hover:text-yellow-300 transition-colors font-medium"
            >
              Categories
            </Link>
            <Link 
              to="/app/search" 
              className="text-white/90 hover:text-yellow-300 transition-colors font-medium"
            >
              Search
            </Link>
            <Link 
              to="/app/about" 
              className="text-white/90 hover:text-yellow-300 transition-colors font-medium"
            >
              About
            </Link>
            <Link 
              to="/app/business" 
              className="text-white/90 hover:text-yellow-300 transition-colors font-medium"
            >
              Business Portal
            </Link>
          </div>

          {/* Desktop Auth Section */}
          <div className="hidden md:flex items-center space-x-4">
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
                
                <div className="relative group">
                  <button className="flex items-center space-x-1 text-white/90 hover:text-yellow-300 transition-colors">
                    <Bell size={18} />
                  </button>
                  
                  <div className="absolute right-0 mt-2 w-48 bg-white/95 backdrop-blur-md rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    <div className="py-1">
                      <div className="px-4 py-2 text-sm text-gray-700 font-medium border-b">
                        Notifications
                      </div>
                      <div className="px-4 py-2 text-sm text-gray-500">
                        No new notifications
                      </div>
                    </div>
                  </div>
                </div>

                <div className="relative group">
                  <button className="flex items-center space-x-1 text-white/90 hover:text-yellow-300 transition-colors">
                    <User size={18} />
                    <span className="font-medium">{user.firstName}</span>
                  </button>
                  
                  <div className="absolute right-0 mt-2 w-48 bg-white/95 backdrop-blur-md rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    <div className="py-1">
                      <Link
                        to="/app/profile"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 font-medium"
                      >
                        Profile
                      </Link>
                      <Link
                        to="/app/settings"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Settings
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                      >
                        <LogOut size={14} />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link 
                  to="/app/login" 
                  className="text-white/90 hover:text-yellow-300 transition-colors font-medium"
                >
                  Login
                </Link>
                <Link 
                  to="/app/register"
                  className="bg-yellow-500 hover:bg-yellow-400 text-red-900 font-semibold px-4 py-2 rounded transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-white hover:text-yellow-300 transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-white/20 backdrop-blur-sm">
            <div className="py-4 space-y-2">
              <Link
                to="/app/categories"
                className="block py-2 text-white/90 hover:text-yellow-300 transition-colors font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Categories
              </Link>
              <Link
                to="/app/search"
                className="block py-2 text-white/90 hover:text-yellow-300 transition-colors font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Search
              </Link>
              <Link
                to="/app/about"
                className="block py-2 text-white/90 hover:text-yellow-300 transition-colors font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                About
              </Link>
              <Link
                to="/app/business"
                className="block py-2 text-white/90 hover:text-yellow-300 transition-colors font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Business Portal
              </Link>
              
              <div className="border-t border-white/20 pt-4 mt-4">
                {isAuthenticated && user ? (
                  <>
                    <button
                      onClick={() => {
                        handlePostAd();
                        setIsMenuOpen(false);
                      }}
                      className="block w-full text-left py-2 text-yellow-300 font-medium"
                    >
                      Post Ad
                    </button>
                    <Link
                      to="/app/profile"
                      className="block py-2 text-white/90 hover:text-yellow-300"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Profile
                    </Link>
                    <Link
                      to="/app/settings"
                      className="block py-2 text-white/90 hover:text-yellow-300"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Settings
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout();
                        setIsMenuOpen(false);
                      }}
                      className="block w-full text-left py-2 text-red-300"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/app/login"
                      className="block py-2 text-white/90 hover:text-yellow-300"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Login
                    </Link>
                    <Link
                      to="/app/register"
                      className="block py-2 text-yellow-300 font-medium"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default HomeNavbar;