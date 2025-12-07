/**
 * Error Middleware for Enterprise State Management
 * Centralized error handling, logging, and recovery for Redux actions
 */

import { Middleware } from '@reduxjs/toolkit';
import { SecureErrorHandler } from '../utils/securityUtils';

interface ErrorContext {
  action: string;
  timestamp: number;
  userId?: string;
  state?: any;
  metadata?: Record<string, any>;
}

interface ErrorAction {
  type: 'ERROR_OCCURRED' | 'ERROR_RESOLVED' | 'ERROR_RETRY' | 'ERROR_IGNORE';
  payload: {
    error: {
      message: string;
      code: string;
      timestamp: string;
      stack?: string;
    };
    context: ErrorContext;
    recoverable: boolean;
    retryCount?: number;
  };
}

// Error types that can be automatically recovered from
const RECOVERABLE_ERRORS = [
  'NETWORK_ERROR',
  'TIMEOUT_ERROR',
  'RATE_LIMIT_EXCEEDED',
  'TEMPORARILY_UNAVAILABLE'
];

// Errors that should be logged but not阻断 processing
const NON_BLOCKING_ERRORS = [
  'VALIDATION_WARNING',
  'DEPRECATED_FEATURE',
  'OPTIMISTIC_UPDATE_FAILED'
];

export const errorMiddleware: Middleware = (store) => (next) => (action) => {
  try {
    // Handle error actions
    if (action.type.startsWith('*/')) {
      return handleErrorAction(action, store);
    }

    // Wrap action processing in try-catch
    return next(action);
  } catch (error) {
    // Handle unexpected errors during action processing
    const errorContext: ErrorContext = {
      action: action.type,
      timestamp: Date.now(),
      state: store.getState(),
      metadata: {
        errorType: error?.constructor?.name,
        errorMessage: error instanceof Error ? error.message : String(error)
      }
    };

    // Log the error
    SecureErrorHandler.logSecurityEvent('MIDDLEWARE_ERROR', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      context: errorContext
    });

    // Dispatch error action
    const errorAction: ErrorAction = {
      type: 'ERROR_OCCURRED',
      payload: {
        error: SecureErrorHandler.createSecureError(error),
        context: errorContext,
        recoverable: isRecoverableError(error)
      }
    };

    store.dispatch(errorAction);

    // Don't re-throw the error to prevent app crashes
    return;
  }
};

function handleErrorAction(action: any, store: any) {
  const { type, payload } = action;
  const { error, context, recoverable, retryCount = 0 } = payload;

  switch (type) {
    case 'ERROR_OCCURRED':
      return handleErrorOccurred(error, context, recoverable, retryCount, store);
    
    case 'ERROR_RESOLVED':
      return handleErrorResolved(context, store);
    
    case 'ERROR_RETRY':
      return handleErrorRetry(context, retryCount, store);
    
    case 'ERROR_IGNORE':
      return handleErrorIgnore(context, store);
    
    default:
      return;
  }
}

function handleErrorOccurred(
  error: any,
  context: ErrorContext,
  recoverable: boolean,
  retryCount: number,
  store: any
) {
  // Log the error occurrence
  console.error('Redux Error:', {
    message: error.message,
    code: error.code,
    action: context.action,
    recoverable,
    retryCount
  });

  // Add to error history (could be stored in a separate slice)
  const errorHistory = store.getState().errors?.history || [];
  const newErrorEntry = {
    id: crypto.randomUUID(),
    error,
    context,
    timestamp: Date.now(),
    status: 'active'
  };

  // Store error in state (would need an errors slice for this)
  // store.dispatch(addErrorToHistory(newErrorEntry));

  // Auto-recovery for recoverable errors
  if (recoverable && retryCount < 3) {
    setTimeout(() => {
      store.dispatch({
        type: 'ERROR_RETRY',
        payload: {
          error,
          context,
          recoverable: true,
          retryCount: retryCount + 1
        }
      });
    }, Math.pow(2, retryCount) * 1000); // Exponential backoff
  }

  // Notify user for critical errors
  if (!recoverable && isCriticalError(error)) {
    store.dispatch({
      type: 'ui/addNotification',
      payload: {
        type: 'error',
        title: 'Application Error',
        message: 'An unexpected error occurred. Please try refreshing the page.',
        persistent: true
      }
    });
  }
}

function handleErrorResolved(context: ErrorContext, store: any) {
  // Update error status in history
  console.log('Error resolved:', context.action);
  
  // Could update error history slice here
  // store.dispatch(updateErrorStatus(errorId, 'resolved'));
}

function handleErrorRetry(context: ErrorContext, retryCount: number, store: any) {
  // Retry the original action
  console.log('Retrying action:', context.action, 'Attempt:', retryCount);
  
  // This would need to store the original action for retry
  // For now, just log the retry attempt
  SecureErrorHandler.logSecurityEvent('ACTION_RETRY', {
    originalAction: context.action,
    retryCount,
    timestamp: Date.now()
  });
}

function handleErrorIgnore(context: ErrorContext, store: any) {
  // Mark error as ignored
  console.log('Error ignored:', context.action);
  
  // Could update error history slice here
  // store.dispatch(updateErrorStatus(errorId, 'ignored'));
}

function isRecoverableError(error: any): boolean {
  if (!error || typeof error !== 'object') return false;
  
  const errorCode = error.code || error.name;
  return RECOVERABLE_ERRORS.includes(errorCode);
}

function isCriticalError(error: any): boolean {
  if (!error || typeof error !== 'object') return true;
  
  const errorCode = error.code || error.name;
  const criticalErrors = [
    'AUTHENTICATION_FAILED',
    'AUTHORIZATION_DENIED',
    'SESSION_EXPIRED',
    'SECURITY_VIOLATION'
  ];
  
  return criticalErrors.includes(errorCode);
}

// Action creators for error handling
export const createErrorAction = (
  error: Error,
  context: Omit<ErrorContext, 'timestamp'>
) => ({
  type: 'ERROR_OCCURRED',
  payload: {
    error: SecureErrorHandler.createSecureError(error),
    context: {
      ...context,
      timestamp: Date.now()
    },
    recoverable: isRecoverableError(error)
  }
});

export const createRetryAction = (context: ErrorContext) => ({
  type: 'ERROR_RETRY',
  payload: {
    error: { message: 'Manual retry requested', code: 'MANUAL_RETRY' },
    context,
    recoverable: true,
    retryCount: 0
  }
});

export const createResolveAction = (context: ErrorContext) => ({
  type: 'ERROR_RESOLVED',
  payload: {
    error: { message: 'Error resolved', code: 'RESOLVED' },
    context,
    recoverable: false
  }
});

export const createIgnoreAction = (context: ErrorContext) => ({
  type: 'ERROR_IGNORE',
  payload: {
    error: { message: 'Error ignored', code: 'IGNORED' },
    context,
    recoverable: false
  }
});

// Utility function to wrap async actions with error handling
export const withErrorHandling = async <T>(
  action: () => Promise<T>,
  context: Omit<ErrorContext, 'timestamp'>,
  store: any
): Promise<T | null> => {
  try {
    return await action();
  } catch (error) {
    store.dispatch(createErrorAction(error as Error, context));
    return null;
  }
};

export default errorMiddleware;