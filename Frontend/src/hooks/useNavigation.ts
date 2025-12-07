import { useState, useEffect, useCallback } from 'react';
import { useAppSelector } from '../store/store';
import { selectTotalUnreadCount } from '../store/slices/chatSlice';
import { useAuth } from '../contexts/AuthContext';

// Enhanced hook for managing navigation badge counts
export const useNavigationBadges = () => {
  const { isAuthenticated } = useAuth();
  const totalUnreadCount = useAppSelector(selectTotalUnreadCount);
  const [badges, setBadges] = useState<Record<string, number | string>>({});

  // Update badges based on authentication and app state
  useEffect(() => {
    const newBadges: Record<string, number | string> = {};

    // Chat badge - only show for authenticated users
    if (isAuthenticated && totalUnreadCount > 0) {
      newBadges.chat = totalUnreadCount > 99 ? '99+' : totalUnreadCount;
    }

    // Profile badge - show for authenticated users
    if (isAuthenticated) {
      newBadges.profile = 'active';
    }

    // Add more badge logic here as needed
    setBadges(newBadges);
  }, [isAuthenticated, totalUnreadCount]);

  // Function to update a specific badge
  const updateBadge = useCallback((itemId: string, count: number | string | null) => {
    setBadges(prev => {
      const newBadges = { ...prev };
      if (count === null || count === 0) {
        delete newBadges[itemId];
      } else {
        newBadges[itemId] = count;
      }
      return newBadges;
    });
  }, []);

  // Function to clear all badges
  const clearAllBadges = useCallback(() => {
    setBadges({});
  }, []);

  return {
    badges,
    updateBadge,
    clearAllBadges,
    hasBadge: useCallback((itemId: string) => {
      return itemId in badges;
    }, [badges]),
    getBadgeCount: useCallback((itemId: string) => {
      return badges[itemId] || 0;
    }, [badges])
  };
};

// Hook for managing navigation state and transitions
export const useNavigationState = () => {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionError, setTransitionError] = useState<string | null>(null);

  const startTransition = useCallback(() => {
    setIsTransitioning(true);
    setTransitionError(null);
  }, []);

  const completeTransition = useCallback(() => {
    setIsTransitioning(false);
  }, []);

  const failTransition = useCallback((error: string) => {
    setIsTransitioning(false);
    setTransitionError(error);
  }, []);

  const clearTransitionError = useCallback(() => {
    setTransitionError(null);
  }, []);

  return {
    isTransitioning,
    transitionError,
    startTransition,
    completeTransition,
    failTransition,
    clearTransitionError
  };
};

// Hook for managing navigation accessibility state
export const useNavigationAccessibility = () => {
  const [announcementsEnabled, setAnnouncementsEnabled] = useState(false);
  const [lastAnnouncement, setLastAnnouncement] = useState<string>('');

  // Enable announcements based on user preferences and screen size
  useEffect(() => {
    const checkAnnouncementPreference = () => {
      const isMobile = window.innerWidth <= 768;
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      
      // Enable announcements on larger screens or when motion is reduced
      setAnnouncementsEnabled(!isMobile || prefersReducedMotion);
    };

    checkAnnouncementPreference();
    window.addEventListener('resize', checkAnnouncementPreference);
    
    return () => window.removeEventListener('resize', checkAnnouncementPreference);
  }, []);

  const announce = useCallback((message: string) => {
    if (announcementsEnabled && message !== lastAnnouncement) {
      setLastAnnouncement(message);
      // The actual announcement is handled by the EnterpriseBottomNavbar component
    }
  }, [announcementsEnabled, lastAnnouncement]);

  return {
    announcementsEnabled,
    announce,
    lastAnnouncement
  };
};

// Comprehensive navigation analytics hook
export const useNavigationAnalytics = () => {
  const [navigationHistory, setNavigationHistory] = useState<Array<{
    path: string;
    timestamp: number;
    duration?: number;
  }>>([]);

  const trackNavigation = useCallback((path: string, duration?: number) => {
    setNavigationHistory(prev => {
      const newHistory = [
        { path, timestamp: Date.now(), duration },
        ...prev.slice(0, 49) // Keep only last 50 entries
      ];
      return newHistory;
    });
  }, []);

  const getMostVisitedPages = useCallback((limit: number = 5) => {
    const pageCounts = navigationHistory.reduce((acc, nav) => {
      acc[nav.path] = (acc[nav.path] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(pageCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, limit)
      .map(([path, count]) => ({ path, count }));
  }, [navigationHistory]);

  const getAverageTimeOnPage = useCallback((path: string) => {
    const pageVisits = navigationHistory.filter(nav => nav.path === path && nav.duration);
    if (pageVisits.length === 0) return 0;
    
    const totalTime = pageVisits.reduce((sum, nav) => sum + (nav.duration || 0), 0);
    return Math.round(totalTime / pageVisits.length);
  }, [navigationHistory]);

  return {
    navigationHistory,
    trackNavigation,
    getMostVisitedPages,
    getAverageTimeOnPage
  };
};

export default {
  useNavigationBadges,
  useNavigationState,
  useNavigationAccessibility,
  useNavigationAnalytics
};