/**
 * Notification Slice for Enterprise State Management
 * Handles in-app notifications, push notifications, and notification preferences
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface NotificationState {
  notifications: AppNotification[];
  preferences: NotificationPreferences;
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  pushPermission: NotificationPermission;
  subscription: PushSubscription | null;
}

interface AppNotification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  persistent: boolean;
  actionLabel?: string;
  actionUrl?: string;
  icon?: string;
  category: 'system' | 'message' | 'listing' | 'payment' | 'security' | 'promotion';
  data?: Record<string, any>;
  expiresAt?: number;
}

interface NotificationPreferences {
  email: EmailPreferences;
  push: PushPreferences;
  inApp: InAppPreferences;
  sms: SmsPreferences;
}

interface EmailPreferences {
  enabled: boolean;
  frequency: 'immediate' | 'daily' | 'weekly' | 'never';
  categories: {
    security: boolean;
    messages: boolean;
    listings: boolean;
    payments: boolean;
    promotions: boolean;
    newsletter: boolean;
    systemUpdates: boolean;
  };
  marketingEmails: boolean;
}

interface PushPreferences {
  enabled: boolean;
  categories: {
    messages: boolean;
    listings: boolean;
    payments: boolean;
    security: boolean;
    system: boolean;
  };
  quietHours: {
    enabled: boolean;
    start: string; // HH:MM format
    end: string;   // HH:MM format
    timezone: string;
  };
  sound: boolean;
  vibration: boolean;
}

interface InAppPreferences {
  enabled: boolean;
  position: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  autoHide: boolean;
  duration: number; // seconds
  showUnreadBadge: boolean;
  categories: {
    all: boolean;
    important: boolean;
    messages: boolean;
    listings: boolean;
    payments: boolean;
    security: boolean;
  };
}

interface SmsPreferences {
  enabled: boolean;
  phoneNumber: string;
  categories: {
    security: boolean;
    payments: boolean;
    urgent: boolean;
  };
}

const initialState: NotificationState = {
  notifications: [],
  preferences: {
    email: {
      enabled: true,
      frequency: 'immediate',
      categories: {
        security: true,
        messages: true,
        listings: true,
        payments: true,
        promotions: false,
        newsletter: true,
        systemUpdates: true,
      },
      marketingEmails: false,
    },
    push: {
      enabled: true,
      categories: {
        messages: true,
        listings: true,
        payments: true,
        security: true,
        system: true,
      },
      quietHours: {
        enabled: false,
        start: '22:00',
        end: '08:00',
        timezone: 'Africa/Nairobi',
      },
      sound: true,
      vibration: true,
    },
    inApp: {
      enabled: true,
      position: 'top-right',
      autoHide: true,
      duration: 5,
      showUnreadBadge: true,
      categories: {
        all: true,
        important: true,
        messages: true,
        listings: true,
        payments: true,
        security: true,
      },
    },
    sms: {
      enabled: false,
      phoneNumber: '',
      categories: {
        security: true,
        payments: true,
        urgent: true,
      },
    },
  },
  unreadCount: 0,
  isLoading: false,
  error: null,
  pushPermission: 'default',
  subscription: null,
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    // Notification management
    addNotification: (state, action: PayloadAction<Omit<AppNotification, 'id' | 'timestamp' | 'read'>>) => {
      const notification: AppNotification = {
        ...action.payload,
        id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
        read: false,
      };
      state.notifications.unshift(notification);
      
      // Keep only latest 100 notifications
      if (state.notifications.length > 100) {
        state.notifications = state.notifications.slice(0, 100);
      }
      
      state.unreadCount += 1;
    },
    
    markAsRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification && !notification.read) {
        notification.read = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
    
    markAllAsRead: (state) => {
      state.notifications.forEach(n => n.read = true);
      state.unreadCount = 0;
    },
    
    removeNotification: (state, action: PayloadAction<string>) => {
      const index = state.notifications.findIndex(n => n.id === action.payload);
      if (index !== -1) {
        const notification = state.notifications[index];
        if (!notification.read) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
        state.notifications.splice(index, 1);
      }
    },
    
    clearAllNotifications: (state) => {
      state.notifications = [];
      state.unreadCount = 0;
    },
    
    clearExpiredNotifications: (state) => {
      const now = Date.now();
      state.notifications = state.notifications.filter(n => !n.expiresAt || n.expiresAt > now);
      state.unreadCount = state.notifications.filter(n => !n.read).length;
    },

    // Preference management
    updateEmailPreferences: (state, action: PayloadAction<Partial<EmailPreferences>>) => {
      state.preferences.email = { ...state.preferences.email, ...action.payload };
    },
    
    updatePushPreferences: (state, action: PayloadAction<Partial<PushPreferences>>) => {
      state.preferences.push = { ...state.preferences.push, ...action.payload };
    },
    
    updateInAppPreferences: (state, action: PayloadAction<Partial<InAppPreferences>>) => {
      state.preferences.inApp = { ...state.preferences.inApp, ...action.payload };
    },
    
    updateSmsPreferences: (state, action: PayloadAction<Partial<SmsPreferences>>) => {
      state.preferences.sms = { ...state.preferences.sms, ...action.payload };
    },

    // Push notification management
    setPushPermission: (state, action: PayloadAction<NotificationPermission>) => {
      state.pushPermission = action.payload;
    },
    
    setPushSubscription: (state, action: PayloadAction<PushSubscription | null>) => {
      state.subscription = action.payload;
    },

    // Loading and error states
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    // Bulk operations
    addMultipleNotifications: (state, action: PayloadAction<AppNotification[]>) => {
      const newNotifications = action.payload.map(notification => ({
        ...notification,
        id: notification.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`),
        timestamp: notification.timestamp || Date.now(),
        read: notification.read || false,
      }));
      
      state.notifications.unshift(...newNotifications);
      
      // Remove duplicates based on ID
      const uniqueNotifications = state.notifications.reduce((acc, curr) => {
        if (!acc.find(item => item.id === curr.id)) {
          acc.push(curr);
        }
        return acc;
      }, [] as AppNotification[]);
      
      state.notifications = uniqueNotifications.slice(0, 100);
      state.unreadCount = state.notifications.filter(n => !n.read).length;
    },
  },
});

export const {
  addNotification,
  markAsRead,
  markAllAsRead,
  removeNotification,
  clearAllNotifications,
  clearExpiredNotifications,
  updateEmailPreferences,
  updatePushPreferences,
  updateInAppPreferences,
  updateSmsPreferences,
  setPushPermission,
  setPushSubscription,
  setLoading,
  setError,
  addMultipleNotifications,
} = notificationSlice.actions;

export default notificationSlice.reducer;

// Selectors
export const selectNotifications = (state: { notifications: NotificationState }) => state.notifications.notifications;
export const selectUnreadNotifications = (state: { notifications: NotificationState }) => 
  state.notifications.notifications.filter(n => !n.read);
export const selectUnreadCount = (state: { notifications: NotificationState }) => state.notifications.unreadCount;
export const selectNotificationPreferences = (state: { notifications: NotificationState }) => state.notifications.preferences;
export const selectPushPermission = (state: { notifications: NotificationState }) => state.notifications.pushPermission;
export const selectPushSubscription = (state: { notifications: NotificationState }) => state.notifications.subscription;
export const selectNotificationsLoading = (state: { notifications: NotificationState }) => state.notifications.isLoading;
export const selectNotificationsError = (state: { notifications: NotificationState }) => state.notifications.error;