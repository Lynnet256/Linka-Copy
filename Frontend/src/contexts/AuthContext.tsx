import React, { createContext, useContext, useReducer, ReactNode, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../store/store';
import { initializeProfileFromAuth } from '../store/slices/profileSlice';
import authService from '../services/authService';
import { AuthUser } from '../services/api';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

type AuthAction =
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: AuthUser }
  | { type: 'AUTH_FAILURE'; payload: string }
  | { type: 'AUTH_LOGOUT' }
  | { type: 'CLEAR_ERROR' };

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  updateProfile: (data: any) => Promise<AuthUser>;
}

interface ProtectedRouteProps {
  children: ReactNode;
  requiredAuth?: boolean;
}

export function ProtectedRoute(props: ProtectedRouteProps) {
  const { children, requiredAuth = true } = props;
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  
  if (isLoading) {
    return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
      React.createElement('div', { className: 'animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600' })
    );
  }
  
  if (requiredAuth && !isAuthenticated) {
    return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
      React.createElement('div', { className: 'text-center' },
        React.createElement('h2', { className: 'text-2xl font-bold text-gray-900 mb-4' }, 'Please login to continue'),
        React.createElement('p', { className: 'text-gray-600 mb-6' }, 'You need to be logged in to access this page.'),
        React.createElement('button', {
          className: 'bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors',
          onClick: () => navigate('/login')
        }, 'Login')
      )
    );
  }
  
  return children;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'AUTH_START':
      return { ...state, isLoading: true, error: null };
    case 'AUTH_SUCCESS':
      return { ...state, user: action.payload, isAuthenticated: true, isLoading: false, error: null };
    case 'AUTH_FAILURE':
      return { ...state, user: null, isAuthenticated: false, isLoading: false, error: action.payload };
    case 'AUTH_LOGOUT':
      return { ...state, user: null, isAuthenticated: false, isLoading: false, error: null };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const appDispatch = useAppDispatch();

  const login = useCallback(async (email: string, password: string): Promise<void> => {
    try {
      dispatch({ type: 'AUTH_START' });
      const { user } = await authService.login({ email, password });
      dispatch({ type: 'AUTH_SUCCESS', payload: user });
      // Initialize profile data in Redux store
      appDispatch(initializeProfileFromAuth(user));
    } catch (error: any) {
      dispatch({ type: 'AUTH_FAILURE', payload: error.message });
      throw error;
    }
  }, [appDispatch]);

  const register = useCallback(async (userData: any): Promise<void> => {
    try {
      dispatch({ type: 'AUTH_START' });
      const { user } = await authService.register(userData);
      dispatch({ type: 'AUTH_SUCCESS', payload: user });
      // Initialize profile data in Redux store
      appDispatch(initializeProfileFromAuth(user));
    } catch (error: any) {
      dispatch({ type: 'AUTH_FAILURE', payload: error.message });
      throw error;
    }
  }, [appDispatch]);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authService.logout();
    } catch (error) {
      // Continue with logout even if API call fails
      console.warn('Logout API call failed:', error);
    } finally {
      dispatch({ type: 'AUTH_LOGOUT' });
    }
  }, []);

  // Check if user is already authenticated on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        if (authService.isAuthenticated()) {
          try {
            const user = authService.getStoredUser();
            if (user) {
              dispatch({ type: 'AUTH_SUCCESS', payload: user });
              // Initialize profile data in Redux store
              appDispatch(initializeProfileFromAuth(user));
            }
          } catch (error) {
            // Invalid stored tokens, clear them
            authService.logout();
          }
        }
      } catch (error) {
        // Silently ignore auth initialization errors in development
        if (import.meta.env.DEV) {
          console.debug('Auth initialization error suppressed:', error);
        }
      }
    };
    
    initializeAuth();
  }, [appDispatch]);

  const clearError = useCallback((): void => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const updateProfile = useCallback(async (userData: any): Promise<AuthUser> => {
    try {
      // Map form data to API format
      const profileData = {
        firstName: userData.firstName,
        lastName: userData.lastName,
        phone: userData.phoneNumber, // Map phoneNumber to phone
        location: userData.location ? {
          district: userData.district || '',
          city: userData.city || ''
        } : undefined,
      };

      const updatedUser = await authService.updateProfile(profileData);
      
      // Update local state with the updated user
      dispatch({ type: 'AUTH_SUCCESS', payload: updatedUser });
      
      return updatedUser;
    } catch (error: any) {
      dispatch({ type: 'AUTH_FAILURE', payload: error.message });
      throw error;
    }
  }, []);

  const contextValue: AuthContextType = { ...state, login, register, logout, clearError, updateProfile };

  return React.createElement(AuthContext.Provider, { value: contextValue }, children);
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;