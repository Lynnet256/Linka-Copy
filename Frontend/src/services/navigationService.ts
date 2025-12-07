import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// Navigation types
export interface NavigationConfig {
  requiresAuth?: boolean;
  redirectTo?: string;
  onBeforeNavigate?: () => Promise<boolean> | boolean;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export interface NavigationWithErrorHandlingConfig extends NavigationConfig {
  onBeforeNavigate?: () => Promise<boolean> | boolean;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export interface NavigationResult {
  success: boolean;
  message?: string;
  error?: Error;
  data?: any;
}

// Navigation service class
export class NavigationService {
  private navigate: ReturnType<typeof useNavigate>;
  private location: ReturnType<typeof useLocation>;
  private auth: ReturnType<typeof useAuth>;

  constructor(navigate: ReturnType<typeof useNavigate>, location: ReturnType<typeof useLocation>, auth: ReturnType<typeof useAuth>) {
    this.navigate = navigate;
    this.location = location;
    this.auth = auth;
  }

  // Navigate to start selling page
  async navigateToStartSelling(config?: NavigationConfig): Promise<NavigationResult> {
    try {
      // Check authentication
      if (!this.auth.isAuthenticated) {
        if (config?.onBeforeNavigate) {
          const shouldProceed = await config.onBeforeNavigate();
          if (!shouldProceed) return { success: false, message: 'Navigation cancelled' };
        }
        
        // Store the intended destination
        sessionStorage.setItem('postAuthRedirect', '/app/post-ad');
        this.navigate('/app/login', { 
          state: { 
            from: this.location.pathname,
            message: 'Please log in to start selling your items' 
          } 
        });
        return { success: false, message: 'Authentication required' };
      }

      // Additional auth checks if needed
      if (config?.onBeforeNavigate) {
        const shouldProceed = await config.onBeforeNavigate();
        if (!shouldProceed) return { success: false, message: 'Navigation cancelled' };
      }

      this.navigate('/app/post-ad');
      config?.onSuccess?.();
      return { success: true, message: 'Navigated to post ad page' };
      
    } catch (error) {
      const navError = error as Error;
      config?.onError?.(navError);
      return { success: false, error: navError };
    }
  }

  // Navigate to browse categories
  async navigateToCategories(config?: NavigationConfig): Promise<NavigationResult> {
    try {
      if (config?.onBeforeNavigate) {
        const shouldProceed = await config.onBeforeNavigate();
        if (!shouldProceed) return { success: false, message: 'Navigation cancelled' };
      }

      this.navigate('/app/categories');
      config?.onSuccess?.();
      return { success: true, message: 'Navigated to categories page' };
      
    } catch (error) {
      const navError = error as Error;
      config?.onError?.(navError);
      return { success: false, error: navError };
    }
  }

  // Navigate to profile
  async navigateToProfile(config?: NavigationConfig): Promise<NavigationResult> {
    try {
      // Check authentication
      if (!this.auth.isAuthenticated) {
        if (config?.onBeforeNavigate) {
          const shouldProceed = await config.onBeforeNavigate();
          if (!shouldProceed) return { success: false, message: 'Navigation cancelled' };
        }
        
        sessionStorage.setItem('postAuthRedirect', '/app/profile');
        this.navigate('/app/login', { 
          state: { 
            from: this.location.pathname,
            message: 'Please log in to view your profile' 
          } 
        });
        return { success: false, message: 'Authentication required' };
      }

      this.navigate('/app/profile');
      config?.onSuccess?.();
      return { success: true, message: 'Navigated to profile page' };
      
    } catch (error) {
      const navError = error as Error;
      config?.onError?.(navError);
      return { success: false, error: navError };
    }
  }

  // Navigate to search
  async navigateToSearch(query?: string, config?: NavigationConfig): Promise<NavigationResult> {
    try {
      if (config?.onBeforeNavigate) {
        const shouldProceed = await config.onBeforeNavigate();
        if (!shouldProceed) return { success: false, message: 'Navigation cancelled' };
      }

      const searchPath = query ? `/app/search?q=${encodeURIComponent(query)}` : '/app/search';
      this.navigate(searchPath);
      config?.onSuccess?.();
      return { success: true, message: 'Navigated to search page' };
      
    } catch (error) {
      const navError = error as Error;
      config?.onError?.(navError);
      return { success: false, error: navError };
    }
  }

  // Navigate to specific category
  async navigateToCategory(categorySlug: string, config?: NavigationConfig): Promise<NavigationResult> {
    try {
      if (config?.onBeforeNavigate) {
        const shouldProceed = await config.onBeforeNavigate();
        if (!shouldProceed) return { success: false, message: 'Navigation cancelled' };
      }

      this.navigate(`/app/category/${categorySlug}`);
      config?.onSuccess?.();
      return { success: true, message: 'Navigated to category page' };
      
    } catch (error) {
      const navError = error as Error;
      config?.onError?.(navError);
      return { success: false, error: navError };
    }
  }

  // Handle post-authentication redirect
  handlePostAuthRedirect(): string | null {
    const redirect = sessionStorage.getItem('postAuthRedirect');
    sessionStorage.removeItem('postAuthRedirect');
    return redirect;
  }

  // Get current navigation state
  getCurrentLocation(): string {
    return this.location.pathname;
  }

  // Check if current route requires authentication
  requiresAuth(): boolean {
    const protectedRoutes = ['/app/profile', '/app/post-ad', '/app/settings'];
    return protectedRoutes.includes(this.location.pathname);
  }

  // Enhanced navigation with comprehensive error handling
  async navigateWithErrorHandling(path: string, config?: NavigationWithErrorHandlingConfig): Promise<NavigationResult> {
    try {
      // Execute before navigation callback
      if (config?.onBeforeNavigate) {
        const shouldProceed = await config.onBeforeNavigate();
        if (!shouldProceed) {
          return { 
            success: false, 
            message: 'Navigation cancelled by onBeforeNavigate callback' 
          };
        }
      }

      // Perform navigation
      this.navigate(path);
      
      // Execute success callback
      config?.onSuccess?.();
      
      return { 
        success: true, 
        message: `Successfully navigated to ${path}`,
        data: { path }
      };
      
    } catch (error) {
      const navError = error as Error;
      
      // Execute error callback
      config?.onError?.(navError);
      
      return { 
        success: false, 
        message: `Navigation failed: ${navError.message}`,
        error: navError
      };
    }
  }
}

// Hook for using navigation service
export const useNavigationService = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();

  return new NavigationService(navigate, location, auth);
};

// Utility functions for navigation
export const NavigationUtils = {
  // Check if user can access a route
  canAccessRoute: (route: string, isAuthenticated: boolean): boolean => {
    const publicRoutes = ['/app/home', '/app/categories', '/app/search', '/app/about', '/app/business', '/app/login', '/app/register'];
    const authRoutes = ['/app/profile', '/app/post-ad', '/app/settings'];
    
    if (publicRoutes.includes(route)) return true;
    if (authRoutes.includes(route)) return isAuthenticated;
    return false;
  },

  // Get navigation breadcrumbs
  getBreadcrumbs: (pathname: string): Array<{ label: string; path: string }> => {
    const pathSegments = pathname.split('/').filter(segment => segment !== '');
    const breadcrumbs = [{ label: 'Home', path: '/app/home' }];

    const routeLabels: Record<string, string> = {
      'categories': 'Categories',
      'category': 'Category',
      'search': 'Search',
      'profile': 'Profile',
      'settings': 'Settings',
      'post-ad': 'Post Ad',
      'about': 'About',
      'chatbot': 'AI Chat',
      'help': 'Help'
    };

    let currentPath = '';
    pathSegments.forEach(segment => {
      currentPath += `/${segment}`;
      if (routeLabels[segment]) {
        breadcrumbs.push({
          label: routeLabels[segment],
          path: currentPath
        });
      }
    });

    return breadcrumbs;
  },

  // Format navigation messages
  formatMessage: (key: string, defaultMessage: string): string => {
    const messages: Record<string, string> = {
      'auth_required': 'Please log in to access this page',
      'navigation_success': 'Navigation completed successfully',
      'navigation_error': 'An error occurred during navigation',
      'loading_categories': 'Loading categories...',
      'categories_error': 'Failed to load categories. Please try again.',
      'login_required': 'Login required to continue',
      'welcome_message': 'Welcome back! Please sign in to continue.'
    };

    return messages[key] || defaultMessage;
  }
};