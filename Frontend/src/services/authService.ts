import apiClient, { storeTokens, getStoredTokens, storeUserData, getStoredUserData, clearTokens, type AuthTokens, type AuthUser } from './api';
import { generateSafeUUID } from '../utils/safeUUID';

// Login request/response types
interface LoginRequest {
  email: string;
  password: string;
  deviceInfo?: {
    deviceId: string;
    platform: string;
    browser: string;
  };
}

interface LoginResponse {
  user: AuthUser;
  tokens: AuthTokens;
  message: string;
}

// Register request/response types
interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber?: string; // Matches Register.tsx form field
  location?: string;
  city?: string;
  district?: string;
  country?: string;
  userType?: 'BUYER' | 'SELLER' | 'BOTH'; // From Register.tsx form
  preferredLanguage?: string; // From Register.tsx form
}

interface RegisterResponse {
  user: AuthUser;
  tokens: AuthTokens;
  message: string;
  emailVerificationRequired: boolean;
}

// Refresh token response
interface RefreshTokenResponse {
  tokens: AuthTokens;
  message: string;
}

// Password reset types
interface PasswordResetRequest {
  email: string;
}

interface PasswordResetResponse {
  message: string;
  resetTokenSent: boolean;
}

interface PasswordResetConfirmRequest {
  token: string;
  newPassword: string;
}

interface PasswordResetConfirmResponse {
  message: string;
  success: boolean;
}

// Email verification types
interface EmailVerificationRequest {
  token: string;
}

interface EmailVerificationResponse {
  message: string;
  verified: boolean;
}

// Profile update types
interface ProfileUpdateRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
  bio?: string;
  location?: {
    district: string;
    city: string;
  };
}

interface ProfileUpdateResponse {
  user: AuthUser;
  message: string;
}

interface ApiError {
  message: string;
  code?: string;
  field?: string;
  timestamp: string;
  path: string;
}

// Authentication service
class AuthService {
  private deviceId: string;

  constructor() {
    this.deviceId = this.generateDeviceId();
  }

  // Use safe UUID generation with comprehensive fallback system
  private generateUUID(): string {
    return generateSafeUUID();
  }

  // Generate unique device ID for tracking using safe UUID generation
  private generateDeviceId(): string {
    return generateSafeUUID();
  }

  // Get device information for security tracking
  private getDeviceInfo() {
    return {
      deviceId: this.deviceId,
      platform: navigator.platform,
      browser: navigator.userAgent,
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      screenResolution: `${screen.width}x${screen.height}`,
      colorDepth: screen.colorDepth,
      cookieEnabled: navigator.cookieEnabled,
    };
  }

  // Login user
  async login(credentials: LoginRequest): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    try {
      // Only send email and password as expected by backend
      const loginData = {
        email: credentials.email,
        password: credentials.password,
      };

      const response = await apiClient.post<LoginResponse>('/auth/login', loginData);
      
      // Store tokens and user data
      storeTokens(response.data.tokens);
      storeUserData(response.data.user);

      return {
        user: response.data.user,
        tokens: response.data.tokens,
      };
    } catch (error: any) {
      const errorMessage = this.handleApiError(error);
      throw new Error(errorMessage);
    }
  }

  // Register new user
  async register(userData: RegisterRequest): Promise<{ user: AuthUser; tokens: AuthTokens; emailVerificationRequired: boolean }> {
    try {
      // Map frontend form data to backend expectations
      const registerData = {
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        password: userData.password,
        phoneNumber: userData.phoneNumber, // Backend expects 'phoneNumber' field
        location: userData.location || userData.country || 'Kampala', // Use location if provided, fallback to country, then default
        city: userData.city || 'Kampala',
        district: userData.district || 'Kampala', 
        country: userData.country || 'Uganda',
      };

      const response = await apiClient.post<RegisterResponse>('/auth/register', registerData);

      // Store tokens and user data if provided
      if (response.data.tokens) {
        storeTokens(response.data.tokens);
        storeUserData(response.data.user);
      }

      return {
        user: response.data.user,
        tokens: response.data.tokens,
        emailVerificationRequired: response.data.emailVerificationRequired,
      };
    } catch (error: any) {
      const errorMessage = this.handleApiError(error);
      throw new Error(errorMessage);
    }
  }

  // Refresh access token
  async refreshToken(): Promise<AuthTokens> {
    try {
      const tokens = getStoredTokens();
      if (!tokens?.refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await apiClient.post<RefreshTokenResponse>('/auth/refresh', {
        refreshToken: tokens.refreshToken,
        deviceInfo: this.getDeviceInfo(),
      });

      const newTokens = response.data.tokens;
      storeTokens(newTokens);

      return newTokens;
    } catch (error: any) {
      // If refresh fails, clear tokens and redirect to login
      clearTokens();
      throw new Error('Session expired. Please login again.');
    }
  }

  // Logout user
  async logout(): Promise<void> {
    try {
      const tokens = getStoredTokens();
      if (tokens?.accessToken) {
        await apiClient.post('/auth/logout', {
          deviceInfo: this.getDeviceInfo(),
        });
      }
    } catch (error) {
      // Continue with logout even if API call fails
      console.warn('Logout API call failed:', error);
    } finally {
      // Always clear local tokens
      clearTokens();
    }
  }

  // Request password reset
  async requestPasswordReset(email: string): Promise<PasswordResetResponse> {
    try {
      const response = await apiClient.post<PasswordResetResponse>('/auth/password-reset/request', {
        email,
        deviceInfo: this.getDeviceInfo(),
      });
      return response.data;
    } catch (error: any) {
      const errorMessage = this.handleApiError(error);
      throw new Error(errorMessage);
    }
  }

  // Confirm password reset
  async confirmPasswordReset(data: PasswordResetConfirmRequest): Promise<PasswordResetConfirmResponse> {
    try {
      const response = await apiClient.post<PasswordResetConfirmResponse>('/auth/password-reset/confirm', data);
      return response.data;
    } catch (error: any) {
      const errorMessage = this.handleApiError(error);
      throw new Error(errorMessage);
    }
  }

  // Verify email address
  async verifyEmail(token: string): Promise<EmailVerificationResponse> {
    try {
      const response = await apiClient.post<EmailVerificationResponse>('/auth/verify-email', {
        token,
        deviceInfo: this.getDeviceInfo(),
      });
      
      if (response.data.verified) {
        // Update stored user data
        const user = getStoredUserData();
        if (user) {
          user.emailVerified = true;
          storeUserData(user);
        }
      }
      
      return response.data;
    } catch (error: any) {
      const errorMessage = this.handleApiError(error);
      throw new Error(errorMessage);
    }
  }

  // Update user profile
  async updateProfile(data: ProfileUpdateRequest): Promise<AuthUser> {
    try {
      const response = await apiClient.put<ProfileUpdateResponse>('/auth/profile', data);
      
      // Update stored user data
      storeUserData(response.data.user);
      
      return response.data.user;
    } catch (error: any) {
      const errorMessage = this.handleApiError(error);
      throw new Error(errorMessage);
    }
  }

  // Get current user profile
  async getCurrentUser(): Promise<AuthUser> {
    try {
      const response = await apiClient.get<{ user: AuthUser }>('/auth/me');
      
      // Update stored user data
      storeUserData(response.data.user);
      
      return response.data.user;
    } catch (error: any) {
      const errorMessage = this.handleApiError(error);
      throw new Error(errorMessage);
    }
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const tokens = getStoredTokens();
    const user = getStoredUserData();
    return !!(tokens?.accessToken && user);
  }

  // Get stored user data
  getStoredUser(): AuthUser | null {
    return getStoredUserData();
  }

  // Get stored tokens
  getStoredTokens(): AuthTokens | null {
    return getStoredTokens();
  }

  // Handle API errors consistently
  private handleApiError(error: any): string {
    if (error.response?.data) {
      const apiError = error.response.data as ApiError;
      return apiError.message || 'An unexpected error occurred';
    }
    
    if (error.message) {
      return error.message;
    }
    
    return 'Network error. Please check your connection and try again.';
  }

  // Change password
  async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    try {
      const response = await apiClient.post<{ message: string }>('/auth/change-password', {
        currentPassword,
        newPassword,
      });
      return response.data;
    } catch (error: any) {
      const errorMessage = this.handleApiError(error);
      throw new Error(errorMessage);
    }
  }

  // Resend email verification
  async resendEmailVerification(): Promise<{ message: string; emailSent: boolean }> {
    try {
      const response = await apiClient.post<{ message: string; emailSent: boolean }>('/auth/resend-verification');
      return response.data;
    } catch (error: any) {
      const errorMessage = this.handleApiError(error);
      throw new Error(errorMessage);
    }
  }
}

// Create singleton instance
const authService = new AuthService();

export default authService;
export type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  PasswordResetRequest,
  PasswordResetResponse,
  PasswordResetConfirmRequest,
  PasswordResetConfirmResponse,
  EmailVerificationRequest,
  EmailVerificationResponse,
  ProfileUpdateRequest,
  ProfileUpdateResponse,
  ApiError,
};