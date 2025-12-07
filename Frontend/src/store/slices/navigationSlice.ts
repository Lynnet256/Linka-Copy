/**
 * Navigation Slice for Enterprise State Management
 * Handles navigation state, history, breadcrumbs, and mobile menu
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface NavigationState {
  currentPath: string;
  previousPath: string | null;
  history: NavigationHistoryItem[];
  breadcrumbs: Breadcrumb[];
  mobileMenuOpen: boolean;
  sidebarCollapsed: boolean;
  activeDropdown: string | null;
  navigationStack: string[];
  isNavigating: boolean;
  routes: RouteConfig[];
  searchQuery: string;
  filters: NavigationFilters;
}

interface NavigationHistoryItem {
  path: string;
  title: string;
  timestamp: number;
  state?: Record<string, any>;
}

interface Breadcrumb {
  label: string;
  path: string;
  icon?: string;
  isActive?: boolean;
}

interface RouteConfig {
  path: string;
  title: string;
  description?: string;
  icon?: string;
  requiresAuth?: boolean;
  roles?: string[];
  category: 'main' | 'user' | 'business' | 'utility';
  order: number;
  hidden?: boolean;
  children?: RouteConfig[];
}

interface NavigationFilters {
  category?: 'main' | 'user' | 'business' | 'utility';
  requiresAuth?: boolean;
  search?: string;
  sortBy: 'alphabetical' | 'recent' | 'frequency';
}

const initialState: NavigationState = {
  currentPath: '/',
  previousPath: null,
  history: [],
  breadcrumbs: [],
  mobileMenuOpen: false,
  sidebarCollapsed: false,
  activeDropdown: null,
  navigationStack: [],
  isNavigating: false,
  routes: [
    {
      path: '/app/home',
      title: 'Home',
      icon: 'Home',
      category: 'main',
      order: 1,
    },
    {
      path: '/app/search',
      title: 'Search',
      icon: 'Search',
      category: 'main',
      order: 2,
    },
    {
      path: '/app/categories',
      title: 'Categories',
      icon: 'Grid3X3',
      category: 'main',
      order: 3,
    },
    {
      path: '/app/profile',
      title: 'Profile',
      icon: 'User',
      category: 'user',
      order: 1,
      requiresAuth: true,
    },
    {
      path: '/app/messages',
      title: 'Messages',
      icon: 'MessageCircle',
      category: 'user',
      order: 2,
      requiresAuth: true,
    },
    {
      path: '/app/notifications',
      title: 'Notifications',
      icon: 'Bell',
      category: 'user',
      order: 3,
      requiresAuth: true,
    },
    {
      path: '/app/wishlist',
      title: 'Wishlist',
      icon: 'Heart',
      category: 'user',
      order: 4,
      requiresAuth: true,
    },
    {
      path: '/app/analytics',
      title: 'Analytics',
      icon: 'TrendingUp',
      category: 'business',
      order: 1,
      requiresAuth: true,
      children: [
        {
          path: '/app/analytics/views',
          title: 'Profile Views',
          icon: 'Eye',
          category: 'business',
          order: 1,
          requiresAuth: true,
        },
        {
          path: '/app/analytics/engagement',
          title: 'Engagement',
          icon: 'HeartHandshake',
          category: 'business',
          order: 2,
          requiresAuth: true,
        },
      ],
    },
    {
      path: '/app/subscription',
      title: 'Subscription',
      icon: 'Crown',
      category: 'business',
      order: 2,
      requiresAuth: true,
    },
    {
      path: '/app/settings',
      title: 'Settings',
      icon: 'Settings',
      category: 'utility',
      order: 1,
    },
    {
      path: '/app/help',
      title: 'Help & Support',
      icon: 'HelpCircle',
      category: 'utility',
      order: 2,
    },
  ],
  searchQuery: '',
  filters: {
    sortBy: 'alphabetical',
  },
};

const navigationSlice = createSlice({
  name: 'navigation',
  initialState,
  reducers: {
    // Navigation state
    setCurrentPath: (state, action: PayloadAction<string>) => {
      state.previousPath = state.currentPath;
      state.currentPath = action.payload;
      
      // Add to history
      const historyItem: NavigationHistoryItem = {
        path: action.payload,
        title: getRouteTitle(action.payload, state.routes),
        timestamp: Date.now(),
      };
      
      state.history.unshift(historyItem);
      
      // Keep only latest 50 items
      if (state.history.length > 50) {
        state.history = state.history.slice(0, 50);
      }
      
      // Update navigation stack
      if (!state.navigationStack.includes(action.payload)) {
        state.navigationStack.push(action.payload);
      }
    },
    
    navigateBack: (state) => {
      if (state.navigationStack.length > 1) {
        const current = state.navigationStack.pop();
        const previous = state.navigationStack[state.navigationStack.length - 1];
        state.currentPath = previous;
        state.previousPath = current || null;
      }
    },
    
    clearHistory: (state) => {
      state.history = [];
      state.navigationStack = [];
    },
    
    setIsNavigating: (state, action: PayloadAction<boolean>) => {
      state.isNavigating = action.payload;
    },

    // Breadcrumbs
    setBreadcrumbs: (state, action: PayloadAction<Breadcrumb[]>) => {
      state.breadcrumbs = action.payload;
    },
    
    addBreadcrumb: (state, action: PayloadAction<Breadcrumb>) => {
      state.breadcrumbs.push(action.payload);
    },
    
    clearBreadcrumbs: (state) => {
      state.breadcrumbs = [];
    },

    // Mobile menu
    setMobileMenuOpen: (state, action: PayloadAction<boolean>) => {
      state.mobileMenuOpen = action.payload;
    },
    
    toggleMobileMenu: (state) => {
      state.mobileMenuOpen = !state.mobileMenuOpen;
    },

    // Sidebar
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebarCollapsed = action.payload;
    },
    
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },

    // Dropdowns
    setActiveDropdown: (state, action: PayloadAction<string | null>) => {
      state.activeDropdown = action.payload;
    },
    
    toggleDropdown: (state, action: PayloadAction<string>) => {
      state.activeDropdown = state.activeDropdown === action.payload ? null : action.payload;
    },

    // Search and filters
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    
    setFilters: (state, action: PayloadAction<Partial<NavigationFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    
    clearFilters: (state) => {
      state.filters = { sortBy: 'alphabetical' };
      state.searchQuery = '';
    },

    // Route management
    addRoute: (state, action: PayloadAction<RouteConfig>) => {
      state.routes.push(action.payload);
    },
    
    removeRoute: (state, action: PayloadAction<string>) => {
      state.routes = state.routes.filter(route => route.path !== action.payload);
    },
    
    updateRoute: (state, action: PayloadAction<{ path: string; updates: Partial<RouteConfig> }>) => {
      const route = state.routes.find(r => r.path === action.payload.path);
      if (route) {
        Object.assign(route, action.payload.updates);
      }
    },

    // Utility actions
    resetNavigation: (state) => {
      return {
        ...initialState,
        routes: state.routes, // Preserve custom routes
      };
    },
  },
});

function getRouteTitle(path: string, routes: RouteConfig[]): string {
  for (const route of routes) {
    if (route.path === path) {
      return route.title;
    }
    if (route.children) {
      const childTitle = getRouteTitle(path, route.children);
      if (childTitle !== path) {
        return childTitle;
      }
    }
  }
  return 'Unknown';
}

export const {
  setCurrentPath,
  navigateBack,
  clearHistory,
  setIsNavigating,
  setBreadcrumbs,
  addBreadcrumb,
  clearBreadcrumbs,
  setMobileMenuOpen,
  toggleMobileMenu,
  setSidebarCollapsed,
  toggleSidebar,
  setActiveDropdown,
  toggleDropdown,
  setSearchQuery,
  setFilters,
  clearFilters,
  addRoute,
  removeRoute,
  updateRoute,
  resetNavigation,
} = navigationSlice.actions;

export default navigationSlice.reducer;

// Selectors
export const selectCurrentPath = (state: { navigation: NavigationState }) => state.navigation.currentPath;
export const selectPreviousPath = (state: { navigation: NavigationState }) => state.navigation.previousPath;
export const selectNavigationHistory = (state: { navigation: NavigationState }) => state.navigation.history;
export const selectBreadcrumbs = (state: { navigation: NavigationState }) => state.navigation.breadcrumbs;
export const selectMobileMenuOpen = (state: { navigation: NavigationState }) => state.navigation.mobileMenuOpen;
export const selectSidebarCollapsed = (state: { navigation: NavigationState }) => state.navigation.sidebarCollapsed;
export const selectActiveDropdown = (state: { navigation: NavigationState }) => state.navigation.activeDropdown;
export const selectNavigationStack = (state: { navigation: NavigationState }) => state.navigation.navigationStack;
export const selectIsNavigating = (state: { navigation: NavigationState }) => state.navigation.isNavigating;
export const selectRoutes = (state: { navigation: NavigationState }) => state.navigation.routes;
export const selectSearchQuery = (state: { navigation: NavigationState }) => state.navigation.searchQuery;
export const selectNavigationFilters = (state: { navigation: NavigationState }) => state.navigation.filters;
export const selectFilteredRoutes = (state: { navigation: NavigationState }) => {
  const { routes, searchQuery, filters } = state.navigation;
  
  let filteredRoutes = routes.filter(route => {
    // Search filter
    if (searchQuery && !route.title.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    // Category filter
    if (filters.category && route.category !== filters.category) {
      return false;
    }
    
    // Auth filter
    if (filters.requiresAuth !== undefined && route.requiresAuth !== filters.requiresAuth) {
      return false;
    }
    
    return !route.hidden;
  });
  
  // Sort routes
  switch (filters.sortBy) {
    case 'alphabetical':
      filteredRoutes.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case 'recent':
      // This would require tracking recent access times
      filteredRoutes.sort((a, b) => a.order - b.order);
      break;
    case 'frequency':
      // This would require tracking access frequency
      filteredRoutes.sort((a, b) => a.order - b.order);
      break;
  }
  
  return filteredRoutes;
};