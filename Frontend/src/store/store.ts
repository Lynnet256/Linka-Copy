/**
 * Redux Toolkit Store Configuration
 * Enterprise-grade state management with proper typing and middleware
 */

import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import authSlice from './slices/authSlice';
import uiSlice from './slices/uiSlice';
import profileSlice from './slices/profileSlice';
import notificationSlice from './slices/notificationSlice';
import navigationSlice from './slices/navigationSlice';
import securitySlice from './slices/securitySlice';
import subscriptionSlice from './slices/subscriptionSlice';
import deviceSlice from './slices/deviceSlice';
import videoSlice from './slices/videoSlice';
import chatSlice from './slices/chatSlice';

// Middleware for enterprise features - commented out due to import issues
// import { securityMiddleware } from '../middleware/securityMiddleware';
// import errorMiddleware from '../middleware/errorMiddleware';
// import loggingMiddleware from '../middleware/loggingMiddleware';
// import performanceMiddleware from '../middleware/performanceMiddleware';
// import conflictResolutionMiddleware from '../middleware/conflictResolutionMiddleware';
// import optimisticUpdateMiddleware from '../middleware/optimisticUpdateMiddleware';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    ui: uiSlice,
    profile: profileSlice,
    notifications: notificationSlice,
    navigation: navigationSlice,
    security: securitySlice,
    subscription: subscriptionSlice,
    device: deviceSlice,
    video: videoSlice,
    chat: chatSlice
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          'persist/PERSIST',
          'persist/REHYDRATE',
          'auth/setUser',
          'profile/updateProfileSuccess',
          'notifications/addNotification',
          'video/fetchVideos/fulfilled',
          'chat/receiveMessage'
        ],
        ignoredPaths: ['auth.user', 'auth.token', 'profile.data', 'video.loadedVideoUrls']
      },
      immutableCheck: true
    }),
  preloadedState: {}
});

// Setup persist configuration (would need redux-persist for production)
export const persistConfig = {
  key: 'linka-root',
  version: 1,
  whitelist: ['auth', 'ui', 'profile', 'notifications'],
  blacklist: ['security', 'navigation', 'device'] // Don't persist sensitive data
};

// Types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Typed hooks
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Store subscriber for analytics and monitoring
let unsubscribe: (() => void) | null = null;

export const setupStoreMonitoring = () => {
  if (import.meta.env.PROD && !unsubscribe) {
    unsubscribe = store.subscribe(() => {
      const state = store.getState();
      
      // Monitor state changes for analytics
      if (state.auth.isAuthenticated) {
        // Track user activity
        console.debug('User activity tracked:', {
          userId: state.auth.user?.id,
          timestamp: Date.now(),
          currentPage: state.navigation.currentPath
        });
      }
      
      // Monitor performance
      const start = performance.now();
      setTimeout(() => {
        const duration = performance.now() - start;
        if (duration > 100) {
          console.warn('Slow state update detected:', duration);
        }
      }, 0);
    });
  }
};

export const cleanupStoreMonitoring = () => {
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }
};

// Initialize monitoring
setupStoreMonitoring();

// Cleanup on module unload
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', cleanupStoreMonitoring);
}

export default store;