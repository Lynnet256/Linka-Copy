/**
 * Auth Slice for Enterprise State Management
 * Handles authentication state, user data, and auth operations
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthUser } from '../../services/api';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  permissions: string[];
  lastActivity: number;
  sessionExpiry: number | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  permissions: [],
  lastActivity: Date.now(),
  sessionExpiry: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Authentication actions
    authStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    authSuccess: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.error = null;
      state.lastActivity = Date.now();
      // Set session expiry (30 minutes from now)
      state.sessionExpiry = Date.now() + 30 * 60 * 1000;
    },
    authFailure: (state, action: PayloadAction<string>) => {
      state.user = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = action.payload;
      state.permissions = [];
      state.sessionExpiry = null;
    },
    authLogout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;
      state.permissions = [];
      state.lastActivity = Date.now();
      state.sessionExpiry = null;
    },

    // User profile actions
    updateProfile: (state, action: PayloadAction<Partial<AuthUser>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        state.lastActivity = Date.now();
      }
    },
    updateProfileSuccess: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload;
      state.lastActivity = Date.now();
    },

    // Permission management
    setPermissions: (state, action: PayloadAction<string[]>) => {
      state.permissions = action.payload;
    },

    // Activity tracking
    updateActivity: (state) => {
      state.lastActivity = Date.now();
    },

    // Session management
    extendSession: (state) => {
      state.lastActivity = Date.now();
      state.sessionExpiry = Date.now() + 30 * 60 * 1000;
    },

    // Error handling
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  authStart,
  authSuccess,
  authFailure,
  authLogout,
  updateProfile,
  updateProfileSuccess,
  setPermissions,
  updateActivity,
  extendSession,
  clearError,
} = authSlice.actions;

export default authSlice.reducer;

// Selectors
export const selectUser = (state: { auth: AuthState }) => state.auth.user;
export const selectIsAuthenticated = (state: { auth: AuthState }) => state.auth.isAuthenticated;
export const selectAuthLoading = (state: { auth: AuthState }) => state.auth.isLoading;
export const selectAuthError = (state: { auth: AuthState }) => state.auth.error;
export const selectPermissions = (state: { auth: AuthState }) => state.auth.permissions;
export const selectLastActivity = (state: { auth: AuthState }) => state.auth.lastActivity;
export const selectSessionExpiry = (state: { auth: AuthState }) => state.auth.sessionExpiry;