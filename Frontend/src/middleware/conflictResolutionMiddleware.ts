/**
 * Conflict Resolution Middleware for Enterprise State Management
 * Handles concurrent updates, optimistic updates, and conflict resolution
 */

import { Middleware } from '@reduxjs/toolkit';

interface ConflictResolutionConfig {
  enableOptimisticUpdates: boolean;
  conflictResolutionStrategy: 'last-write-wins' | 'manual-merge' | 'version-conflict';
  maxRetries: number;
  timeout: number;
}

interface PendingUpdate {
  id: string;
  action: any;
  timestamp: number;
  version: number;
  optimistic: boolean;
  retryCount: number;
}

interface ConflictInfo {
  actionId: string;
  conflictType: 'version-mismatch' | 'concurrent-update' | 'network-error';
  localData: any;
  serverData: any;
  resolution: 'accept-server' | 'accept-local' | 'merge' | 'manual';
  timestamp: number;
}

// In-memory tracking for pending updates
let pendingUpdates = new Map<string, PendingUpdate>();
let updateVersions = new Map<string, number>();
let conflictHistory: ConflictInfo[] = [];

const CONFLICT_CONFIG: ConflictResolutionConfig = {
  enableOptimisticUpdates: true,
  conflictResolutionStrategy: 'version-conflict',
  maxRetries: 3,
  timeout: 10000 // 10 seconds
};

// Actions that can have conflicts
const CONFLICT_PRONE_ACTIONS = [
  'profile/updateProfile',
  'profile/updateAvatar',
  'listing/updateListing',
  'subscription/updateSubscription',
  'notification/markRead',
  'device/updateDevice'
];

export const conflictResolutionMiddleware: Middleware = (store) => (next) => (action: any) => {
  // Skip if not a conflict-prone action
  if (!isConflictProneAction(action.type)) {
    return next(action);
  }

  const updateId = generateUpdateId(action);
  const currentVersion = getCurrentVersion(action.type);

  try {
    // Check for existing pending update
    const existingPending = pendingUpdates.get(updateId);
    if (existingPending) {
      console.warn('Duplicate action detected:', {
        actionType: action.type,
        updateId,
        existingTimestamp: existingPending.timestamp
      });
      
      // Update existing pending action instead of creating duplicate
      existingPending.retryCount++;
      return next(action);
    }

    // Create pending update entry
    const pendingUpdate: PendingUpdate = {
      id: updateId,
      action,
      timestamp: Date.now(),
      version: currentVersion,
      optimistic: CONFLICT_CONFIG.enableOptimisticUpdates,
      retryCount: 0
    };

    pendingUpdates.set(updateId, pendingUpdate);

    // Process the action
    const result = next(action);

    // If optimistic update, mark as resolved after a delay
    if (pendingUpdate.optimistic) {
      setTimeout(() => {
        // In a real app, this would verify the server state
        resolveOptimisticUpdate(updateId, store);
      }, CONFLICT_CONFIG.timeout);
    }

    return result;

  } catch (error) {
    // Handle action processing error
    handleActionError(updateId, error, action, store);
    throw error;
  }
};

function isConflictProneAction(actionType: string): boolean {
  return CONFLICT_PRONE_ACTIONS.some(pattern => 
    pattern === actionType || 
    (pattern.endsWith('/*') && actionType.startsWith(pattern.slice(0, -2) + '/'))
  );
}

function generateUpdateId(action: any): string {
  return `${action.type}-${crypto.randomUUID()}`;
}

function getCurrentVersion(actionType: string): number {
  const current = updateVersions.get(actionType) || 0;
  const next = current + 1;
  updateVersions.set(actionType, next);
  return next;
}

function resolveOptimisticUpdate(updateId: string, store: any): void {
  const pending = pendingUpdates.get(updateId);
  if (!pending) return;

  try {
    // In a real app, fetch current server state and compare
    // For now, we'll assume optimistic updates succeed
    console.log('Resolving optimistic update:', {
      action: pending.action.type,
      updateId,
      version: pending.version
    });

    // Clean up pending update
    pendingUpdates.delete(updateId);

    // Dispatch success action if needed
    if (pending.action.type.includes('update')) {
      store.dispatch({
        type: `${pending.action.type}/optimistic-resolved`,
        payload: {
          updateId,
          version: pending.version,
          timestamp: Date.now()
        }
      });
    }

  } catch (error) {
    console.error('Failed to resolve optimistic update:', {
      updateId,
      error: error instanceof Error ? error.message : String(error)
    });

    // Rollback optimistic update
    rollbackOptimisticUpdate(pending, store);
    pendingUpdates.delete(updateId);
  }
}

function rollbackOptimisticUpdate(pending: PendingUpdate, store: any): void {
  console.log('Rolling back optimistic update:', pending.action.type);

  // Dispatch rollback action
  store.dispatch({
    type: `${pending.action.type}/rollback`,
    payload: {
      originalAction: pending.action,
      updateId: pending.id,
      version: pending.version,
      timestamp: Date.now()
    }
  });
}

function handleActionError(updateId: string, error: any, action: any, store: any): void {
  console.error('Action processing error:', {
    actionType: action.type,
    updateId,
    error: error instanceof Error ? error.message : String(error)
  });

  // Mark update as failed
  const pending = pendingUpdates.get(updateId);
  if (pending) {
    pending.retryCount++;
    
    if (pending.retryCount < CONFLICT_CONFIG.maxRetries) {
      // Retry the action
      setTimeout(() => {
        console.log('Retrying failed action:', action.type);
        store.dispatch(action);
      }, Math.pow(2, pending.retryCount) * 1000); // Exponential backoff
    } else {
      // Max retries exceeded, cleanup
      pendingUpdates.delete(updateId);
      
      store.dispatch({
        type: 'conflict/max-retries-exceeded',
        payload: {
          actionType: action.type,
          updateId,
          retryCount: pending.retryCount,
          timestamp: Date.now()
        }
      });
    }
  }
}

// Conflict resolution utilities
export const resolveConflict = (
  actionType: string,
  localData: any,
  serverData: any,
  strategy: 'accept-server' | 'accept-local' | 'merge' | 'manual' = 'accept-server'
) => {
  const conflictInfo: ConflictInfo = {
    actionId: crypto.randomUUID(),
    conflictType: 'version-mismatch',
    localData,
    serverData,
    resolution: strategy,
    timestamp: Date.now()
  };

  conflictHistory.unshift(conflictInfo);
  
  // Keep only last 100 conflicts
  if (conflictHistory.length > 100) {
    conflictHistory = conflictHistory.slice(0, 100);
  }

  console.log('Conflict resolved:', {
    actionType,
    strategy,
    conflictId: conflictInfo.actionId
  });

  return conflictInfo;
};

export const getPendingUpdates = (): PendingUpdate[] => 
  Array.from(pendingUpdates.values());

export const getConflictHistory = (): ConflictInfo[] => 
  [...conflictHistory];

export const clearPendingUpdates = (): void => {
  pendingUpdates.clear();
};

export const clearConflictHistory = (): void => {
  conflictHistory = [];
};

export const createOptimisticUpdate = <T>(
  action: any,
  optimisticData: T,
  rollbackData: T
) => {
  return {
    ...action,
    payload: {
      ...action.payload,
      _optimistic: {
        enabled: true,
        optimisticData,
        rollbackData,
        timestamp: Date.now()
      }
    }
  };
};

// Advanced conflict detection
export const detectConcurrentUpdates = (actionType: string, data: any): boolean => {
  // Check if there are other pending updates for the same resource
  const concurrentUpdates = Array.from(pendingUpdates.values())
    .filter(update => 
      update.action.type === actionType && 
      update.id !== generateUpdateId({ type: actionType }) &&
      (Date.now() - update.timestamp) < CONFLICT_CONFIG.timeout
    );

  return concurrentUpdates.length > 0;
};

// Auto-export for debugging in development
if (import.meta.env.DEV) {
  (window as any).linkaConflicts = {
    getPendingUpdates,
    getConflictHistory,
    resolveConflict,
    clearPendingUpdates,
    clearConflictHistory,
    createOptimisticUpdate,
    detectConcurrentUpdates
  };
}

export default conflictResolutionMiddleware;