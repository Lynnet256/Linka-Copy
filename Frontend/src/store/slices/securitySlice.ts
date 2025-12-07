/**
 * Security Slice for Enterprise State Management
 * Handles security settings, two-factor authentication, login sessions, and security events
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface SecurityState {
  // Authentication security
  twoFactorEnabled: boolean;
  twoFactorMethod: 'sms' | 'email' | 'totp' | null;
  backupCodes: string[];
  trustedDevices: TrustedDevice[];
  
  // Session management
  activeSessions: SecuritySession[];
  currentSessionId: string | null;
  lastLogin: {
    timestamp: number;
    location?: string;
    deviceInfo?: string;
  };
  
  // Security settings
  passwordPolicy: PasswordPolicy;
  securityEvents: SecurityEvent[];
  failedLoginAttempts: number;
  accountLockoutUntil: number | null;
  
  // Permissions and access control
  permissions: string[];
  roles: string[];
  resourceAccess: ResourceAccess[];
  
  // Security monitoring
  threatLevel: 'low' | 'medium' | 'high' | 'critical';
  securityScore: number;
  lastSecurityScan: number | null;
  
  // Loading and error states
  isLoading: boolean;
  error: string | null;
}

interface TrustedDevice {
  id: string;
  deviceId: string;
  deviceName: string;
  browserInfo: string;
  ipAddress: string;
  location?: string;
  lastUsed: number;
  isCurrentDevice: boolean;
  verified: boolean;
}

interface SecuritySession {
  id: string;
  sessionToken: string;
  deviceInfo: string;
  ipAddress: string;
  location?: string;
  userAgent: string;
  startedAt: number;
  lastActivity: number;
  expiresAt: number;
  isActive: boolean;
}

interface PasswordPolicy {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
  preventReuse: number;
  maxAge: number; // days
}

interface SecurityEvent {
  id: string;
  type: 'login' | 'logout' | 'failed_login' | 'password_change' | '2fa_enabled' | '2fa_disabled' | 'suspicious_activity' | 'permission_change';
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: number;
  description: string;
  ipAddress?: string;
  location?: string;
  deviceInfo?: string;
  resolved: boolean;
  metadata?: Record<string, any>;
}

interface ResourceAccess {
  resource: string;
  permissions: string[];
  grantedAt: number;
  expiresAt?: number;
  conditions?: string[];
}

const initialState: SecurityState = {
  // Authentication security
  twoFactorEnabled: false,
  twoFactorMethod: null,
  backupCodes: [],
  trustedDevices: [],
  
  // Session management
  activeSessions: [],
  currentSessionId: null,
  lastLogin: {
    timestamp: 0,
  },
  
  // Security settings
  passwordPolicy: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    preventReuse: 5,
    maxAge: 90,
  },
  securityEvents: [],
  failedLoginAttempts: 0,
  accountLockoutUntil: null,
  
  // Permissions and access control
  permissions: [],
  roles: [],
  resourceAccess: [],
  
  // Security monitoring
  threatLevel: 'low',
  securityScore: 100,
  lastSecurityScan: null,
  
  // Loading and error states
  isLoading: false,
  error: null,
};

const securitySlice = createSlice({
  name: 'security',
  initialState,
  reducers: {
    // Two-factor authentication
    setTwoFactorEnabled: (state, action: PayloadAction<boolean>) => {
      state.twoFactorEnabled = action.payload;
    },
    
    setTwoFactorMethod: (state, action: PayloadAction<'sms' | 'email' | 'totp' | null>) => {
      state.twoFactorMethod = action.payload;
    },
    
    setBackupCodes: (state, action: PayloadAction<string[]>) => {
      state.backupCodes = action.payload;
    },
    
    // Trusted devices
    addTrustedDevice: (state, action: PayloadAction<Omit<TrustedDevice, 'id'>>) => {
      const device: TrustedDevice = {
        ...action.payload,
        id: crypto.randomUUID(),
      };
      state.trustedDevices.unshift(device);
      
      // Keep only latest 10 devices
      if (state.trustedDevices.length > 10) {
        state.trustedDevices = state.trustedDevices.slice(0, 10);
      }
    },
    
    removeTrustedDevice: (state, action: PayloadAction<string>) => {
      state.trustedDevices = state.trustedDevices.filter(d => d.id !== action.payload);
    },
    
    updateTrustedDevice: (state, action: PayloadAction<{ id: string; updates: Partial<TrustedDevice> }>) => {
      const device = state.trustedDevices.find(d => d.id === action.payload.id);
      if (device) {
        Object.assign(device, action.payload.updates);
      }
    },
    
    // Session management
    addSecuritySession: (state, action: PayloadAction<Omit<SecuritySession, 'id'>>) => {
      const session: SecuritySession = {
        ...action.payload,
        id: crypto.randomUUID(),
      };
      state.activeSessions.unshift(session);
      
      // Keep only latest 5 sessions
      if (state.activeSessions.length > 5) {
        state.activeSessions = state.activeSessions.slice(0, 5);
      }
    },
    
    removeSecuritySession: (state, action: PayloadAction<string>) => {
      state.activeSessions = state.activeSessions.filter(s => s.id !== action.payload);
    },
    
    setCurrentSessionId: (state, action: PayloadAction<string | null>) => {
      state.currentSessionId = action.payload;
    },
    
    updateSessionActivity: (state, action: PayloadAction<{ sessionId: string; timestamp: number }>) => {
      const session = state.activeSessions.find(s => s.id === action.payload.sessionId);
      if (session) {
        session.lastActivity = action.payload.timestamp;
      }
    },
    
    // Last login tracking
    setLastLogin: (state, action: PayloadAction<{ timestamp: number; location?: string; deviceInfo?: string }>) => {
      state.lastLogin = action.payload;
    },
    
    // Security events
    addSecurityEvent: (state, action: PayloadAction<Omit<SecurityEvent, 'id' | 'timestamp' | 'resolved'>>) => {
      const event: SecurityEvent = {
        ...action.payload,
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        resolved: false,
      };
      state.securityEvents.unshift(event);
      
      // Keep only latest 100 events
      if (state.securityEvents.length > 100) {
        state.securityEvents = state.securityEvents.slice(0, 100);
      }
    },
    
    resolveSecurityEvent: (state, action: PayloadAction<string>) => {
      const event = state.securityEvents.find(e => e.id === action.payload);
      if (event) {
        event.resolved = true;
      }
    },
    
    clearSecurityEvents: (state) => {
      state.securityEvents = [];
    },
    
    // Failed login attempts
    incrementFailedLoginAttempts: (state) => {
      state.failedLoginAttempts += 1;
      
      // Lock account after 5 failed attempts
      if (state.failedLoginAttempts >= 5) {
        state.accountLockoutUntil = Date.now() + (30 * 60 * 1000); // 30 minutes
      }
    },
    
    resetFailedLoginAttempts: (state) => {
      state.failedLoginAttempts = 0;
      state.accountLockoutUntil = null;
    },
    
    // Permissions and roles
    setPermissions: (state, action: PayloadAction<string[]>) => {
      state.permissions = action.payload;
    },
    
    addPermission: (state, action: PayloadAction<string>) => {
      if (!state.permissions.includes(action.payload)) {
        state.permissions.push(action.payload);
      }
    },
    
    removePermission: (state, action: PayloadAction<string>) => {
      state.permissions = state.permissions.filter(p => p !== action.payload);
    },
    
    setRoles: (state, action: PayloadAction<string[]>) => {
      state.roles = action.payload;
    },
    
    // Resource access
    setResourceAccess: (state, action: PayloadAction<ResourceAccess[]>) => {
      state.resourceAccess = action.payload;
    },
    
    addResourceAccess: (state, action: PayloadAction<ResourceAccess>) => {
      state.resourceAccess.push(action.payload);
    },
    
    removeResourceAccess: (state, action: PayloadAction<string>) => {
      state.resourceAccess = state.resourceAccess.filter(r => r.resource !== action.payload);
    },
    
    // Security monitoring
    setThreatLevel: (state, action: PayloadAction<'low' | 'medium' | 'high' | 'critical'>) => {
      state.threatLevel = action.payload;
    },
    
    setSecurityScore: (state, action: PayloadAction<number>) => {
      state.securityScore = Math.max(0, Math.min(100, action.payload));
    },
    
    setLastSecurityScan: (state, action: PayloadAction<number>) => {
      state.lastSecurityScan = action.payload;
    },
    
    // Password policy
    updatePasswordPolicy: (state, action: PayloadAction<Partial<PasswordPolicy>>) => {
      state.passwordPolicy = { ...state.passwordPolicy, ...action.payload };
    },
    
    // Loading and error states
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    
    // Utility actions
    resetSecurityState: (state) => {
      return {
        ...initialState,
        // Preserve some persistent data
        passwordPolicy: state.passwordPolicy,
      };
    },
  },
});

export const {
  // Two-factor authentication
  setTwoFactorEnabled,
  setTwoFactorMethod,
  setBackupCodes,
  
  // Trusted devices
  addTrustedDevice,
  removeTrustedDevice,
  updateTrustedDevice,
  
  // Session management
  addSecuritySession,
  removeSecuritySession,
  setCurrentSessionId,
  updateSessionActivity,
  
  // Last login tracking
  setLastLogin,
  
  // Security events
  addSecurityEvent,
  resolveSecurityEvent,
  clearSecurityEvents,
  
  // Failed login attempts
  incrementFailedLoginAttempts,
  resetFailedLoginAttempts,
  
  // Permissions and roles
  setPermissions,
  addPermission,
  removePermission,
  setRoles,
  
  // Resource access
  setResourceAccess,
  addResourceAccess,
  removeResourceAccess,
  
  // Security monitoring
  setThreatLevel,
  setSecurityScore,
  setLastSecurityScan,
  
  // Password policy
  updatePasswordPolicy,
  
  // Loading and error states
  setLoading,
  setError,
  
  // Utility actions
  resetSecurityState,
} = securitySlice.actions;

export default securitySlice.reducer;

// Selectors
export const selectTwoFactorEnabled = (state: { security: SecurityState }) => state.security.twoFactorEnabled;
export const selectTwoFactorMethod = (state: { security: SecurityState }) => state.security.twoFactorMethod;
export const selectTrustedDevices = (state: { security: SecurityState }) => state.security.trustedDevices;
export const selectCurrentDevice = (state: { security: SecurityState }) => 
  state.security.trustedDevices.find(d => d.isCurrentDevice);
export const selectActiveSessions = (state: { security: SecurityState }) => state.security.activeSessions;
export const selectCurrentSession = (state: { security: SecurityState }) => 
  state.security.activeSessions.find(s => s.id === state.security.currentSessionId);
export const selectLastLogin = (state: { security: SecurityState }) => state.security.lastLogin;
export const selectSecurityEvents = (state: { security: SecurityState }) => state.security.securityEvents;
export const selectUnresolvedSecurityEvents = (state: { security: SecurityState }) => 
  state.security.securityEvents.filter(e => !e.resolved);
export const selectFailedLoginAttempts = (state: { security: SecurityState }) => state.security.failedLoginAttempts;
export const selectIsAccountLocked = (state: { security: SecurityState }) => 
  state.security.accountLockoutUntil ? Date.now() < state.security.accountLockoutUntil : false;
export const selectPermissions = (state: { security: SecurityState }) => state.security.permissions;
export const selectRoles = (state: { security: SecurityState }) => state.security.roles;
export const selectResourceAccess = (state: { security: SecurityState }) => state.security.resourceAccess;
export const selectThreatLevel = (state: { security: SecurityState }) => state.security.threatLevel;
export const selectSecurityScore = (state: { security: SecurityState }) => state.security.securityScore;
export const selectPasswordPolicy = (state: { security: SecurityState }) => state.security.passwordPolicy;
export const selectSecurityLoading = (state: { security: SecurityState }) => state.security.isLoading;
export const selectSecurityError = (state: { security: SecurityState }) => state.security.error;
