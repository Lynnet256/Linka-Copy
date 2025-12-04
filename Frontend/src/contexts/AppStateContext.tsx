import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';

// State interfaces
interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
}

interface UIState {
  isLoading: boolean;
  isOnline: boolean;
  screenSize: 'mobile' | 'tablet' | 'desktop';
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
  notifications: Notification[];
  modals: {
    postModal: boolean;
    searchModal: boolean;
    profileModal: boolean;
  };
}

interface NavigationState {
  currentRoute: string;
  previousRoute: string | null;
  breadcrumbs: Array<{ label: string; path: string }>;
  history: string[];
}

interface AppState {
  ui: UIState;
  navigation: NavigationState;
  session: {
    sessionId: string;
    startTime: Date;
    lastActivity: Date;
    viewCount: number;
  };
}

// Action types
type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ONLINE'; payload: boolean }
  | { type: 'SET_SCREEN_SIZE'; payload: 'mobile' | 'tablet' | 'desktop' }
  | { type: 'TOGGLE_THEME' }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'ADD_NOTIFICATION'; payload: Omit<Notification, 'id' | 'timestamp' | 'read'> }
  | { type: 'MARK_NOTIFICATION_READ'; payload: string }
  | { type: 'CLEAR_NOTIFICATIONS' }
  | { type: 'OPEN_MODAL'; payload: keyof UIState['modals'] }
  | { type: 'CLOSE_MODAL'; payload: keyof UIState['modals'] }
  | { type: 'CLOSE_ALL_MODALS' }
  | { type: 'SET_CURRENT_ROUTE'; payload: string }
  | { type: 'SET_PREVIOUS_ROUTE'; payload: string }
  | { type: 'ADD_BREADCRUMB'; payload: { label: string; path: string } }
  | { type: 'CLEAR_BREADCRUMBS' }
  | { type: 'UPDATE_ACTIVITY' }
  | { type: 'INCREMENT_VIEW_COUNT' }
  | { type: 'RESET_SESSION' };

// Safe initial state with proper guards
const getInitialState = (): AppState => {
  // Check if we're in the browser environment
  const isBrowser = typeof window !== 'undefined';
  
  return {
    ui: {
      isLoading: false,
      isOnline: isBrowser ? navigator.onLine : true,
      screenSize: isBrowser 
        ? (window.innerWidth <= 768 ? 'mobile' : window.innerWidth <= 1024 ? 'tablet' : 'desktop')
        : 'desktop',
      theme: (isBrowser ? localStorage.getItem('theme') : null) as 'light' | 'dark' || 'light',
      sidebarOpen: false,
      notifications: [],
      modals: {
        postModal: false,
        searchModal: false,
        profileModal: false,
      },
    },
    navigation: {
      currentRoute: isBrowser ? window.location.pathname : '/',
      previousRoute: null,
      breadcrumbs: [],
      history: isBrowser ? [window.location.pathname] : ['/'],
    },
    session: {
      sessionId: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      startTime: new Date(),
      lastActivity: new Date(),
      viewCount: 1,
    },
  };
};

const initialState = getInitialState();

// Reducer function
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        ui: { ...state.ui, isLoading: action.payload },
      };

    case 'SET_ONLINE':
      return {
        ...state,
        ui: { ...state.ui, isOnline: action.payload },
      };

    case 'SET_SCREEN_SIZE':
      return {
        ...state,
        ui: { ...state.ui, screenSize: action.payload },
      };

    case 'TOGGLE_THEME':
      const newTheme = state.ui.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', newTheme);
      return {
        ...state,
        ui: { ...state.ui, theme: newTheme },
      };

    case 'TOGGLE_SIDEBAR':
      return {
        ...state,
        ui: { ...state.ui, sidebarOpen: !state.ui.sidebarOpen },
      };

    case 'ADD_NOTIFICATION':
      const newNotification: Notification = {
        ...action.payload,
        id: `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date(),
        read: false,
      };
      return {
        ...state,
        ui: {
          ...state.ui,
          notifications: [newNotification, ...state.ui.notifications.slice(0, 49)],
        },
      };

    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        ui: {
          ...state.ui,
          notifications: state.ui.notifications.map(notification =>
            notification.id === action.payload
              ? { ...notification, read: true }
              : notification
          ),
        },
      };

    case 'CLEAR_NOTIFICATIONS':
      return {
        ...state,
        ui: { ...state.ui, notifications: [] },
      };

    case 'OPEN_MODAL':
      return {
        ...state,
        ui: {
          ...state.ui,
          modals: {
            ...state.ui.modals,
            [action.payload]: true,
          },
        },
      };

    case 'CLOSE_MODAL':
      return {
        ...state,
        ui: {
          ...state.ui,
          modals: {
            ...state.ui.modals,
            [action.payload]: false,
          },
        },
      };

    case 'CLOSE_ALL_MODALS':
      return {
        ...state,
        ui: {
          ...state.ui,
          modals: {
            postModal: false,
            searchModal: false,
            profileModal: false,
          },
        },
      };

    case 'SET_CURRENT_ROUTE':
      const newHistory = [...state.navigation.history, action.payload];
      return {
        ...state,
        navigation: {
          ...state.navigation,
          previousRoute: state.navigation.currentRoute,
          currentRoute: action.payload,
          history: newHistory.slice(-10),
        },
        session: {
          ...state.session,
          lastActivity: new Date(),
        },
      };

    case 'SET_PREVIOUS_ROUTE':
      return {
        ...state,
        navigation: {
          ...state.navigation,
          previousRoute: action.payload,
        },
      };

    case 'ADD_BREADCRUMB':
      return {
        ...state,
        navigation: {
          ...state.navigation,
          breadcrumbs: [...state.navigation.breadcrumbs, action.payload],
        },
      };

    case 'CLEAR_BREADCRUMBS':
      return {
        ...state,
        navigation: {
          ...state.navigation,
          breadcrumbs: [],
        },
      };

    case 'UPDATE_ACTIVITY':
      return {
        ...state,
        session: {
          ...state.session,
          lastActivity: new Date(),
        },
      };

    case 'INCREMENT_VIEW_COUNT':
      return {
        ...state,
        session: {
          ...state.session,
          viewCount: state.session.viewCount + 1,
          lastActivity: new Date(),
        },
      };

    case 'RESET_SESSION':
      return {
        ...state,
        session: {
          sessionId: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          startTime: new Date(),
          lastActivity: new Date(),
          viewCount: 1,
        },
      };

    default:
      return state;
  }
}

// Context interface
interface AppStateContextType extends AppState {
  dispatch: React.Dispatch<AppAction>;
  
  // Convenience methods
  setLoading: (loading: boolean) => void;
  showNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  openModal: (modal: keyof UIState['modals']) => void;
  closeModal: (modal: keyof UIState['modals']) => void;
  closeAllModals: () => void;
  navigateToRoute: (route: string) => void;
  canGoBack: boolean;
  goBack: () => void;
  getUnreadNotificationCount: () => number;
}

// Create context
const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

// Provider component
interface AppStateProviderProps {
  children: ReactNode;
}

export function AppStateProvider({ children }: AppStateProviderProps) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Convenience methods
  const setLoading = (loading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  };

  const showNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    dispatch({ type: 'ADD_NOTIFICATION', payload: notification });
  };

  const markNotificationRead = (id: string) => {
    dispatch({ type: 'MARK_NOTIFICATION_READ', payload: id });
  };

  const clearNotifications = () => {
    dispatch({ type: 'CLEAR_NOTIFICATIONS' });
  };

  const openModal = (modal: keyof UIState['modals']) => {
    dispatch({ type: 'OPEN_MODAL', payload: modal });
  };

  const closeModal = (modal: keyof UIState['modals']) => {
    dispatch({ type: 'CLOSE_MODAL', payload: modal });
  };

  const closeAllModals = () => {
    dispatch({ type: 'CLOSE_ALL_MODALS' });
  };

  const navigateToRoute = (route: string) => {
    dispatch({ type: 'SET_CURRENT_ROUTE', payload: route });
  };

  const canGoBack = state.navigation.history.length > 1;
  const goBack = () => {
    if (canGoBack) {
      const previousRoute = state.navigation.history[state.navigation.history.length - 2];
      if (previousRoute) {
        dispatch({ type: 'SET_CURRENT_ROUTE', payload: previousRoute });
      }
    }
  };

  const getUnreadNotificationCount = () => {
    return state.ui.notifications.filter(n => !n.read).length;
  };

  // Effect for online/offline detection
  useEffect(() => {
    const handleOnline = () => dispatch({ type: 'SET_ONLINE', payload: true });
    const handleOffline = () => dispatch({ type: 'SET_ONLINE', payload: false });

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Effect for screen size detection
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      let screenSize: 'mobile' | 'tablet' | 'desktop';
      
      if (width <= 768) {
        screenSize = 'mobile';
      } else if (width <= 1024) {
        screenSize = 'tablet';
      } else {
        screenSize = 'desktop';
      }
      
      dispatch({ type: 'SET_SCREEN_SIZE', payload: screenSize });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Effect for activity tracking
  useEffect(() => {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    const activityHandler = () => {
      dispatch({ type: 'UPDATE_ACTIVITY' });
    };

    events.forEach(event => {
      document.addEventListener(event, activityHandler, true);
    });

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, activityHandler, true);
      });
    };
  }, []);

  const contextValue: AppStateContextType = {
    ...state,
    dispatch,
    setLoading,
    showNotification,
    markNotificationRead,
    clearNotifications,
    openModal,
    closeModal,
    closeAllModals,
    navigateToRoute,
    canGoBack,
    goBack,
    getUnreadNotificationCount,
  };

  return (
    <AppStateContext.Provider value={contextValue}>
      {children}
    </AppStateContext.Provider>
  );
}

// Custom hook to use the context
export function useAppState(): AppStateContextType {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
}

export default AppStateContext;