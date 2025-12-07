/**
 * Logging Middleware for Enterprise State Management
 * Comprehensive action logging, performance tracking, and analytics
 */

import { Middleware } from '@reduxjs/toolkit';

interface LogEntry {
  id: string;
  timestamp: number;
  actionType: string;
  action: any;
  stateBefore: any;
  stateAfter: any;
  duration: number;
  userId?: string;
  sessionId: string;
  metadata?: Record<string, any>;
}

interface PerformanceMetrics {
  action: string;
  duration: number;
  timestamp: number;
  memoryUsage?: number;
  componentRenderTime?: number;
}

// Session tracking
let currentSessionId = crypto.randomUUID();
let actionLog: LogEntry[] = [];
let performanceMetrics: PerformanceMetrics[] = [];

// Configuration
const LOGGING_CONFIG = {
  enabled: import.meta.env.DEV || import.meta.env.VITE_ENABLE_LOGGING === 'true',
  maxLogEntries: 1000,
  performanceTracking: true,
  memoryTracking: import.meta.env.PROD,
  sensitiveActions: [
    'auth/login',
    'auth/register',
    'profile/updateProfile',
    'security/*',
    'payment/*'
  ]
};

export const loggingMiddleware: Middleware = (store) => (next) => (action: any) => {
  if (!LOGGING_CONFIG.enabled) {
    return next(action);
  }

  const startTime = performance.now();
  const stateBefore = store.getState();
  
  // Create log entry
  const logEntry: LogEntry = {
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    actionType: action.type,
    action: sanitizeAction(action),
    stateBefore: sanitizeState(stateBefore),
    stateAfter: null, // Will be set after action processing
    duration: 0,
    userId: stateBefore.auth?.user?.id,
    sessionId: currentSessionId,
    metadata: {
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestampISO: new Date().toISOString()
    }
  };

  try {
    // Process the action
    const result = next(action);
    const endTime = performance.now();
    
    // Complete the log entry
    const stateAfter = store.getState();
    logEntry.stateAfter = sanitizeState(stateAfter);
    logEntry.duration = endTime - startTime;
    
    // Add to log
    actionLog.unshift(logEntry);
    
    // Trim log if too long
    if (actionLog.length > LOGGING_CONFIG.maxLogEntries) {
      actionLog = actionLog.slice(0, LOGGING_CONFIG.maxLogEntries);
    }

    // Performance tracking
    if (LOGGING_CONFIG.performanceTracking) {
      const metrics: PerformanceMetrics = {
        action: action.type,
        duration: logEntry.duration,
        timestamp: Date.now()
      };

      if (LOGGING_CONFIG.memoryTracking && performance.memory) {
        metrics.memoryUsage = performance.memory.usedJSHeapSize;
      }

      performanceMetrics.unshift(metrics);
      
      // Keep only last 100 metrics
      if (performanceMetrics.length > 100) {
        performanceMetrics = performanceMetrics.slice(0, 100);
      }
    }

    // Real-time performance monitoring
    if (logEntry.duration > 100) {
      console.warn(`Slow action detected: ${action.type}`, {
        duration: logEntry.duration.toFixed(2) + 'ms',
        action: action.type
      });
    }

    // Log sensitive actions
    if (isSensitiveAction(action.type)) {
      console.log('Sensitive action logged:', {
        action: action.type,
        userId: logEntry.userId,
        sessionId: currentSessionId,
        timestamp: new Date().toISOString()
      });
    }

    return result;
  } catch (error) {
    // Log the error
    console.error('Action processing error:', {
      action: action.type,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString()
    });

    // Add error to log
    logEntry.stateAfter = { error: true };
    logEntry.duration = performance.now() - startTime;
    actionLog.unshift(logEntry);

    throw error;
  }
};

// Helper functions
function sanitizeAction(action: any): any {
  if (!action || typeof action !== 'object') return action;

  const sanitized = { ...action };
  
  // Remove sensitive data
  if (sanitized.payload) {
    const payload = { ...sanitized.payload };
    
    // Remove sensitive fields
    const sensitiveFields = ['password', 'token', 'secret', 'key', 'creditCard', 'ssn'];
    sensitiveFields.forEach(field => {
      if (payload[field]) {
        payload[field] = '[REDACTED]';
      }
    });
    
    sanitized.payload = payload;
  }

  return sanitized;
}

function sanitizeState(state: any): any {
  if (!state || typeof state !== 'object') return state;

  const sanitized = { ...state };
  
  // Remove sensitive state fields
  if (sanitized.auth) {
    const auth = { ...sanitized.auth };
    if (auth.token) auth.token = '[REDACTED]';
    if (auth.user?.password) auth.user.password = '[REDACTED]';
    sanitized.auth = auth;
  }

  if (sanitized.security) {
    sanitized.security = { ...sanitized.security };
    // Don't log security-sensitive state
    const securitySensitive = ['sessionData', 'encryptionKeys', 'apiKeys'];
    securitySensitive.forEach(field => {
      if (sanitized.security[field]) {
        sanitized.security[field] = '[REDACTED]';
      }
    });
  }

  return sanitized;
}

function isSensitiveAction(actionType: string): boolean {
  return LOGGING_CONFIG.sensitiveActions.some(pattern => 
    pattern === actionType || (pattern.endsWith('/*') && actionType.startsWith(pattern.slice(0, -2) + '/'))
  );
}

// Export logging utilities
export const getActionLogs = (): LogEntry[] => [...actionLog];
export const getPerformanceMetrics = (): PerformanceMetrics[] => [...performanceMetrics];
export const getSessionId = (): string => currentSessionId;
export const generateSessionReport = (): string => {
  const sessionLogs = actionLog.filter(log => log.sessionId === currentSessionId);
  const avgDuration = sessionLogs.reduce((sum, log) => sum + log.duration, 0) / sessionLogs.length;
  const slowActions = sessionLogs.filter(log => log.duration > 100);
  
  return `
Session Report - ${currentSessionId}
Generated: ${new Date().toISOString()}
Total Actions: ${sessionLogs.length}
Average Duration: ${avgDuration.toFixed(2)}ms
Slow Actions: ${slowActions.length}
Memory Usage: ${performance.memory ? `${(performance.memory.usedJSHeapSize / 1024 / 1024).toFixed(2)}MB` : 'N/A'}
  `.trim();
};

// Clear logs (useful for testing)
export const clearLogs = (): void => {
  actionLog = [];
  performanceMetrics = [];
};

// Auto-export for debugging in development
if (import.meta.env.DEV) {
  (window as any).linkaLogs = {
    getActionLogs,
    getPerformanceMetrics,
    getSessionId,
    generateSessionReport,
    clearLogs
  };
}

export default loggingMiddleware;