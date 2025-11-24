import axios, { AxiosInstance, AxiosResponse, AxiosRequestConfig, AxiosError } from 'axios';

// Environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT) || 30000;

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
  (config): any => {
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
  async (error: AxiosError): Promise<never> => {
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
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    // Handle rate limiting
    if (error.response?.status === 429) {
      const retryAfter = error.response.headers['retry-after'];
      console.warn(`Rate limited. Retry after: ${retryAfter} seconds`);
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
  type AuthTokens,
  type AuthUser
};

export default apiClient;