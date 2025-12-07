import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useAppSelector } from '../store/store';
import { 
  selectCurrentPath, 
  selectIsNavigating, 
  selectNavigationHistory 
} from '../store/slices/navigationSlice';
import { useNavigationService } from '../services/navigationService';
import { 
  ARIALiveRegion, 
  ScreenReaderUtils,
  VisualAccessibility 
} from '../utils/accessibilityUtils';
import {
  useNavigationBadges,
  useNavigationState,
  useNavigationAccessibility,
  useNavigationAnalytics
} from '../hooks/useNavigation';
import VideoPostCreator from './video/VideoPostCreator';
import { 
  Home, 
  User, 
  MessageCircle, 
  Plus,
  Video,
  AlertCircle,
  Loader2
} from 'lucide-react';

// Enhanced navigation item interface
interface NavigationItem {
  id: string;
  path: string;
  label: string;
  icon: React.ReactNode;
  requiresAuth?: boolean;
  badge?: number | string;
  isActive?: boolean;
  disabled?: boolean;
  category: 'main' | 'user' | 'utility' | 'business';
  order: number;
  accessibility?: {
    'aria-label': string;
    'aria-describedby'?: string;
    role?: string;
  };
  performance?: {
    lazy?: boolean;
    preload?: boolean;
  };
}

// Error boundary for navigation failures
interface NavigationError {
  message: string;
  code: string;
  timestamp: number;
  retryable: boolean;
}

interface EnterpriseBottomNavbarProps {
  className?: string;
  showLabels?: boolean;
  enableDeepLinking?: boolean;
  enablePerformanceOptimization?: boolean;
}

// Main Enterprise Bottom Navigation Bar Component
const EnterpriseBottomNavbar: React.FC<EnterpriseBottomNavbarProps> = ({
  className = '',
  showLabels = true,
  enableDeepLinking = true,
  enablePerformanceOptimization = true
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const navigationService = useNavigationService();
  
  // Redux state
  const currentPath = useAppSelector(selectCurrentPath);
  const isNavigating = useAppSelector(selectIsNavigating);
  const navigationHistory = useAppSelector(selectNavigationHistory);
  
  // Enhanced state management using custom hooks
  const { badges, hasBadge, getBadgeCount } = useNavigationBadges();
  const { 
    isTransitioning, 
    transitionError, 
    startTransition, 
    completeTransition, 
    failTransition 
  } = useNavigationState();
  const { announcementsEnabled, announce } = useNavigationAccessibility();
  const { trackNavigation } = useNavigationAnalytics();

  // Component state
  const [navigationError, setNavigationError] = useState<NavigationError | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);
  const [focusedItem, setFocusedItem] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [showVideoCreator, setShowVideoCreator] = useState(false);
  
  // Refs for performance optimization
  const navbarRef = useRef<HTMLDivElement>(null);
  const announcementRef = useRef<HTMLDivElement>(null);
  const retryTimeoutRef = useRef<NodeJS.Timeout>();

  // Enhanced navigation items with comprehensive configuration
  const navigationItems = useMemo<NavigationItem[]>(() => [
    {
      id: 'home',
      path: '/home',
      label: 'Home',
      icon: <Home size={24} />,
      category: 'main',
      order: 1,
      requiresAuth: false,
      accessibility: {
        'aria-label': 'Navigate to home page',
        'aria-describedby': 'home-description'
      },
      performance: { preload: true }
    },
    {
      id: 'videos',
      path: '/videos',
      label: 'Videos',
      icon: <Video size={24} />,
      category: 'main',
      order: 2,
      requiresAuth: false,
      accessibility: {
        'aria-label': 'Browse videos and reels',
        'aria-describedby': 'videos-description'
      },
      performance: { preload: true }
    },
    {
      id: 'post',
      path: '/videos',
      label: 'Create',
      icon: <Plus size={24} />,
      category: 'business',
      order: 3,
      requiresAuth: true,
      accessibility: {
        'aria-label': 'Create video content',
        'aria-describedby': 'post-description'
      },
      performance: { lazy: true }
    },
    {
      id: 'chat',
      path: '/chat',
      label: 'Chat',
      icon: <MessageCircle size={24} />,
      category: 'user',
      order: 4,
      requiresAuth: true,
      badge: getBadgeCount('chat'), // Dynamic badge from hook
      accessibility: {
        'aria-label': 'Open messaging',
        'aria-describedby': 'chat-description'
      },
      performance: { preload: true }
    },
    {
      id: 'profile',
      path: '/profile',
      label: 'Profile',
      icon: isAuthenticated && user ? (
        <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
          <span className="text-xs font-semibold text-white">
            {user.firstName?.charAt(0) || 'U'}
          </span>
        </div>
      ) : (
        <User size={24} />
      ),
      category: 'user',
      order: 5,
      requiresAuth: false,
      accessibility: {
        'aria-label': 'View user profile',
        'aria-describedby': 'profile-description'
      },
      performance: { preload: true }
    }
  ], [isAuthenticated, user, getBadgeCount]);

  // Enhanced navigation handler with comprehensive error handling
  const handleNavigation = useCallback(async (item: NavigationItem, event?: React.MouseEvent) => {
    event?.preventDefault();
    
    // Clear previous errors and start transition
    setNavigationError(null);
    setIsRetrying(true);
    startTransition();
    
    try {
      // Accessibility announcement (conditional to reduce performance impact)
      if (announcementsEnabled && process.env.NODE_ENV === 'development') {
        announce(`Navigating to ${item.label}`);
        ARIALiveRegion.announce(`Navigating to ${item.label}`, 'navigation-announcement');
      }
      
      // Handle authentication requirements
      if (item.requiresAuth && !isAuthenticated) {
        // Store intended destination for post-auth redirect
        sessionStorage.setItem('postAuthRedirect', item.path);
        
        completeTransition();
        navigate('/login', {
          state: {
            from: location.pathname,
            intendedPath: item.path,
            message: `Please log in to access ${item.label}`
          }
        });
        return;
      }
      
      // Handle special cases (like post modal)
      if (item.id === 'post') {
        completeTransition();
        setShowVideoCreator(true);
        return;
      }
      
      // Basic navigation to avoid service dependency issues
      navigate(item.path);
      completeTransition();
      
      // Track navigation analytics (non-blocking)
      if (trackNavigation) {
        requestIdleCallback(() => trackNavigation(item.path), { timeout: 100 });
      }
      
    } catch (error) {
      console.error('Navigation error:', error);
      
      const navError: NavigationError = {
        message: `Failed to navigate to ${item.label}`,
        code: 'NAVIGATION_ERROR',
        timestamp: Date.now(),
        retryable: true
      };
      
      setNavigationError(navError);
      failTransition(navError.message);
      
      // Auto-retry with cleanup
      if (navError.retryable && !retryTimeoutRef.current) {
        retryTimeoutRef.current = setTimeout(() => {
          retryTimeoutRef.current = undefined;
          setNavigationError(null);
        }, 2000);
      }
      
    } finally {
      setIsRetrying(false);
    }
  }, [isAuthenticated, location.pathname, navigate, announcementsEnabled, announce, startTransition, completeTransition, failTransition, trackNavigation]);

  // Video creator success handler
  const handleVideoCreatorSuccess = useCallback((videoId: string) => {
    console.log('Video created successfully:', videoId);
    setShowVideoCreator(false);
    // Navigate to videos page to show the new video
    navigate('/videos');
  }, [navigate]);

  const handleVideoCreatorClose = useCallback(() => {
    setShowVideoCreator(false);
  }, []);

  // Retry navigation handler
  const handleRetryNavigation = useCallback((item: NavigationItem) => {
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = undefined;
    }
    setNavigationError(null);
    handleNavigation(item);
  }, [handleNavigation]);

  // Auto-hide navbar on scroll (with performance optimization)
  useEffect(() => {
    let ticking = false;
    
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;
          
          // Hide navbar when scrolling down, show when scrolling up
          if (currentScrollY > lastScrollY && currentScrollY > 100) {
            setIsVisible(false);
          } else {
            setIsVisible(true);
          }
          
          setLastScrollY(currentScrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    // Only add scroll listener if optimization is enabled
    if (enablePerformanceOptimization) {
      window.addEventListener('scroll', handleScroll, { passive: true });
      return () => window.removeEventListener('scroll', handleScroll);
    }
  }, [lastScrollY, enablePerformanceOptimization]);

  // Keyboard navigation enhancement
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const { key } = event;
      const focusableItems = navigationItems.filter(item => !item.disabled);
      
      if (key === 'Escape') {
        setFocusedItem(null);
        return;
      }
      
      const currentIndex = focusedItem 
        ? focusableItems.findIndex(item => item.id === focusedItem)
        : -1;
      
      switch (key) {
        case 'ArrowLeft':
        case 'ArrowUp':
          event.preventDefault();
          const prevIndex = currentIndex > 0 ? currentIndex - 1 : focusableItems.length - 1;
          setFocusedItem(focusableItems[prevIndex]?.id || null);
          break;
          
        case 'ArrowRight':
        case 'ArrowDown':
          event.preventDefault();
          const nextIndex = currentIndex < focusableItems.length - 1 ? currentIndex + 1 : 0;
          setFocusedItem(focusableItems[nextIndex]?.id || null);
          break;
          
        case 'Enter':
        case ' ':
          event.preventDefault();
          if (focusedItem) {
            const item = focusableItems.find(item => item.id === focusedItem);
            if (item) {
              handleNavigation(item);
            }
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [navigationItems, focusedItem, handleNavigation]);

  // Deep linking support
  useEffect(() => {
    if (!enableDeepLinking) return;
    
    const handlePopState = () => {
      // Update active states based on current path
      const activeItem = navigationItems.find(item => 
        item.path === location.pathname || 
        (item.path === '/home' && location.pathname === '/')
      );
      
      if (announcementsEnabled) {
        announce(`Page changed to ${activeItem?.label || 'current page'}`);
        ARIALiveRegion.announce(
          `Page changed to ${activeItem?.label || 'current page'}`,
          'navigation-announcement'
        );
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [location.pathname, navigationItems, enableDeepLinking, announcementsEnabled, announce]);

  // Cross-browser compatibility enhancements
  useEffect(() => {
    // Handle viewport changes for various orientations
    const handleOrientationChange = () => {
      // Force re-render on orientation change to ensure proper layout
      setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
      }, 100);
    };

    const handleResize = () => {
      // Handle responsive changes - announcements are managed by the hook
    };

    window.addEventListener('orientationchange', handleOrientationChange);
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('orientationchange', handleOrientationChange);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Accessibility enhancements
  useEffect(() => {
    // Add skip links for screen readers
    ScreenReaderUtils.addSkipLink('main-content', 'Skip to main content');
    
    // Announce navigation changes
    if (announcementsEnabled) {
      const currentItem = navigationItems.find(item => 
        item.path === location.pathname || 
        (item.path === '/home' && location.pathname === '/')
      );
      
      if (currentItem) {
        announce(`Current page: ${currentItem.label}`);
        ARIALiveRegion.announce(
          `Current page: ${currentItem.label}`,
          'current-page-announcement'
        );
      }
    }
  }, [location.pathname, navigationItems, announcementsEnabled, announce]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
      ARIALiveRegion.cleanup();
    };
  }, []);

  // Memoized active state calculation
  const getActiveState = useCallback((item: NavigationItem) => {
    const isActive = location.pathname === item.path || 
      (item.path === '/home' && location.pathname === '/');
    return isActive;
  }, [location.pathname]);

  // Memoized disabled state calculation
  const getDisabledState = useCallback((item: NavigationItem) => {
    return item.requiresAuth && !isAuthenticated;
  }, [isAuthenticated]);

  // Get visual accessibility contrast ratio
  const contrastRatio = VisualAccessibility.getContrastRatio('#FFFFFF', '#4B0E1E');

  return (
    <>
      {/* Accessibility Live Region */}
      <div
        ref={announcementRef}
        id="navigation-announcement"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      />
      
      {/* Current Page Announcement */}
      <div
        id="current-page-announcement"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      />

      {/* Enterprise Bottom Navigation Bar */}
      <nav
        ref={navbarRef}
        className={`
          fixed bottom-0 left-0 right-0 z-50 md:hidden h-20
          transition-transform duration-300 ease-in-out
          ${isVisible ? 'translate-y-0' : 'translate-y-full'}
          ${className}
        `}
        role="navigation"
        aria-label="Main navigation"
        style={{
          background: 'linear-gradient(135deg, rgba(75, 14, 30, 0.98), rgba(108, 31, 47, 0.98))',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderTop: '1px solid rgba(255, 255, 255, 0.2)',
          // Ensure minimum contrast ratio
          ...(contrastRatio < 4.5 && {
            background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.95), rgba(25, 25, 25, 0.95))'
          })
        }}
      >
        <div className="flex justify-around items-center h-full px-2">
          {navigationItems.map((item) => {
            const isActive = getActiveState(item);
            const isDisabled = getDisabledState(item);
            const hasError = navigationError?.message.includes(item.label);
            const isFocused = focusedItem === item.id;

            return (
              <div key={item.id} className="relative flex-1 max-w-[20%]">
                {/* Error indicator */}
                {hasError && (
                  <div
                    className="absolute -top-1 -right-1 z-10"
                    role="alert"
                    aria-label={`Navigation error for ${item.label}`}
                  >
                    <AlertCircle size={12} className="text-red-400" />
                  </div>
                )}

                {/* Navigation Button */}
                <button
                  onClick={(e) => !hasError && handleNavigation(item, e)}
                  onMouseEnter={() => setFocusedItem(item.id)}
                  onMouseLeave={() => setFocusedItem(null)}
                  disabled={isDisabled || isRetrying || hasError}
                  className={`
                    flex flex-col items-center justify-center
                    w-full h-16 min-h-[4rem] px-2 py-2
                    rounded-lg transition-all duration-200
                    focus:outline-none focus:ring-2 focus:ring-white focus:ring-inset
                    ${item.id === 'post'
                      ? 'bg-yellow-500 text-red-900 hover:bg-yellow-400 transform hover:scale-105 shadow-lg border-2 border-yellow-300'
                      : isActive && !isDisabled && !hasError
                      ? 'bg-white/20 text-white shadow-lg'
                      : isDisabled
                      ? 'text-gray-400 cursor-not-allowed opacity-50'
                      : hasError
                      ? 'text-red-400 hover:bg-red-500/10'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                    }
                    ${isFocused ? 'ring-2 ring-white/50' : ''}
                    ${isRetrying && !hasError ? 'cursor-wait' : ''}
                  `}
                  aria-label={item.accessibility?.['aria-label']}
                  aria-describedby={item.accessibility?.['aria-describedby']}
                  aria-current={isActive ? 'page' : undefined}
                  aria-disabled={isDisabled || hasError}
                  role="menuitem"
                  tabIndex={isFocused ? 0 : -1}
                >
                  {/* Icon Container */}
                  <div className="mb-1 flex items-center justify-center relative">
                    {/* Loading indicator */}
                    {isRetrying && !hasError && (
                      <Loader2 
                        size={16} 
                        className="absolute animate-spin text-white/70" 
                      />
                    )}
                    
                    {/* Main Icon */}
                    <div className={`${isRetrying && !hasError ? 'opacity-50' : ''} scale-110`}>
                      {typeof item.icon === 'string' ? (
                        <span className="text-2xl">{item.icon}</span>
                      ) : (
                        item.icon
                      )}
                    </div>
                    
                    {/* Badge */}
                    {item.badge && (
                      <span 
                        className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 font-bold animate-pulse"
                        aria-label={`${item.badge} notifications`}
                      >
                        {typeof item.badge === 'number' && item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </div>
                  
                  {/* Label */}
                  {showLabels && (
                    <span className="text-xs font-medium leading-tight">
                      {item.label}
                    </span>
                  )}
                  
                  {/* Error retry button */}
                  {hasError && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRetryNavigation(item);
                      }}
                      className="absolute inset-0 flex items-center justify-center bg-red-500/90 text-white text-xs font-bold rounded-lg"
                      aria-label={`Retry navigation to ${item.label}`}
                    >
                      Retry
                    </button>
                  )}
                </button>

                {/* Accessibility descriptions */}
                <div id={`${item.id}-description`} className="sr-only">
                  {item.accessibility?.['aria-describedby']}
                </div>
              </div>
            );
          })}
        </div>

        {/* Loading overlay for page transitions */}
        {isTransitioning && (
          <div 
            className="absolute inset-0 bg-black/20 flex items-center justify-center"
            role="status"
            aria-label="Navigating to new page"
          >
            <Loader2 size={24} className="animate-spin text-white" />
          </div>
        )}
      </nav>

      {/* Video Post Creator Modal */}
      {showVideoCreator && (
        <VideoPostCreator
          onClose={handleVideoCreatorClose}
          onSuccess={handleVideoCreatorSuccess}
        />
      )}

    </>
  );
};

export default EnterpriseBottomNavbar;