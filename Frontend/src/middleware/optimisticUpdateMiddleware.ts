/**
 * Optimistic Update Middleware for Enterprise State Management
 * Provides optimistic UI updates with automatic rollback capabilities
 */

import { Middleware } from '@reduxjs/toolkit';

interface OptimisticConfig {
  enableOptimisticUI: boolean;
  rollbackTimeout: number;
  retryAttempts: number;
  batchUpdates: boolean;
}

interface OptimisticUpdate {
  id: string;
  action: any;
  rollbackData: any;
  timestamp: number;
  status: 'pending' | 'success' | 'failed' | 'rolled-back';
  retryCount: number;
}

interface BatchUpdate {
  id: string;
  updates: OptimisticUpdate[];
  timestamp: number;
  status: 'pending' | 'success' | 'failed';
}

// Optimistic update storage
let optimisticUpdates = new Map<string, OptimisticUpdate>();
let batchUpdates = new Map<string, BatchUpdate>();
let updateHistory: OptimisticUpdate[] = [];

const OPTIMISTIC_CONFIG: OptimisticConfig = {
  enableOptimisticUI: true,
  rollbackTimeout: 5000, // 5 seconds
  retryAttempts: 3,
  batchUpdates: true
};

// Actions eligible for optimistic updates
const OPTIMISTIC_ACTIONS = [
  'profile/updateProfile',
  'profile/updateAvatar',
  'notification/markRead',
  'notification/markAllRead',
  'ui/toggleSidebar',
  'ui/setTheme',
  'listing/favoriteListing',
  'listing/unfavoriteListing'
];

export const optimisticUpdateMiddleware: Middleware = (store) => (next) => (action: any) => {
  // Check if this action supports optimistic updates
  if (!shouldUseOptimisticUpdate(action)) {
    return next(action);
  }

  const optimisticId = generateOptimisticId(action);
  
  try {
    // Capture current state before the update
    const stateBefore = store.getState();
    const rollbackData = captureRollbackData(action, stateBefore);

    // Create optimistic update record
    const optimisticUpdate: OptimisticUpdate = {
      id: optimisticId,
      action,
      rollbackData,
      timestamp: Date.now(),
      status: 'pending',
      retryCount: 0
    };

    optimisticUpdates.set(optimisticId, optimisticUpdate);
    updateHistory.unshift(optimisticUpdate);

    // Trim history to prevent memory issues
    if (updateHistory.length > 200) {
      updateHistory = updateHistory.slice(0, 200);
    }

    // Process the action
    const result = next(action);

    // Set up timeout for rollback if needed
    setTimeout(() => {
      if (optimisticUpdate.status === 'pending') {
        console.warn('Optimistic update timeout, rolling back:', action.type);
        rollbackOptimisticUpdate(optimisticId, store);
      }
    }, OPTIMISTIC_CONFIG.rollbackTimeout);

    // If this is part of a batch, handle accordingly
    if (action._batchId) {
      handleBatchOptimisticUpdate(action._batchId, optimisticUpdate, store);
    }

    return result;

  } catch (error) {
    console.error('Optimistic update failed:', {
      actionType: action.type,
      optimisticId,
      error: error instanceof Error ? error.message : String(error)
    });

    // Rollback immediately on error
    rollbackOptimisticUpdate(optimisticId, store);
    throw error;
  }
};

function shouldUseOptimisticUpdate(action: any): boolean {
  if (!OPTIMISTIC_CONFIG.enableOptimisticUI) return false;
  
  // Check if action is in the optimistic actions list
  const isOptimisticAction = OPTIMISTIC_ACTIONS.some(pattern => 
    pattern === action.type || 
    (pattern.endsWith('/*') && action.type.startsWith(pattern.slice(0, -2) + '/'))
  );

  // Check if action explicitly requests optimistic update
  const explicitlyOptimistic = action.payload?._optimistic === true;

  // Check if action has rollback data
  const hasRollbackData = !!action.payload?._rollbackData;

  return isOptimisticAction || explicitlyOptimistic || hasRollbackData;
}

function generateOptimisticId(action: any): string {
  return `optimistic-${action.type}-${crypto.randomUUID()}`;
}

function captureRollbackData(action: any, state: any): any {
  // Extract relevant state that might need to be rolled back
  const rollbackData: any = {};

  // Rollback data for specific action types
  if (action.type.startsWith('profile/')) {
    rollbackData.profile = { ...state.profile };
  } else if (action.type.startsWith('ui/')) {
    rollbackData.ui = { ...state.ui };
  } else if (action.type.startsWith('notification/')) {
    rollbackData.notifications = { ...state.notifications };
  } else if (action.type.startsWith('listing/')) {
    rollbackData.listings = { ...state.listings };
  }

  // Include custom rollback data if provided
  if (action.payload?._rollbackData) {
    rollbackData.custom = action.payload._rollbackData;
  }

  return rollbackData;
}

function rollbackOptimisticUpdate(optimisticId: string, store: any): void {
  const optimisticUpdate = optimisticUpdates.get(optimisticId);
  if (!optimisticUpdate) return;

  try {
    const state = store.getState();
    
    // Apply rollback data
    if (optimisticUpdate.rollbackData.profile) {
      store.dispatch({
        type: 'profile/rollback',
        payload: optimisticUpdate.rollbackData.profile
      });
    }

    if (optimisticUpdate.rollbackData.ui) {
      store.dispatch({
        type: 'ui/rollback',
        payload: optimisticUpdate.rollbackData.ui
      });
    }

    if (optimisticUpdate.rollbackData.notifications) {
      store.dispatch({
        type: 'notifications/rollback',
        payload: optimisticUpdate.rollbackData.notifications
      });
    }

    if (optimisticUpdate.rollbackData.custom) {
      store.dispatch({
        type: 'custom/rollback',
        payload: optimisticUpdate.rollbackData.custom
      });
    }

    // Update status
    optimisticUpdate.status = 'rolled-back';
    
    console.log('Optimistic update rolled back:', {
      actionType: optimisticUpdate.action.type,
      optimisticId,
      timestamp: optimisticUpdate.timestamp
    });

  } catch (error) {
    console.error('Failed to rollback optimistic update:', {
      optimisticId,
      error: error instanceof Error ? error.message : String(error)
    });
  }
}

function handleBatchOptimisticUpdate(batchId: string, update: OptimisticUpdate, store: any): void {
  let batch = batchUpdates.get(batchId);
  
  if (!batch) {
    batch = {
      id: batchId,
      updates: [],
      timestamp: Date.now(),
      status: 'pending'
    };
    batchUpdates.set(batchId, batch);
  }

  batch.updates.push(update);

  // Check if batch is complete (this would be determined by your batch logic)
  if (batch.updates.length >= (batch as any).expectedCount) {
    // Process batch completion logic here
    console.log('Batch optimistic update complete:', {
      batchId,
      updateCount: batch.updates.length
    });
  }
}

// Utility functions for creating optimistic updates
export const createOptimisticUpdate = <T>(
  action: any,
  rollbackData: T,
  options: {
    timeout?: number;
    retryAttempts?: number;
    batchId?: string;
  } = {}
) => {
  const optimisticAction = {
    ...action,
    payload: {
      ...action.payload,
      _optimistic: true,
      _rollbackData: rollbackData,
      _timeout: options.timeout || OPTIMISTIC_CONFIG.rollbackTimeout,
      _batchId: options.batchId
    }
  };

  return optimisticAction;
};

export const createBatchOptimisticUpdate = (updates: any[], batchId?: string) => {
  const id = batchId || `batch-${crypto.randomUUID()}`;
  
  return {
    type: 'optimistic/batch-start',
    payload: {
      batchId: id,
      updates: updates.map(update => ({
        ...update,
        _batchId: id
      })),
      timestamp: Date.now()
    }
  };
};

// Status tracking and monitoring
export const getOptimisticUpdates = (): OptimisticUpdate[] => 
  Array.from(optimisticUpdates.values());

export const getBatchUpdates = (): BatchUpdate[] => 
  Array.from(batchUpdates.values());

export const getUpdateHistory = (): OptimisticUpdate[] => 
  [...updateHistory];

export const getOptimisticStats = () => {
  const total = updateHistory.length;
  const successful = updateHistory.filter(u => u.status === 'success').length;
  const failed = updateHistory.filter(u => u.status === 'failed').length;
  const rolledBack = updateHistory.filter(u => u.status === 'rolled-back').length;
  const pending = updateHistory.filter(u => u.status === 'pending').length;

  return {
    total,
    successful,
    failed,
    rolledBack,
    pending,
    successRate: total > 0 ? (successful / total) * 100 : 0,
    rollbackRate: total > 0 ? (rolledBack / total) * 100 : 0
  };
};

export const clearOptimisticUpdates = (): void => {
  optimisticUpdates.clear();
  batchUpdates.clear();
};

export const retryOptimisticUpdate = (optimisticId: string, store: any): void => {
  const update = optimisticUpdates.get(optimisticId);
  if (!update || update.retryCount >= OPTIMISTIC_CONFIG.retryAttempts) {
    console.warn('Cannot retry optimistic update:', {
      optimisticId,
      retryCount: update?.retryCount || 0,
      maxRetries: OPTIMISTIC_CONFIG.retryAttempts
    });
    return;
  }

  update.retryCount++;
  update.status = 'pending';
  
  // Retry the original action
  store.dispatch(update.action);
  
  console.log('Retrying optimistic update:', {
    actionType: update.action.type,
    optimisticId,
    retryCount: update.retryCount
  });
};

// Auto-export for debugging in development
if (import.meta.env.DEV) {
  (window as any).linkaOptimistic = {
    getOptimisticUpdates,
    getBatchUpdates,
    getUpdateHistory,
    getOptimisticStats,
    createOptimisticUpdate,
    createBatchOptimisticUpdate,
    retryOptimisticUpdate,
    clearOptimisticUpdates
  };
}

export default optimisticUpdateMiddleware;