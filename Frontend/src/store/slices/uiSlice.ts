/**
 * UI Slice for Enterprise State Management
 * Handles UI state, theme, layout, and user interface interactions
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
  theme: 'light' | 'dark' | 'system';
  language: 'en' | 'sw' | 'lg';
  sidebarCollapsed: boolean;
  mobileMenuOpen: boolean;
  notifications: NotificationState[];
  loading: LoadingState;
  modals: ModalState[];
  breadcrumbs: Breadcrumb[];
  currentPage: string;
  viewport: {
    width: number;
    height: number;
    isMobile: boolean;
    isTablet: boolean;
    isDesktop: boolean;
  };
}

interface NotificationState {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  actions?: Array<{
    label: string;
    action: string;
    style: 'primary' | 'secondary' | 'danger';
  }>;
}

interface LoadingState {
  global: boolean;
  components: Record<string, boolean>;
  progress: number;
}

interface ModalState {
  id: string;
  type: string;
  props: Record<string, any>;
  isOpen: boolean;
}

interface Breadcrumb {
  label: string;
  path: string;
  icon?: string;
}

const initialState: UIState = {
  theme: 'system',
  language: 'en',
  sidebarCollapsed: false,
  mobileMenuOpen: false,
  notifications: [],
  loading: {
    global: false,
    components: {},
    progress: 0,
  },
  modals: [],
  breadcrumbs: [],
  currentPage: '/',
  viewport: {
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
    isMobile: false,
    isTablet: false,
    isDesktop: true,
  },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Theme actions
    setTheme: (state, action: PayloadAction<'light' | 'dark' | 'system'>) => {
      state.theme = action.payload;
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },

    // Language actions
    setLanguage: (state, action: PayloadAction<'en' | 'sw' | 'lg'>) => {
      state.language = action.payload;
    },

    // Layout actions
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebarCollapsed = action.payload;
    },
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },

    // Mobile menu actions
    setMobileMenuOpen: (state, action: PayloadAction<boolean>) => {
      state.mobileMenuOpen = action.payload;
    },
    toggleMobileMenu: (state) => {
      state.mobileMenuOpen = !state.mobileMenuOpen;
    },

    // Notification actions
    addNotification: (state, action: PayloadAction<Omit<NotificationState, 'id' | 'timestamp' | 'read'>>) => {
      const notification: NotificationState = {
        ...action.payload,
        id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
        read: false,
      };
      state.notifications.unshift(notification);
      
      // Keep only latest 50 notifications
      if (state.notifications.length > 50) {
        state.notifications = state.notifications.slice(0, 50);
      }
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    },
    markNotificationRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification) {
        notification.read = true;
      }
    },
    markAllNotificationsRead: (state) => {
      state.notifications.forEach(n => n.read = true);
    },
    clearNotifications: (state) => {
      state.notifications = [];
    },

    // Loading actions
    setGlobalLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.global = action.payload;
    },
    setComponentLoading: (state, action: PayloadAction<{ component: string; loading: boolean }>) => {
      state.loading.components[action.payload.component] = action.payload.loading;
    },
    setLoadingProgress: (state, action: PayloadAction<number>) => {
      state.loading.progress = Math.max(0, Math.min(100, action.payload));
    },

    // Modal actions
    openModal: (state, action: PayloadAction<{ id: string; type: string; props?: Record<string, any> }>) => {
      const modal: ModalState = {
        id: action.payload.id,
        type: action.payload.type,
        props: action.payload.props || {},
        isOpen: true,
      };
      state.modals.push(modal);
    },
    closeModal: (state, action: PayloadAction<string>) => {
      const modal = state.modals.find(m => m.id === action.payload);
      if (modal) {
        modal.isOpen = false;
      }
    },
    removeModal: (state, action: PayloadAction<string>) => {
      state.modals = state.modals.filter(m => m.id !== action.payload);
    },
    closeAllModals: (state) => {
      state.modals.forEach(m => m.isOpen = false);
    },

    // Breadcrumb actions
    setBreadcrumbs: (state, action: PayloadAction<Breadcrumb[]>) => {
      state.breadcrumbs = action.payload;
    },
    addBreadcrumb: (state, action: PayloadAction<Breadcrumb>) => {
      state.breadcrumbs.push(action.payload);
    },

    // Page actions
    setCurrentPage: (state, action: PayloadAction<string>) => {
      state.currentPage = action.payload;
    },

    // Viewport actions
    setViewport: (state, action: PayloadAction<{ width: number; height: number }>) => {
      const { width, height } = action.payload;
      state.viewport = {
        width,
        height,
        isMobile: width < 768,
        isTablet: width >= 768 && width < 1024,
        isDesktop: width >= 1024,
      };
    },
  },
});

export const {
  setTheme,
  toggleTheme,
  setLanguage,
  setSidebarCollapsed,
  toggleSidebar,
  setMobileMenuOpen,
  toggleMobileMenu,
  addNotification,
  removeNotification,
  markNotificationRead,
  markAllNotificationsRead,
  clearNotifications,
  setGlobalLoading,
  setComponentLoading,
  setLoadingProgress,
  openModal,
  closeModal,
  removeModal,
  closeAllModals,
  setBreadcrumbs,
  addBreadcrumb,
  setCurrentPage,
  setViewport,
} = uiSlice.actions;

export default uiSlice.reducer;

// Selectors
export const selectTheme = (state: { ui: UIState }) => state.ui.theme;
export const selectLanguage = (state: { ui: UIState }) => state.ui.language;
export const selectSidebarCollapsed = (state: { ui: UIState }) => state.ui.sidebarCollapsed;
export const selectMobileMenuOpen = (state: { ui: UIState }) => state.ui.mobileMenuOpen;
export const selectNotifications = (state: { ui: UIState }) => state.ui.notifications;
export const selectUnreadNotifications = (state: { ui: UIState }) => state.ui.notifications.filter(n => !n.read);
export const selectLoading = (state: { ui: UIState }) => state.ui.loading;
export const selectModals = (state: { ui: UIState }) => state.ui.modals;
export const selectOpenModals = (state: { ui: UIState }) => state.ui.modals.filter(m => m.isOpen);
export const selectBreadcrumbs = (state: { ui: UIState }) => state.ui.breadcrumbs;
export const selectCurrentPage = (state: { ui: UIState }) => state.ui.currentPage;
export const selectViewport = (state: { ui: UIState }) => state.ui.viewport;