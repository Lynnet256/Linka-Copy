/**
 * React Query Configuration
 * Centralized query client setup with error handling and caching
 */

import { QueryClient, QueryClientConfig } from 'react-query';

// Query client configuration
export const queryClientConfig: QueryClientConfig = {
  defaultOptions: {
    queries: {
      // Cache for 5 minutes by default
      staleTime: 5 * 60 * 1000,
      // Keep data in cache for 10 minutes
      cacheTime: 10 * 60 * 1000,
      // Retry failed requests 3 times with exponential backoff
      retry: (failureCount, error: any) => {
        // Don't retry on 4xx errors (client errors)
        if (error?.response?.status >= 400 && error?.response?.status < 500) {
          return false;
        }
        // Retry up to 3 times for other errors
        return failureCount < 3;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      // Refetch on window focus for critical data
      refetchOnWindowFocus: true,
      // Don't refetch on reconnect by default (can be overridden)
      refetchOnReconnect: true,
      // Enable structural sharing for better performance
      structuralSharing: true,
      // Keep previous data while fetching new data
      keepPreviousData: true,
    },
    mutations: {
      // Retry mutations once on failure
      retry: 1,
      // Don't retry on 4xx errors
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
    },
  },
};

// Create query client instance
export const queryClient = new QueryClient(queryClientConfig);

// Query keys factory for consistent cache keys
export const queryKeys = {
  // Auth
  auth: {
    me: ['auth', 'me'] as const,
    login: (credentials: any) => ['auth', 'login', credentials] as const,
    logout: () => ['auth', 'logout'] as const,
  },

  // User profile
  profile: {
    me: ['profile', 'me'] as const,
    user: (userId: string) => ['profile', 'user', userId] as const,
    update: (userId: string) => ['profile', 'update', userId] as const,
    avatar: (userId: string) => ['profile', 'avatar', userId] as const,
    preferences: (userId: string) => ['profile', 'preferences', userId] as const,
    statistics: (userId: string) => ['profile', 'statistics', userId] as const,
  },

  // Notifications
  notifications: {
    all: (userId: string) => ['notifications', 'all', userId] as const,
    unread: (userId: string) => ['notifications', 'unread', userId] as const,
    categories: (userId: string) => ['notifications', 'categories', userId] as const,
    preferences: (userId: string) => ['notifications', 'preferences', userId] as const,
  },

  // Listings
  listings: {
    all: (params?: any) => ['listings', 'all', params] as const,
    byId: (id: string) => ['listings', 'id', id] as const,
    byUser: (userId: string) => ['listings', 'user', userId] as const,
    search: (query: string, filters?: any) => ['listings', 'search', query, filters] as const,
    categories: () => ['listings', 'categories'] as const,
    featured: () => ['listings', 'featured'] as const,
  },

  // Messages
  messages: {
    all: (userId: string) => ['messages', 'all', userId] as const,
    conversation: (conversationId: string) => ['messages', 'conversation', conversationId] as const,
    unread: (userId: string) => ['messages', 'unread', userId] as const,
    conversations: (userId: string) => ['messages', 'conversations', userId] as const,
  },

  // Subscription
  subscription: {
    current: (userId: string) => ['subscription', 'current', userId] as const,
    plans: () => ['subscription', 'plans'] as const,
    usage: (userId: string) => ['subscription', 'usage', userId] as const,
    invoices: (userId: string) => ['subscription', 'invoices', userId] as const,
  },

  // Categories
  categories: {
    all: () => ['categories', 'all'] as const,
    tree: () => ['categories', 'tree'] as const,
    popular: () => ['categories', 'popular'] as const,
  },

  // Search
  search: {
    global: (query: string, filters?: any) => ['search', 'global', query, filters] as const,
    users: (query: string) => ['search', 'users', query] as const,
    suggestions: (query: string) => ['search', 'suggestions', query] as const,
  },

  // Analytics
  analytics: {
    profile: (userId: string, timeframe?: string) => ['analytics', 'profile', userId, timeframe] as const,
    listings: (userId: string, timeframe?: string) => ['analytics', 'listings', userId, timeframe] as const,
    dashboard: (userId: string) => ['analytics', 'dashboard', userId] as const,
  },

  // Device management
  devices: {
    all: (userId: string) => ['devices', 'all', userId] as const,
    current: (userId: string) => ['devices', 'current', userId] as const,
    settings: (userId: string) => ['devices', 'settings', userId] as const,
  },

  // Security
  security: {
    sessions: (userId: string) => ['security', 'sessions', userId] as const,
    events: (userId: string) => ['security', 'events', userId] as const,
    settings: (userId: string) => ['security', 'settings', userId] as const,
  },
} as const;

// Error handling utilities
export const handleQueryError = (error: any) => {
  console.error('Query Error:', error);

  // Handle different types of errors
  if (error?.response?.status === 401) {
    // Unauthorized - redirect to login or refresh token
    console.warn('Unauthorized access - consider redirecting to login');
  } else if (error?.response?.status === 403) {
    // Forbidden - user doesn't have permission
    console.warn('Access forbidden - insufficient permissions');
  } else if (error?.response?.status === 404) {
    // Not found
    console.warn('Resource not found');
  } else if (error?.response?.status >= 500) {
    // Server error
    console.error('Server error occurred');
  } else if (error?.code === 'NETWORK_ERROR') {
    // Network error
    console.warn('Network error - check connection');
  }
};

// Cache management utilities
export const clearAllCache = () => {
  queryClient.clear();
};

export const invalidateAuthCache = () => {
  queryClient.invalidateQueries(['auth']);
  queryClient.invalidateQueries(['profile']);
};

export const invalidateUserCache = (userId: string) => {
  queryClient.invalidateQueries(['profile', 'user', userId]);
  queryClient.invalidateQueries(['notifications', 'all', userId]);
  queryClient.invalidateQueries(['subscription', 'current', userId]);
};

// Prefetch utilities for better UX
export const prefetchData = async (queryKey: any[], queryFn: any) => {
  try {
    await queryClient.prefetchQuery({
      queryKey,
      queryFn,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  } catch (error) {
    console.error('Prefetch failed:', error);
  }
};

// Query configuration presets for different data types
export const queryPresets = {
  // Critical data that should always be fresh
  critical: {
    staleTime: 0,
    cacheTime: 5 * 60 * 1000, // 5 minutes
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  },

  // User profile data
  profile: {
    staleTime: 2 * 60 * 1000, // 2 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: true,
  },

  // Static data like categories
  static: {
    staleTime: 30 * 60 * 1000, // 30 minutes
    cacheTime: 60 * 60 * 1000, // 1 hour
    refetchOnWindowFocus: false,
  },

  // Search results
  search: {
    staleTime: 0,
    cacheTime: 5 * 60 * 1000, // 5 minutes
    keepPreviousData: true,
  },

  // Analytics data
  analytics: {
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 15 * 60 * 1000, // 15 minutes
    refetchOnWindowFocus: false,
  },
};

export default queryClient;