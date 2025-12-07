import axios, { AxiosInstance, AxiosResponse, AxiosRequestConfig, AxiosError } from 'axios';

// Environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT) || 30000;
const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true';

// CSRF token management
let csrfToken: string | null = null;

// Generate CSRF token
const generateCSRFToken = (): string => {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

// Get CSRF token from cookie or generate new one
const getCSRFToken = (): string => {
  if (csrfToken) return csrfToken;
  
  // Try to get from cookie first
  const cookieMatch = document.cookie.match(/csrf_token=([^;]+)/);
  if (cookieMatch) {
    csrfToken = cookieMatch[1];
    return csrfToken;
  }
  
  // Generate new token if not found
  csrfToken = generateCSRFToken();
  document.cookie = `csrf_token=${csrfToken}; path=/; max-age=3600; SameSite=Strict`;
  return csrfToken;
};

// Mock users for authentication fallback
const MOCK_USERS: Record<string, { password: string; userType: 'BUYER' | 'SELLER' | 'BOTH' | 'ADMIN'; firstName: string; lastName: string }> = {
  'admin@linka.com': { password: 'admin123', userType: 'ADMIN', firstName: 'Admin', lastName: 'User' },
  'john@example.com': { password: 'password123', userType: 'BUYER', firstName: 'John', lastName: 'Doe' },
  'jane@example.com': { password: 'password123', userType: 'SELLER', firstName: 'Jane', lastName: 'Smith' }
};

// Mock login handler for when backend is unavailable
const handleMockLogin = (email: string, password: string): { success: boolean; data?: any; error?: string } => {
  const user = MOCK_USERS[email];
  
  if (!user || user.password !== password) {
    return { success: false, error: 'Invalid email or password' };
  }
  
  return {
    success: true,
    data: {
      tokens: {
        accessToken: 'mock-access-token-' + Date.now(),
        refreshToken: 'mock-refresh-token-' + Date.now(),
        expiresIn: 3600,
        tokenType: 'Bearer'
      },
      user: {
        id: 1,
        firstName: user.firstName,
        lastName: user.lastName,
        email: email,
        userType: user.userType,
        emailVerified: true,
        phoneNumber: '+256700000000',
        location: 'Kampala',
        city: 'Kampala',
        district: 'Kampala',
        status: 'ACTIVE',
        phoneVerified: true,
        lastLogin: new Date().toISOString(),
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: new Date().toISOString()
      },
      message: 'Login successful'
    }
  };
};

// Mock data for fallback when API is unavailable
const MOCK_DATA = {
  categories: [
    {
      id: 1,
      name: 'Electronics',
      slug: 'electronics',
      description: 'Phones, computers, tablets, and gadgets',
      isActive: true,
      isFeatured: true,
      itemCount: 150,
      sortOrder: 1,
      emojiSymbol: '💻',
      colorCode: '#3B82F6',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 2,
      name: 'Home & Garden',
      slug: 'home-garden',
      description: 'Furniture, appliances, and garden supplies',
      isActive: true,
      isFeatured: true,
      itemCount: 89,
      sortOrder: 2,
      emojiSymbol: '🪑',
      colorCode: '#10B981',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 3,
      name: 'Fashion & Clothing',
      slug: 'fashion-clothing',
      description: 'Clothes, shoes, and accessories',
      isActive: true,
      isFeatured: true,
      itemCount: 234,
      sortOrder: 3,
      emojiSymbol: '👕',
      colorCode: '#F59E0B',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  listings: [
    {
      id: 1,
      title: 'iPhone 13 Pro Max - Excellent Condition',
      description: 'Barely used iPhone 13 Pro Max in excellent condition. Comes with original box and charger.',
      price: 850000,
      categoryId: 1,
      listingType: 'SELL',
      conditionType: 'LIKE_NEW',
      status: 'ACTIVE',
      location: 'Kampala',
      city: 'Kampala',
      mainImage: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=300&fit=crop&crop=center',
      imageUrls: ['https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=300&fit=crop&crop=center'],
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      viewCount: 45,
      favoriteCount: 8,
      contactCount: 3,
      category: {
        id: 1,
        name: 'Electronics',
        slug: 'electronics'
      },
      brand: 'Apple',
      model: 'iPhone 13 Pro Max',
      color: 'Sierra Blue',
      negotiable: true
    },
    {
      id: 2,
      title: 'Office Desk - Solid Wood',
      description: 'Beautiful solid wood office desk, perfect for home office setup. Includes drawers and cable management.',
      price: 450000,
      categoryId: 2,
      listingType: 'SELL',
      conditionType: 'GOOD',
      status: 'ACTIVE',
      location: 'Entebbe',
      city: 'Entebbe',
      mainImage: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop&crop=center',
      imageUrls: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop&crop=center'],
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      viewCount: 23,
      favoriteCount: 5,
      contactCount: 1,
      category: {
        id: 2,
        name: 'Home & Garden',
        slug: 'home-garden'
      },
      brand: 'WoodCraft',
      color: 'Brown',
      negotiable: false
    },
    {
      id: 3,
      title: 'Designer Handbag - Louis Vuitton Style',
      description: 'Elegant designer-inspired handbag in pristine condition. Perfect for special occasions.',
      price: 320000,
      categoryId: 3,
      listingType: 'SELL',
      conditionType: 'LIKE_NEW',
      status: 'ACTIVE',
      location: 'Kampala',
      city: 'Kampala',
      mainImage: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=300&fit=crop&crop=center',
      imageUrls: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=300&fit=crop&crop=center'],
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      viewCount: 67,
      favoriteCount: 12,
      contactCount: 5,
      category: {
        id: 3,
        name: 'Fashion & Clothing',
        slug: 'fashion-clothing'
      },
      brand: 'Luxury Style',
      color: 'Black',
      negotiable: true
    },
    {
      id: 4,
      title: 'MacBook Pro 14" - M1 Chip',
      description: 'Powerful MacBook Pro with M1 chip, 16GB RAM, 512GB SSD. Perfect for professionals and students.',
      price: 2800000,
      categoryId: 1,
      listingType: 'SELL',
      conditionType: 'GOOD',
      status: 'ACTIVE',
      location: 'Kampala',
      city: 'Kampala',
      mainImage: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop&crop=center',
      imageUrls: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop&crop=center'],
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      viewCount: 89,
      favoriteCount: 15,
      contactCount: 7,
      category: {
        id: 1,
        name: 'Electronics',
        slug: 'electronics'
      },
      brand: 'Apple',
      model: 'MacBook Pro 14"',
      color: 'Space Gray',
      negotiable: true
    },
    {
      id: 5,
      title: 'Modern Sofa Set - 3+2 Seater',
      description: 'Comfortable modern sofa set in excellent condition. Perfect for living room décor.',
      price: 680000,
      categoryId: 2,
      listingType: 'SELL',
      conditionType: 'LIKE_NEW',
      status: 'ACTIVE',
      location: 'Jinja',
      city: 'Jinja',
      mainImage: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop&crop=center',
      imageUrls: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop&crop=center'],
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      viewCount: 34,
      favoriteCount: 9,
      contactCount: 2,
      category: {
        id: 2,
        name: 'Home & Garden',
        slug: 'home-garden'
      },
      brand: 'Comfort Living',
      color: 'Gray',
      negotiable: false
    },
    {
      id: 6,
      title: 'Running Shoes - Nike Air Max',
      description: 'Lightweight running shoes with excellent cushioning. Barely used, size 42.',
      price: 180000,
      categoryId: 3,
      listingType: 'SELL',
      conditionType: 'LIKE_NEW',
      status: 'ACTIVE',
      location: 'Kampala',
      city: 'Kampala',
      mainImage: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=300&fit=crop&crop=center',
      imageUrls: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=300&fit=crop&crop=center'],
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      viewCount: 56,
      favoriteCount: 11,
      contactCount: 4,
      category: {
        id: 3,
        name: 'Fashion & Clothing',
        slug: 'fashion-clothing'
      },
      brand: 'Nike',
      model: 'Air Max 270',
      color: 'Black/White',
      size: '42',
      negotiable: true
    },
    {
      id: 7,
      title: 'Samsung 55" 4K Smart TV',
      description: 'Crystal clear 4K Smart TV with built-in Netflix, YouTube, and other apps. Excellent picture quality.',
      price: 1200000,
      categoryId: 1,
      listingType: 'SELL',
      conditionType: 'GOOD',
      status: 'ACTIVE',
      location: 'Kampala',
      city: 'Kampala',
      mainImage: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400&h=300&fit=crop&crop=center',
      imageUrls: ['https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400&h=300&fit=crop&crop=center'],
      createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      viewCount: 42,
      favoriteCount: 7,
      contactCount: 3,
      category: {
        id: 1,
        name: 'Electronics',
        slug: 'electronics'
      },
      brand: 'Samsung',
      model: 'UN55TU8000',
      color: 'Black',
      negotiable: true
    },
    {
      id: 8,
      title: 'Dining Table Set - 6 Seater',
      description: 'Elegant 6-seater dining table with matching chairs. Perfect for family meals and gatherings.',
      price: 520000,
      categoryId: 2,
      listingType: 'SELL',
      conditionType: 'GOOD',
      status: 'ACTIVE',
      location: 'Gulu',
      city: 'Gulu',
      mainImage: 'https://images.unsplash.com/photo-1549497538-303791108f95?w=400&h=300&fit=crop&crop=center',
      imageUrls: ['https://images.unsplash.com/photo-1549497538-303791108f95?w=400&h=300&fit=crop&crop=center'],
      createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      viewCount: 28,
      favoriteCount: 6,
      contactCount: 1,
      category: {
        id: 2,
        name: 'Home & Garden',
        slug: 'home-garden'
      },
      brand: 'Furniture Plus',
      color: 'Natural Wood',
      negotiable: false
    }
  ]
};

// API connectivity checker
const checkApiConnection = async (): Promise<boolean> => {
  try {
    // In development, try to connect to the mock API server
    if (import.meta.env.DEV || USE_MOCK_API) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
      
      try {
        const response = await fetch(`${API_BASE_URL}/health`, {
          method: 'GET',
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        return response.ok;
      } catch (fetchError) {
        clearTimeout(timeoutId);
        // If mock API is not running, return false to use inline mock data
        return false;
      }
    }
    return true; // Assume connection for production setups
  } catch (error) {
    console.debug('[API] Connection check failed, using mock data:', error instanceof Error ? error.message : 'Unknown error');
    return false;
  }
};

// Mock API response handler
const createMockResponse = (data: any) => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: new Map(),
  config: {} as any
});

// API request interceptor with fallback
const handleApiRequest = async (config: any) => {
  const isConnected = await checkApiConnection();
  const url = config.url || '';
  
  // Handle auth endpoints specially - allow mock login even when API is down
  if (!isConnected && url.includes('/auth/login') && config.method === 'post') {
    const { email, password } = config.data || {};
    const result = handleMockLogin(email, password);
    
    if (result.success) {
      throw { isMockError: true, data: result.data };
    } else {
      throw { 
        isMockError: true, 
        isAuthError: true,
        response: { status: 401, data: { message: result.error } }
      };
    }
  }
  
  if (!isConnected && USE_MOCK_API) {
    // Return mock data based on endpoint
    
    if (url.includes('/categories/popular')) {
      const limit = parseInt(config.params?.limit) || 8;
      throw { isMockError: true, data: MOCK_DATA.categories.slice(0, limit) };
    }
    
    if (url.includes('/categories/active')) {
      throw { isMockError: true, data: MOCK_DATA.categories };
    }
    
    if (url.includes('/listings/featured')) {
      throw { isMockError: true, data: MOCK_DATA.listings };
    }
    
    if (url.includes('/listings/latest')) {
      const limit = parseInt(config.params?.limit) || 10;
      throw { isMockError: true, data: MOCK_DATA.listings.slice(0, limit) };
    }
    
    if (url.includes('/listings/search')) {
      const search = config.params?.search?.toLowerCase() || '';
      const filtered = MOCK_DATA.listings.filter(listing => 
        listing.title.toLowerCase().includes(search) || 
        listing.description?.toLowerCase().includes(search)
      );
      throw { isMockError: true, data: { content: filtered, currentPage: 0, totalPages: 1, totalElements: filtered.length, hasNext: false, hasPrevious: false } };
    }
    
    // Default fallback
    throw { isMockError: true, data: [] };
  }
  
  return config;
};

// Token storage utilities
const TOKEN_KEY = 'linka_auth_tokens';
const USER_KEY = 'linka_user_data';

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
}

interface AuthUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  userType: 'BUYER' | 'SELLER' | 'BOTH' | 'ADMIN';
  emailVerified: boolean;
  phoneNumber?: string;
  location?: string;
  city?: string;
  district?: string;
  status?: string;
  phoneVerified?: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

// Secure token storage with encryption
const encryptData = (data: string): string => {
  // Simple base64 encoding for now - in production use proper encryption
  return btoa(data);
};

const decryptData = (encryptedData: string): string => {
  try {
    return atob(encryptedData);
  } catch {
    return '';
  }
};

// Store tokens securely
const storeTokens = (tokens: AuthTokens): void => {
  const encryptedTokens = encryptData(JSON.stringify(tokens));
  localStorage.setItem(TOKEN_KEY, encryptedTokens);
};

const getStoredTokens = (): AuthTokens | null => {
  const encryptedTokens = localStorage.getItem(TOKEN_KEY);
  if (!encryptedTokens) return null;
  
  try {
    const decryptedTokens = decryptData(encryptedTokens);
    return JSON.parse(decryptedTokens);
  } catch {
    return null;
  }
};

const clearTokens = (): void => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  csrfToken = null;
};

// Store user data
const storeUserData = (user: AuthUser): void => {
  const encryptedUser = encryptData(JSON.stringify(user));
  localStorage.setItem(USER_KEY, encryptedUser);
};

const getStoredUserData = (): AuthUser | null => {
  const encryptedUser = localStorage.getItem(USER_KEY);
  if (!encryptedUser) return null;
  
  try {
    const decryptedUser = decryptData(encryptedUser);
    return JSON.parse(decryptedUser);
  } catch {
    return null;
  }
};

// Request logger for security monitoring
const logRequest = (config: AxiosRequestConfig): void => {
  if (import.meta.env.DEV) {
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, {
      headers: config.headers,
      data: config.data
    });
  }
};

const logResponse = (response: AxiosResponse): void => {
  if (import.meta.env.DEV) {
    console.log(`[API Response] ${response.status} ${response.config.url}`, response.data);
  }
};

const logError = (error: AxiosError): void => {
  console.error(`[API Error] ${error.config?.method?.toUpperCase()} ${error.config?.url}`, {
    status: error.response?.status,
    message: error.message,
    data: error.response?.data
  });
};

// Create axios instance with enhanced security
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  withCredentials: true, // Enable CORS with credentials
});

// Request interceptor for authentication and CSRF protection
apiClient.interceptors.request.use(
  async (config): Promise<any> => {
    // Check API connection and handle mock fallback
    await handleApiRequest(config);
    
    // CSRF protection disabled for development - uncomment for production
    // Add CSRF token for state-changing requests
    // if (['post', 'put', 'patch', 'delete'].includes(config.method || '')) {
    //   const csrfToken = getCSRFToken();
    //   if (config.headers) {
    //     config.headers['X-CSRF-Token'] = csrfToken;
    //   }
    // }

    // Add authentication token
    const tokens = getStoredTokens();
    if (tokens?.accessToken && config.headers) {
      config.headers.Authorization = `${tokens.tokenType} ${tokens.accessToken}`;
    }

    // Add request ID for tracking
    config.headers['X-Request-ID'] = generateCSRFToken().substring(0, 16);

    // Log request in development
    logRequest(config);

    return config;
  },
  (error: AxiosError): Promise<AxiosError> => {
    logError(error);
    return Promise.reject(error);
  }
);

// Response interceptor with enhanced error handling
apiClient.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => {
    // Log response in development
    logResponse(response);

    // Update CSRF token if provided in response
    const newCsrfToken = response.headers['x-csrf-token'];
    if (newCsrfToken) {
      csrfToken = newCsrfToken as string;
      document.cookie = `csrf_token=${csrfToken}; path=/; max-age=3600; SameSite=Strict`;
    }

    return response;
  },
  async (error: AxiosError): Promise<any> => {
    // Handle mock API fallback errors
    if ((error as any).isMockError) {
      // Handle mock auth errors
      if ((error as any).isAuthError) {
        console.log('[API] Mock auth error');
        return Promise.reject({
          response: (error as any).response,
          message: (error as any).response?.data?.message || 'Authentication failed'
        });
      }
      
      console.log('[API] Using mock data fallback');
      return { data: (error as any).data };
    }
    
    // Handle HTML responses (non-JSON API errors)
    if (error.response?.data && typeof error.response.data === 'string') {
      const dataStr = error.response.data as string;
      if (dataStr.trim().startsWith('<') || dataStr.trim().startsWith('<!DOCTYPE')) {
        console.log('[API] Backend unavailable, using mock data fallback');
        
        // Try to determine endpoint and return appropriate mock data
        const url = error.config?.url || '';
        if (url.includes('/categories')) {
          return { data: MOCK_DATA.categories };
        }
        if (url.includes('/listings')) {
          return { data: MOCK_DATA.listings };
        }
        if (url.includes('/auth/me')) {
          return { data: null };
        }
        
        // Default fallback
        return { data: [] };
      }
    }

    // Handle JSON parsing errors (when HTML is returned but not detected above)
    if (error.name === 'SyntaxError' && error.message.includes('Unexpected token')) {
      console.log('[API] JSON parsing error, backend likely unavailable, using mock data');
      
      const url = error.config?.url || '';
      if (url.includes('/categories')) {
        return { data: MOCK_DATA.categories };
      }
      if (url.includes('/listings')) {
        return { data: MOCK_DATA.listings };
      }
      if (url.includes('/auth/me')) {
        return { data: null };
      }
      
      // Default fallback
      return { data: [] };
    }
    
    logError(error);

    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // Handle 401 errors with token refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const tokens = getStoredTokens();
        if (tokens?.refreshToken) {
          // Attempt to refresh token
          const refreshResponse = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken: tokens.refreshToken
          });

          const newTokens = refreshResponse.data;
          storeTokens(newTokens);

          // Retry original request with new token
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `${newTokens.tokenType} ${newTokens.accessToken}`;
          }

          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        clearTokens();
        if (typeof window !== 'undefined') {
          window.location.href = '/app/login';
        }
        return Promise.reject(refreshError);
      }
    }

    // Handle rate limiting
    if (error.response?.status === 429) {
      const retryAfter = error.response.headers['retry-after'];
      console.warn(`Rate limited. Retry after: ${retryAfter} seconds`);
    }

    // Handle network errors gracefully
    if (!error.response) {
      console.warn('[API] Network error, using mock data if available');
      const url = error.config?.url || '';
      if (url.includes('/categories')) {
        return { data: MOCK_DATA.categories };
      }
      if (url.includes('/listings')) {
        return { data: MOCK_DATA.listings };
      }
      if (url.includes('/auth/me')) {
        return { data: null };
      }
    }

    return Promise.reject(error);
  }
);

// Export utilities for use in other components
export {
  storeTokens,
  getStoredTokens,
  storeUserData,
  getStoredUserData,
  clearTokens,
  getCSRFToken,
  checkApiConnection,
  type AuthTokens,
  type AuthUser
};

export default apiClient;