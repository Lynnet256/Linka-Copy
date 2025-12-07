/**
 * Security Middleware for Enterprise State Management
 * Provides security checks, validation, and protection for Redux actions
 */

import { Middleware } from '@reduxjs/toolkit';
import { XSSProtection, SecureErrorHandler, InputValidation } from '../utils/securityUtils';

// Security event types that should be monitored
const SENSITIVE_ACTIONS = [
  'auth/login',
  'auth/logout',
  'profile/updateProfile',
  'security/*',
  'device/*',
  'subscription/*'
];

// Actions that require authentication
const REQUIRES_AUTH = [
  'profile/*',
  'subscription/*',
  'notifications/*',
  'security/*',
  'device/*'
];

export const securityMiddleware: Middleware = (store) => (next) => (action: any) => {
  const state = store.getState();
  const isAuthenticated = state.auth?.isAuthenticated;
  
  // Security validation
  try {
    // Check for XSS in action payload
    if (action.payload && typeof action.payload === 'object') {
      const sanitizedPayload = XSSProtection.sanitizeFormInput(action.payload);
      if (sanitizedPayload !== action.payload) {
        SecureErrorHandler.logSecurityEvent('XSS_ATTEMPT_DETECTED', {
          action: action.type,
          originalPayload: action.payload,
          sanitizedPayload
        });
        // Log security event but don't block the action
      }
    }

    // Check authentication requirements
    if (REQUIRES_AUTH.some(pattern => matchesPattern(action.type, pattern))) {
      if (!isAuthenticated) {
        SecureErrorHandler.logSecurityEvent('UNAUTHORIZED_ACTION_ATTEMPT', {
          action: action.type,
          requiresAuth: true,
          userAuthenticated: false
        });
        
        // Block unauthorized actions
        return next({
          type: 'security/UNAUTHORIZED_ACCESS_ATTEMPT',
          payload: {
            originalAction: action.type,
            timestamp: Date.now(),
            blocked: true
          }
        });
      }
    }

    // Monitor sensitive actions
    if (SENSITIVE_ACTIONS.some(pattern => matchesPattern(action.type, pattern))) {
      SecureErrorHandler.logSecurityEvent('SENSITIVE_ACTION', {
        action: action.type,
        userId: state.auth?.user?.id,
        authenticated: isAuthenticated,
        timestamp: Date.now()
      });
    }

    // Validate action structure
    if (!action.type || typeof action.type !== 'string') {
      throw new Error('Invalid action structure: missing or invalid type');
    }

    // Additional security checks based on action type
    switch (action.type) {
      case 'auth/login':
        validateLoginAction(action);
        break;
      case 'auth/register':
        validateRegisterAction(action);
        break;
      case 'profile/updateProfile':
        validateProfileUpdateAction(action);
        break;
    }

  } catch (error) {
    SecureErrorHandler.handleSecurityError(error);
    
    // Return error action but don't crash the app
    return next({
      type: 'security/VALIDATION_ERROR',
      payload: {
        error: SecureErrorHandler.createSecureError(error),
        originalAction: action.type,
        timestamp: Date.now()
      }
    });
  }

  return next(action);
};

// Helper function to match action patterns
function matchesPattern(actionType: string, pattern: string): boolean {
  if (pattern === actionType) return true;
  if (pattern.endsWith('/*')) {
    const prefix = pattern.slice(0, -2);
    return actionType.startsWith(prefix + '/');
  }
  return false;
}

// Action validation functions
function validateLoginAction(action: any) {
  if (!action.payload?.email || !action.payload?.password) {
    throw new Error('Login action missing required credentials');
  }
  
  if (!InputValidation.isValidEmail(action.payload.email)) {
    throw new Error('Invalid email format in login action');
  }
}

function validateRegisterAction(action: any) {
  const required = ['email', 'password', 'firstName', 'lastName'];
  for (const field of required) {
    if (!action.payload?.[field]) {
      throw new Error(`Registration missing required field: ${field}`);
    }
  }
}

function validateProfileUpdateAction(action: any) {
  if (!action.payload || typeof action.payload !== 'object') {
    throw new Error('Profile update action missing valid payload');
  }
  
  // Sanitize profile data
  const sanitizedData = XSSProtection.sanitizeFormInput(action.payload);
  action.payload = sanitizedData;
}

// Action creator with security wrapper
export function createSecureAction<T extends { type: string; payload?: any }>(
  action: T,
  options: {
    requiresAuth?: boolean;
    sensitive?: boolean;
    validate?: (payload: any) => void;
  } = {}
): T {
  const securedAction = { ...action };
  
  if (options.validate && action.payload) {
    try {
      options.validate(action.payload);
    } catch (error) {
      throw new Error(`Action validation failed: ${error}`);
    }
  }
  
  // Add security metadata
  if (options.sensitive) {
    securedAction.payload = {
      ...action.payload,
      _security: {
        sensitive: true,
        timestamp: Date.now(),
        validated: true
      }
    };
  }
  
  return securedAction;
}

export default securityMiddleware;