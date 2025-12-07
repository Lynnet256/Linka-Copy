/**
 * Performance Monitoring Middleware for Enterprise State Management
 * Tracks action performance, memory usage, and provides optimization insights
 */

import { Middleware } from '@reduxjs/toolkit';

interface PerformanceThreshold {
  action: string;
  warning: number; // milliseconds
  critical: number; // milliseconds
}

interface PerformanceData {
  action: string;
  duration: number;
  timestamp: number;
  memoryBefore?: number;
  memoryAfter?: number;
  componentCount?: number;
  timestampISO: string;
}

// Performance thresholds
const PERFORMANCE_THRESHOLDS: PerformanceThreshold[] = [
  { action: 'auth/login', warning: 500, critical: 2000 },
  { action: 'profile/updateProfile', warning: 300, critical: 1000 },
  { action: 'notifications/fetchNotifications', warning: 200, critical: 800 },
  { action: '*/fetch*', warning: 300, critical: 1000 },
  { action: '*/update*', warning: 200, critical: 800 }
];

// Performance tracking
let performanceData: PerformanceData[] = [];
let memorySnapshots: number[] = [];
let slowActionCount = 0;
let totalActions = 0;

// Configuration
const PERFORMANCE_CONFIG = {
  enabled: import.meta.env.DEV || import.meta.env.VITE_ENABLE_PERFORMANCE_MONITORING === 'true',
  maxDataPoints: 1000,
  memoryTracking: import.meta.env.PROD,
  alertThresholds: true,
  autoOptimize: import.meta.env.PROD
};

export const performanceMiddleware: Middleware = (store) => (next) => (action: any) => {
  if (!PERFORMANCE_CONFIG.enabled) {
    return next(action);
  }

  const startTime = performance.now();
  const memoryBefore = PERFORMANCE_CONFIG.memoryTracking && (performance as any).memory 
    ? (performance as any).memory.usedJSHeapSize 
    : undefined;

  totalActions++;

  // Capture initial render count if React DevTools available
  const initialRenderCount = (window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__?.renderers
    ? Object.values((window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__.renderers).length
    : undefined;

  try {
    // Process action
    const result = next(action);
    const endTime = performance.now();
    const duration = endTime - startTime;
    const memoryAfter = PERFORMANCE_CONFIG.memoryTracking && (performance as any).memory 
      ? (performance as any).memory.usedJSHeapSize 
      : undefined;

    // Create performance data point
    const performancePoint: PerformanceData = {
      action: action.type,
      duration,
      timestamp: Date.now(),
      memoryBefore,
      memoryAfter,
      componentCount: initialRenderCount,
      timestampISO: new Date().toISOString()
    };

    // Store performance data
    performanceData.unshift(performancePoint);
    if (performanceData.length > PERFORMANCE_CONFIG.maxDataPoints) {
      performanceData = performanceData.slice(0, PERFORMANCE_CONFIG.maxDataPoints);
    }

    // Track memory usage
    if (memoryBefore && memoryAfter) {
      const memoryDelta = memoryAfter - memoryBefore;
      memorySnapshots.unshift(memoryDelta);
      if (memorySnapshots.length > 100) {
        memorySnapshots = memorySnapshots.slice(0, 100);
      }

      // Alert on significant memory increases
      if (memoryDelta > 1024 * 1024) { // 1MB increase
        console.warn('High memory usage detected:', {
          action: action.type,
          memoryDelta: (memoryDelta / 1024 / 1024).toFixed(2) + 'MB',
          totalMemory: (memoryAfter / 1024 / 1024).toFixed(2) + 'MB'
        });
      }
    }

    // Performance threshold checking
    if (PERFORMANCE_CONFIG.alertThresholds) {
      checkPerformanceThresholds(action.type, duration);
    }

    // Auto-optimization suggestions in development
    if (import.meta.env.DEV && duration > 100) {
      provideOptimizationSuggestions(action.type, duration);
    }

    return result;
  } catch (error) {
    // Log performance error
    console.error('Performance monitoring error:', {
      action: action.type,
      error: error instanceof Error ? error.message : String(error),
      duration: performance.now() - startTime
    });

    throw error;
  }
};

function checkPerformanceThresholds(actionType: string, duration: number): void {
  const threshold = PERFORMANCE_THRESHOLDS.find(t => 
    t.action === actionType || 
    (t.action.endsWith('*') && actionType.startsWith(t.action.slice(0, -1)))
  );

  if (!threshold) return;

  if (duration >= threshold.critical) {
    console.error(`Critical performance issue: ${actionType}`, {
      duration: `${duration.toFixed(2)}ms`,
      threshold: `${threshold.critical}ms`,
      suggestions: getOptimizationSuggestions(actionType)
    });

    // Dispatch performance alert action
    // Note: Dispatching from performance middleware is complex, logging instead
    console.log('Performance threshold exceeded:', {
      type: 'performance/CRITICAL_THRESHOLD_EXCEEDED',
      payload: {
        action: actionType,
        duration,
        threshold: threshold.critical,
        timestamp: Date.now()
      }
    });

    slowActionCount++;
  } else if (duration >= threshold.warning) {
    console.warn(`Performance warning: ${actionType}`, {
      duration: `${duration.toFixed(2)}ms`,
      threshold: `${threshold.warning}ms`
    });

    slowActionCount++;
  }
}

function provideOptimizationSuggestions(actionType: string, duration: number): void {
  const suggestions: string[] = getOptimizationSuggestions(actionType);

  if (suggestions.length > 0) {
    console.groupCollapsed(`⚡ Performance suggestions for ${actionType} (${duration.toFixed(2)}ms)`);
    suggestions.forEach(suggestion => console.log('•', suggestion));
    console.groupEnd();
  }
}

function getOptimizationSuggestions(actionType: string): string[] {
  const suggestions: string[] = [];

  if (actionType.includes('fetch') || actionType.includes('load')) {
    suggestions.push(
      'Consider implementing caching to reduce redundant requests',
      'Use React Query for intelligent data fetching and caching',
      'Implement pagination for large datasets',
      'Consider using web workers for heavy data processing'
    );
  }

  if (actionType.includes('update') || actionType.includes('save')) {
    suggestions.push(
      'Implement optimistic updates for better UX',
      'Use batched updates to reduce re-renders',
      'Consider debouncing rapid successive updates',
      'Implement proper error boundaries'
    );
  }

  if (actionType.includes('render') || actionType.includes('display')) {
    suggestions.push(
      'Consider code splitting and lazy loading',
      'Implement virtualization for large lists',
      'Use React.memo for expensive components',
      'Optimize bundle size with tree shaking'
    );
  }

  if (actionType.includes('search') || actionType.includes('filter')) {
    suggestions.push(
      'Implement debouncing for search inputs',
      'Use web workers for complex filtering operations',
      'Consider implementing search result caching',
      'Use efficient data structures (e.g., Maps, Sets)'
    );
  }

  return suggestions;
}

// Performance analytics and reporting
export const getPerformanceReport = (): string => {
  const recentData = performanceData.slice(0, 100);
  const avgDuration = recentData.reduce((sum, data) => sum + data.duration, 0) / recentData.length;
  const slowestActions = recentData
    .sort((a, b) => b.duration - a.duration)
    .slice(0, 5);

  const avgMemoryChange = memorySnapshots.length > 0
    ? memorySnapshots.reduce((sum, change) => sum + change, 0) / memorySnapshots.length
    : 0;

  return `
Performance Report
==================
Generated: ${new Date().toISOString()}
Total Actions Tracked: ${totalActions}
Average Duration: ${avgDuration.toFixed(2)}ms
Slow Actions: ${slowActionCount} (${((slowActionCount / totalActions) * 100).toFixed(1)}%)
Average Memory Change: ${(avgMemoryChange / 1024).toFixed(2)}KB

Top 5 Slowest Actions:
${slowestActions.map((action, index) => 
  `${index + 1}. ${action.action}: ${action.duration.toFixed(2)}ms`
).join('\n')}

Memory Usage Trend: ${avgMemoryChange > 0 ? 'Increasing' : avgMemoryChange < 0 ? 'Decreasing' : 'Stable'}
  `.trim();
};

export const getPerformanceData = (): PerformanceData[] => [...performanceData];
export const getMemorySnapshots = (): number[] => [...memorySnapshots];
export const getPerformanceMetrics = () => ({
  totalActions,
  slowActionCount,
  slowActionRate: (slowActionCount / totalActions) * 100,
  averageDuration: performanceData.length > 0 
    ? performanceData.reduce((sum, data) => sum + data.duration, 0) / performanceData.length 
    : 0,
  memoryTrend: memorySnapshots.length > 1 
    ? memorySnapshots[0] - memorySnapshots[memorySnapshots.length - 1] 
    : 0
});

// Performance optimization utilities
export const createPerformanceMonitor = (actionName: string) => {
  const startTime = performance.now();
  
  return {
    end: (additionalContext?: Record<string, any>) => {
      const duration = performance.now() - startTime;
      console.log(`Performance: ${actionName} took ${duration.toFixed(2)}ms`, additionalContext);
      return duration;
    }
  };
};

// Auto-export for debugging
if (import.meta.env.DEV) {
  (window as any).linkaPerformance = {
    getPerformanceReport,
    getPerformanceData,
    getMemorySnapshots,
    getPerformanceMetrics,
    createPerformanceMonitor
  };
}

export default performanceMiddleware;