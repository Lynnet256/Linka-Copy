import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useAppState } from '../../contexts/AppStateContext';
import {
  Menu,
  X,
  Home,
  Search,
  Plus,
  User,
  Bell,
  Settings,
  LogOut,
  Shield,
  Star,
  HelpCircle,
  Heart,
  MessageCircle,
  Eye,
  TrendingUp,
  Camera,
  ChevronDown,
  ChevronUp,
  Grid3X3,
  Filter,
  Bookmark,
  Clock,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  Crown,
  Users,
  HeartHandshake
} from 'lucide-react';
import { Button } from '../ui/Button';

// Enhanced mobile navigation with enterprise features
interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: React.ReactNode;
  badge?: string | number;
  requiresAuth?: boolean;
  subItems?: NavigationItem[];
  category?: 'main' | 'user' | 'utility' | 'business';
  accessibility?: {
    'aria-label'?: string;
    'aria-describedby'?: string;
    role?: string;
  };
}

interface EnhancedMobileNavigationProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose?: () => void;
  position?: 'left' | 'right';
  animation?: 'slide' | 'fade' | 'scale';
  enableGestures?: boolean;
  enableKeyboardNavigation?: boolean;
  enableVoiceNavigation?: boolean;
}

export default function EnhancedMobileNavigation({
  isOpen,
  onToggle,
  onClose,
  position = 'left',
  animation = 'slide',
  enableGestures = true,
  enableKeyboardNavigation = true,
  enableVoiceNavigation = false
}: EnhancedMobileNavigationProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { showNotification } = useAppState();
  const menuRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isSwipeGesture, setIsSwipeGesture] = useState(false);
  const [swipeStart, setSwipeStart] = useState({ x: 0, y: 0 });

  // Enhanced navigation items with accessibility and categorization
  const navigationItems: NavigationItem[] = [
    {
      id: 'home',
      label: 'Home',
      path: '/app/home',
      icon: <Home size={20} />,
      category: 'main',
      accessibility: { 'aria-label': 'Go to home page' }
    },
    {
      id: 'search',
      label: 'Search',
      path: '/app/search',
      icon: <Search size={20} />,
      category: 'main',
      accessibility: { 'aria-label': 'Search listings' }
    },
    {
      id: 'categories',
      label: 'Categories',
      path: '/app/categories',
      icon: <Grid3X3 size={20} />,
      category: 'main',
      accessibility: { 'aria-label': 'Browse categories' }
    },
    {
      id: 'featured',
      label: 'Featured',
      path: '/app/featured',
      icon: <Star size={20} />,
      category: 'main',
      accessibility: { 'aria-label': 'Featured listings' }
    },
    {
      id: 'wishlist',
      label: 'Wishlist',
      path: '/app/wishlist',
      icon: <Heart size={20} />,
      badge: '3',
      category: 'user',
      requiresAuth: true,
      accessibility: { 'aria-label': 'View wishlist' }
    },
    {
      id: 'messages',
      label: 'Messages',
      path: '/app/messages',
      icon: <MessageCircle size={20} />,
      badge: '5',
      category: 'user',
      requiresAuth: true,
      accessibility: { 'aria-label': 'View messages' }
    },
    {
      id: 'profile',
      label: 'Profile',
      path: '/app/profile',
      icon: <User size={20} />,
      category: 'user',
      requiresAuth: true,
      accessibility: { 'aria-label': 'View profile' }
    },
    {
      id: 'notifications',
      label: 'Notifications',
      path: '/app/notifications',
      icon: <Bell size={20} />,
      badge: '7',
      category: 'user',
      requiresAuth: true,
      accessibility: { 'aria-label': 'View notifications' }
    },
    {
      id: 'analytics',
      label: 'Analytics',
      path: '/app/analytics',
      icon: <TrendingUp size={20} />,
      category: 'business',
      requiresAuth: true,
      subItems: [
        {
          id: 'views',
          label: 'Profile Views',
          path: '/app/analytics/views',
          icon: <Eye size={16} />
        },
        {
          id: 'engagement',
          label: 'Engagement',
          path: '/app/analytics/engagement',
          icon: <HeartHandshake size={16} />
        }
      ],
      accessibility: { 'aria-label': 'View analytics dashboard' }
    },
    {
      id: 'subscription',
      label: 'Subscription',
      path: '/app/subscription',
      icon: <Crown size={20} />,
      category: 'business',
      requiresAuth: true,
      accessibility: { 'aria-label': 'Manage subscription' }
    },
    {
      id: 'settings',
      label: 'Settings',
      path: '/app/settings',
      icon: <Settings size={20} />,
      category: 'utility',
      accessibility: { 'aria-label': 'Account settings' }
    },
    {
      id: 'help',
      label: 'Help & Support',
      path: '/app/help',
      icon: <HelpCircle size={20} />,
      category: 'utility',
      accessibility: { 'aria-label': 'Get help and support' }
    }
  ];

  // Categorized navigation items
  const categorizedItems = {
    main: navigationItems.filter(item => item.category === 'main'),
    user: navigationItems.filter(item => item.category === 'user'),
    business: navigationItems.filter(item => item.category === 'business'),
    utility: navigationItems.filter(item => item.category === 'utility')
  };

  // Enhanced event handlers with accessibility
  const handleItemClick = useCallback((item: NavigationItem, event?: React.MouseEvent) => {
    event?.preventDefault();
    
    // Check authentication requirements
    if (item.requiresAuth && !isAuthenticated) {
      showNotification({
        type: 'warning',
        title: 'Authentication Required',
        message: 'Please login to access this feature'
      });
      navigate('/app/login');
      return;
    }

    // Handle sub-items
    if (item.subItems && item.subItems.length > 0) {
      setActiveDropdown(activeDropdown === item.id ? null : item.id);
      return;
    }

    // Navigate to item
    navigate(item.path);
    onClose?.();
    
    // Announce navigation for screen readers
    const announcement = `Navigated to ${item.label}`;
    const ariaLive = document.createElement('div');
    ariaLive.setAttribute('aria-live', 'polite');
    ariaLive.setAttribute('aria-atomic', 'true');
    ariaLive.className = 'sr-only';
    ariaLive.textContent = announcement;
    document.body.appendChild(ariaLive);
    setTimeout(() => document.body.removeChild(ariaLive), 1000);
  }, [isAuthenticated, navigate, onClose, showNotification, activeDropdown]);

  // Enhanced logout handler
  const handleLogout = useCallback(async () => {
    try {
      await logout();
      showNotification({
        type: 'success',
        title: 'Logged Out',
        message: 'You have been successfully logged out'
      });
      navigate('/app/home');
      onClose?.();
    } catch (error) {
      showNotification({
        type: 'error',
        title: 'Logout Failed',
        message: 'Unable to log out. Please try again.'
      });
    }
  }, [logout, navigate, onClose, showNotification]);

  // Swipe gesture handlers
  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (!enableGestures) return;
    
    const touch = e.touches[0];
    setSwipeStart({ x: touch.clientX, y: touch.clientY });
    setIsSwipeGesture(true);
  }, [enableGestures]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!enableGestures || !isSwipeGesture) return;
    
    const touch = e.touches[0];
    const deltaX = touch.clientX - swipeStart.x;
    const deltaY = touch.clientY - swipeStart.y;
    
    // Detect swipe direction
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
      if ((position === 'left' && deltaX > 0) || (position === 'right' && deltaX < 0)) {
        // Swipe to close
        if (isOpen) {
          onToggle();
        }
      }
    }
  }, [enableGestures, isSwipeGesture, swipeStart, position, isOpen, onToggle]);

  const handleTouchEnd = useCallback(() => {
    setIsSwipeGesture(false);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    if (!enableKeyboardNavigation) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      const focusableElements = menuRef.current?.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      
      if (!focusableElements) return;

      const firstElement = focusableElements[0] as HTMLElement;
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

      switch (e.key) {
        case 'Escape':
          onToggle();
          break;
        case 'Tab':
          if (e.shiftKey) {
            if (document.activeElement === firstElement) {
              lastElement.focus();
              e.preventDefault();
            }
          } else {
            if (document.activeElement === lastElement) {
              firstElement.focus();
              e.preventDefault();
            }
          }
          break;
        case 'ArrowDown':
        case 'ArrowUp':
          // Handle arrow key navigation between items
          const currentIndex = Array.from(focusableElements).indexOf(document.activeElement as Element);
          const nextIndex = e.key === 'ArrowDown' 
            ? Math.min(currentIndex + 1, focusableElements.length - 1)
            : Math.max(currentIndex - 1, 0);
          
          (focusableElements[nextIndex] as HTMLElement).focus();
          e.preventDefault();
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onToggle, enableKeyboardNavigation]);

  // Gesture event listeners
  useEffect(() => {
    if (!enableGestures) return;

    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: true });
    document.addEventListener('touchend', handleTouchEnd);

    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd, enableGestures]);

  // Focus management
  useEffect(() => {
    if (isOpen && menuRef.current) {
      // Focus the first focusable element
      const firstFocusable = menuRef.current.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      ) as HTMLElement;
      firstFocusable?.focus();
    }
  }, [isOpen]);

  // Animation classes
  const getAnimationClasses = () => {
    const baseClasses = 'fixed inset-0 z-50 flex';
    
    switch (animation) {
      case 'slide':
        return `${baseClasses} ${
          isOpen 
            ? position === 'left' ? 'translate-x-0' : 'translate-x-0'
            : position === 'left' ? '-translate-x-full' : 'translate-x-full'
        } transition-transform duration-300 ease-in-out`;
      case 'fade':
        return `${baseClasses} ${
          isOpen ? 'bg-opacity-50' : 'bg-opacity-0 pointer-events-none'
        } transition-all duration-300 ease-in-out`;
      case 'scale':
        return `${baseClasses} ${
          isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none'
        } transition-all duration-300 ease-in-out`;
      default:
        return baseClasses;
    }
  };

  const getMenuClasses = () => {
    const baseClasses = 'bg-white shadow-xl overflow-y-auto';
    
    switch (animation) {
      case 'slide':
        return `${baseClasses} ${
          position === 'left' 
            ? isOpen ? 'translate-x-0' : '-translate-x-full'
            : isOpen ? 'translate-x-0' : 'translate-x-full'
        } transition-transform duration-300 ease-in-out w-80`;
      case 'fade':
        return `${baseClasses} ${
          isOpen ? 'opacity-100' : 'opacity-0'
        } transition-opacity duration-300 ease-in-out w-80 max-w-sm`;
      case 'scale':
        return `${baseClasses} ${
          isOpen ? 'scale-100' : 'scale-95'
        } transition-transform duration-300 ease-in-out w-80`;
      default:
        return baseClasses;
    }
  };

  // Render navigation category
  const renderNavigationCategory = (categoryName: string, items: NavigationItem[], title: string) => {
    if (items.length === 0) return null;

    return (
      <div key={categoryName} className="mb-6">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-4">
          {title}
        </h3>
        <div className="space-y-1">
          {items.map((item) => (
            <div key={item.id}>
              <button
                onClick={(e) => handleItemClick(item, e)}
                className={`
                  w-full flex items-center px-4 py-3 text-left text-gray-700 hover:bg-gray-50 
                  focus:outline-none focus:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-inset
                  transition-colors duration-200 rounded-lg mx-2
                  ${location.pathname === item.path ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-500' : ''}
                `}
                aria-label={item.accessibility?.['aria-label']}
                aria-expanded={item.subItems ? activeDropdown === item.id : undefined}
                aria-haspopup={item.subItems ? 'true' : undefined}
              >
                <span className="flex-shrink-0 mr-3" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="flex-grow font-medium">{item.label}</span>
                {item.badge && (
                  <span className="flex-shrink-0 ml-2 px-2 py-1 text-xs font-semibold bg-red-500 text-white rounded-full">
                    {item.badge}
                  </span>
                )}
                {item.subItems && (
                  <span className="flex-shrink-0 ml-2" aria-hidden="true">
                    {activeDropdown === item.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </span>
                )}
              </button>

              {/* Sub-items dropdown */}
              {item.subItems && activeDropdown === item.id && (
                <div className="ml-8 mt-1 space-y-1">
                  {item.subItems.map((subItem) => (
                    <button
                      key={subItem.id}
                      onClick={(e) => handleItemClick(subItem, e)}
                      className="w-full flex items-center px-4 py-2 text-left text-gray-600 hover:bg-gray-50 focus:outline-none focus:bg-gray-50 rounded-lg transition-colors duration-200"
                      aria-label={subItem.accessibility?.['aria-label']}
                    >
                      <span className="flex-shrink-0 mr-3" aria-hidden="true">
                        {subItem.icon}
                      </span>
                      <span className="text-sm">{subItem.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        ref={overlayRef}
        className={`fixed inset-0 bg-black transition-opacity duration-300 ${
          isOpen ? 'opacity-50' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onToggle}
        aria-hidden="true"
      />

      {/* Menu */}
      <div
        ref={menuRef}
        className={getMenuClasses()}
        style={{
          top: 0,
          [position]: 0,
          height: '100vh'
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-navigation-title"
        aria-describedby="mobile-navigation-description"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
          <div>
            <h2 id="mobile-navigation-title" className="text-lg font-semibold">
              Navigation
            </h2>
            <p id="mobile-navigation-description" className="text-sm text-blue-100">
              Navigate through the application
            </p>
          </div>
          <button
            onClick={onToggle}
            className="p-2 rounded-lg hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/50 transition-colors"
            aria-label="Close navigation menu"
          >
            <X size={24} />
          </button>
        </div>

        {/* User Section */}
        {isAuthenticated && user && (
          <div className="p-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-lg font-semibold text-white">
                  {user.firstName?.charAt(0) || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-sm text-gray-500 truncate">{user.email}</p>
                <div className="flex items-center mt-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                  <span className="text-xs text-gray-500">Online</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto py-4">
          {renderNavigationCategory('main', categorizedItems.main, 'Main')}
          {isAuthenticated && renderNavigationCategory('user', categorizedItems.user, 'Account')}
          {isAuthenticated && renderNavigationCategory('business', categorizedItems.business, 'Business')}
          {renderNavigationCategory('utility', categorizedItems.utility, 'More')}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          {isAuthenticated ? (
            <div className="space-y-2">
              <Button
                onClick={handleLogout}
                variant="outline"
                className="w-full justify-start text-red-600 border-red-200 hover:bg-red-50"
                aria-label="Sign out of your account"
              >
                <LogOut size={18} className="mr-2" />
                Sign Out
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              <Button
                onClick={() => {
                  navigate('/app/login');
                  onClose?.();
                }}
                variant="outline"
                className="w-full justify-start"
                aria-label="Sign in to your account"
              >
                <User size={18} className="mr-2" />
                Sign In
              </Button>
              <Button
                onClick={() => {
                  navigate('/app/register');
                  onClose?.();
                }}
                className="w-full justify-start"
                aria-label="Create a new account"
              >
                <User size={18} className="mr-2" />
                Sign Up
              </Button>
            </div>
          )}
          
          {/* App Version */}
          <div className="mt-4 pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-400 text-center">
              LinkA v2.1.0
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

// Enhanced hamburger button component
interface EnhancedHamburgerButtonProps {
  isOpen: boolean;
  onToggle: () => void;
  badge?: string | number;
  variant?: 'default' | 'minimal' | 'rounded';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  accessibility?: {
    'aria-label'?: string;
    'aria-expanded'?: boolean;
    'aria-controls'?: string;
  };
}

export function EnhancedHamburgerButton({
  isOpen,
  onToggle,
  badge,
  variant = 'default',
  size = 'md',
  className = '',
  accessibility = {}
}: EnhancedHamburgerButtonProps) {
  const getSizeClasses = () => {
    switch (size) {
      case 'sm': return 'w-8 h-8 p-1.5';
      case 'lg': return 'w-12 h-12 p-3';
      default: return 'w-10 h-10 p-2';
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'minimal':
        return 'bg-transparent hover:bg-gray-100';
      case 'rounded':
        return 'bg-white rounded-full shadow-md hover:shadow-lg';
      default:
        return 'bg-white/90 backdrop-blur-sm rounded-lg shadow-md hover:shadow-lg hover:bg-white';
    }
  };

  const getIconClasses = () => {
    return isOpen 
      ? 'transform rotate-45 translate-y-0.5' 
      : 'transform rotate-0 -translate-y-1.5';
  };

  return (
    <button
      onClick={onToggle}
      className={`
        relative flex flex-col justify-center items-center 
        ${getSizeClasses()} ${getVariantClasses()} 
        transition-all duration-200 ease-in-out 
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset
        ${className}
      `}
      aria-label={accessibility['aria-label'] || 'Toggle navigation menu'}
      aria-expanded={isOpen}
      aria-controls="mobile-navigation"
      {...accessibility}
    >
      {/* Hamburger lines */}
      <div className="w-full h-0.5 bg-gray-700 mb-1.5 transition-all duration-200">
        <div className={`w-full h-0.5 bg-gray-700 transition-all duration-200 ${isOpen ? getIconClasses() : ''}`} />
      </div>
      <div className="w-full h-0.5 bg-gray-700 transition-all duration-200" />
      <div className="w-full h-0.5 bg-gray-700 mt-1.5 transition-all duration-200">
        <div className={`w-full h-0.5 bg-gray-700 transition-all duration-200 ${isOpen ? getIconClasses() : ''}`} />
      </div>

      {/* Badge */}
      {badge && (
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
          {badge > 9 ? '9+' : badge}
        </span>
      )}
    </button>
  );
}

export default EnhancedMobileNavigation;