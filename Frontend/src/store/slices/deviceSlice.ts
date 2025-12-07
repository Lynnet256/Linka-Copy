/**
 * Device Slice for Enterprise State Management
 * Handles device registration, device settings, and device-specific features
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface DeviceState {
  // Current device
  currentDevice: Device | null;
  devices: Device[];
  
  // Device settings
  deviceSettings: DeviceSettings;
  notificationSettings: DeviceNotificationSettings;
  
  // Device registration
  registrationStatus: 'not_registered' | 'registering' | 'registered' | 'failed';
  registrationToken: string | null;
  pushToken: string | null;
  
  // Device capabilities
  capabilities: DeviceCapabilities;
  supportedFeatures: string[];
  
  // Device analytics
  deviceAnalytics: DeviceAnalytics;
  
  // Device security
  deviceSecurity: DeviceSecurity;
  
  // Loading and error states
  isLoading: boolean;
  error: string | null;
  isRegistering: boolean;
}

interface Device {
  id: string;
  deviceId: string;
  name: string;
  type: 'mobile' | 'tablet' | 'desktop' | 'tv' | 'other';
  platform: 'ios' | 'android' | 'web' | 'windows' | 'macos' | 'linux';
  osVersion: string;
  appVersion: string;
  browserName?: string;
  browserVersion?: string;
  screenResolution: string;
  timezone: string;
  language: string;
  
  // Device metadata
  isPrimary: boolean;
  isCurrent: boolean;
  lastActive: number;
  registeredAt: number;
  lastSyncAt: number | null;
  
  // Status
  status: 'active' | 'inactive' | 'blocked';
  trusted: boolean;
  verified: boolean;
  
  // Network info
  ipAddress?: string;
  userAgent: string;
  networkType?: 'wifi' | 'cellular' | 'ethernet' | 'unknown';
  
  // Location info (if permissions granted)
  location?: {
    latitude: number;
    longitude: number;
    accuracy: number;
    timestamp: number;
  };
}

interface DeviceSettings {
  // General settings
  deviceName: string;
  autoLock: boolean;
  autoLockTimeout: number; // minutes
  
  // Privacy settings
  locationEnabled: boolean;
  analyticsEnabled: boolean;
  crashReportingEnabled: boolean;
  
  // Notification settings
  notificationsEnabled: boolean;
  badgeCountEnabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  
  // Storage settings
  cacheSize: number; // MB
  maxCacheSize: number; // MB
  autoClearCache: boolean;
  
  // Security settings
  biometricEnabled: boolean;
  deviceEncryptionEnabled: boolean;
  secureStorageEnabled: boolean;
}

interface DeviceNotificationSettings {
  // Push notifications
  pushEnabled: boolean;
  pushSound: boolean;
  pushVibration: boolean;
  pushBadge: boolean;
  
  // Notification categories
  categories: {
    messages: boolean;
    listings: boolean;
    payments: boolean;
    security: boolean;
    marketing: boolean;
    system: boolean;
  };
  
  // Quiet hours
  quietHours: {
    enabled: boolean;
    start: string; // HH:MM
    end: string;   // HH:MM
    timezone: string;
  };
  
  // Advanced settings
  priority: 'low' | 'normal' | 'high';
  timeout: number; // seconds
  grouped: boolean;
}

interface DeviceCapabilities {
  // Hardware capabilities
  hasCamera: boolean;
  hasGPS: boolean;
  hasBiometrics: boolean;
  hasNFC: boolean;
  hasBluetooth: boolean;
  hasWifi: boolean;
  hasCellular: boolean;
  hasStorage: boolean;
  
  // Software capabilities
  canInstallApps: boolean;
  canAccessStorage: boolean;
  canAccessCamera: boolean;
  canAccessLocation: boolean;
  canMakeCalls: boolean;
  canSendSMS: boolean;
  
  // Performance metrics
  totalMemory: number; // MB
  availableMemory: number; // MB
  storageTotal: number; // MB
  storageAvailable: number; // MB
  cpuCores: number;
  networkSpeed?: number; // Mbps
}

interface DeviceAnalytics {
  // Usage statistics
  totalUsageTime: number; // minutes
  dailyUsageTime: number; // minutes
  sessionsCount: number;
  avgSessionDuration: number; // minutes
  
  // Feature usage
  featuresUsed: Record<string, number>;
  lastFeatureUsage: Record<string, number>;
  
  // Performance metrics
  appStartTime: number; // ms
  memoryUsage: number; // MB
  batteryLevel?: number; // percentage
  batteryDrain: number; // percentage per hour
  
  // Error tracking
  crashCount: number;
  errorCount: number;
  lastErrorAt?: number;
  
  // Network usage
  dataUsage: number; // MB
  networkRequests: number;
  avgResponseTime: number; // ms
}

interface DeviceSecurity {
  // Security status
  securityScore: number; // 0-100
  lastSecurityScan: number | null;
  threatsDetected: SecurityThreat[];
  
  // Security features
  deviceLockEnabled: boolean;
  deviceEncryptionEnabled: boolean;
  secureBootEnabled: boolean;
  
  // Permissions
  permissions: DevicePermission[];
  
  // Access control
  accessLogs: AccessLog[];
  
  // Device integrity
  isRooted: boolean;
  isJailbroken: boolean;
  isDebugEnabled: boolean;
  certificatePinned: boolean;
}

interface SecurityThreat {
  id: string;
  type: 'malware' | 'unauthorized_app' | 'suspicious_activity' | 'weak_password' | 'outdated_os';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  detectedAt: number;
  resolved: boolean;
  metadata?: Record<string, any>;
}

interface DevicePermission {
  resource: string;
  granted: boolean;
  grantedAt?: number;
  lastUsed?: number;
  restrictions?: string[];
}

interface AccessLog {
  id: string;
  timestamp: number;
  action: string;
  resource: string;
  ipAddress?: string;
  userAgent?: string;
  success: boolean;
  details?: Record<string, any>;
}

const initialState: DeviceState = {
  // Current device
  currentDevice: null,
  devices: [],
  
  // Device settings
  deviceSettings: {
    deviceName: '',
    autoLock: true,
    autoLockTimeout: 5,
    locationEnabled: false,
    analyticsEnabled: true,
    crashReportingEnabled: true,
    notificationsEnabled: true,
    badgeCountEnabled: true,
    soundEnabled: true,
    vibrationEnabled: true,
    cacheSize: 0,
    maxCacheSize: 100,
    autoClearCache: false,
    biometricEnabled: false,
    deviceEncryptionEnabled: true,
    secureStorageEnabled: true,
  },
  
  notificationSettings: {
    pushEnabled: true,
    pushSound: true,
    pushVibration: true,
    pushBadge: true,
    categories: {
      messages: true,
      listings: true,
      payments: true,
      security: true,
      marketing: false,
      system: true,
    },
    quietHours: {
      enabled: false,
      start: '22:00',
      end: '08:00',
      timezone: 'Africa/Nairobi',
    },
    priority: 'normal',
    timeout: 30,
    grouped: true,
  },
  
  // Device registration
  registrationStatus: 'not_registered',
  registrationToken: null,
  pushToken: null,
  
  // Device capabilities
  capabilities: {
    hasCamera: false,
    hasGPS: false,
    hasBiometrics: false,
    hasNFC: false,
    hasBluetooth: false,
    hasWifi: false,
    hasCellular: false,
    hasStorage: false,
    canInstallApps: true,
    canAccessStorage: true,
    canAccessCamera: false,
    canAccessLocation: false,
    canMakeCalls: false,
    canSendSMS: false,
    totalMemory: 0,
    availableMemory: 0,
    storageTotal: 0,
    storageAvailable: 0,
    cpuCores: 1,
  },
  
  supportedFeatures: [],
  
  // Device analytics
  deviceAnalytics: {
    totalUsageTime: 0,
    dailyUsageTime: 0,
    sessionsCount: 0,
    avgSessionDuration: 0,
    featuresUsed: {},
    lastFeatureUsage: {},
    appStartTime: 0,
    memoryUsage: 0,
    batteryDrain: 0,
    crashCount: 0,
    errorCount: 0,
    dataUsage: 0,
    networkRequests: 0,
    avgResponseTime: 0,
  },
  
  // Device security
  deviceSecurity: {
    securityScore: 100,
    lastSecurityScan: null,
    threatsDetected: [],
    deviceLockEnabled: false,
    deviceEncryptionEnabled: true,
    secureBootEnabled: false,
    permissions: [],
    accessLogs: [],
    isRooted: false,
    isJailbroken: false,
    isDebugEnabled: false,
    certificatePinned: true,
  },
  
  // Loading and error states
  isLoading: false,
  error: null,
  isRegistering: false,
};

const deviceSlice = createSlice({
  name: 'device',
  initialState,
  reducers: {
    // Current device
    setCurrentDevice: (state, action: PayloadAction<Device | null>) => {
      state.currentDevice = action.payload;
      
      // Update device status if current
      if (action.payload) {
        action.payload.isCurrent = true;
        action.payload.lastActive = Date.now();
      }
    },
    
    // Devices management
    setDevices: (state, action: PayloadAction<Device[]>) => {
      state.devices = action.payload;
      
      // Update current device reference
      if (state.currentDevice) {
        const current = state.devices.find(d => d.id === state.currentDevice?.id);
        state.currentDevice = current || null;
      }
    },
    
    addDevice: (state, action: PayloadAction<Device>) => {
      const existingIndex = state.devices.findIndex(d => d.id === action.payload.id);
      if (existingIndex >= 0) {
        state.devices[existingIndex] = action.payload;
      } else {
        state.devices.unshift(action.payload);
      }
    },
    
    removeDevice: (state, action: PayloadAction<string>) => {
      state.devices = state.devices.filter(d => d.id !== action.payload);
      
      // Clear current device if it was removed
      if (state.currentDevice?.id === action.payload) {
        state.currentDevice = null;
      }
    },
    
    updateDevice: (state, action: PayloadAction<{ id: string; updates: Partial<Device> }>) => {
      const device = state.devices.find(d => d.id === action.payload.id);
      if (device) {
        Object.assign(device, action.payload.updates);
        
        // Update current device if it matches
        if (state.currentDevice?.id === action.payload.id) {
          Object.assign(state.currentDevice, action.payload.updates);
        }
      }
    },
    
    setDeviceAsPrimary: (state, action: PayloadAction<string>) => {
      state.devices.forEach(d => {
        d.isPrimary = d.id === action.payload;
      });
    },
    
    updateDeviceActivity: (state, action: PayloadAction<{ id: string; timestamp: number }>) => {
      const device = state.devices.find(d => d.id === action.payload.id);
      if (device) {
        device.lastActive = action.payload.timestamp;
        
        if (state.currentDevice?.id === action.payload.id) {
          state.currentDevice.lastActive = action.payload.timestamp;
        }
      }
    },
    
    // Device settings
    updateDeviceSettings: (state, action: PayloadAction<Partial<DeviceSettings>>) => {
      state.deviceSettings = { ...state.deviceSettings, ...action.payload };
    },
    
    updateNotificationSettings: (state, action: PayloadAction<Partial<DeviceNotificationSettings>>) => {
      state.notificationSettings = { ...state.notificationSettings, ...action.payload };
    },
    
    updateNotificationCategory: (state, action: PayloadAction<{ category: keyof DeviceNotificationSettings['categories']; enabled: boolean }>) => {
      state.notificationSettings.categories[action.payload.category] = action.payload.enabled;
    },
    
    // Device registration
    setRegistrationStatus: (state, action: PayloadAction<DeviceState['registrationStatus']>) => {
      state.registrationStatus = action.payload;
    },
    
    setRegistrationToken: (state, action: PayloadAction<string | null>) => {
      state.registrationToken = action.payload;
    },
    
    setPushToken: (state, action: PayloadAction<string | null>) => {
      state.pushToken = action.payload;
    },
    
    setRegistering: (state, action: PayloadAction<boolean>) => {
      state.isRegistering = action.payload;
    },
    
    // Device capabilities
    setCapabilities: (state, action: PayloadAction<DeviceCapabilities>) => {
      state.capabilities = action.payload;
    },
    
    updateCapability: (state, action: PayloadAction<{ capability: keyof DeviceCapabilities; value: any }>) => {
      (state.capabilities as any)[action.payload.capability] = action.payload.value;
    },
    
    setSupportedFeatures: (state, action: PayloadAction<string[]>) => {
      state.supportedFeatures = action.payload;
    },
    
    addSupportedFeature: (state, action: PayloadAction<string>) => {
      if (!state.supportedFeatures.includes(action.payload)) {
        state.supportedFeatures.push(action.payload);
      }
    },
    
    removeSupportedFeature: (state, action: PayloadAction<string>) => {
      state.supportedFeatures = state.supportedFeatures.filter(f => f !== action.payload);
    },
    
    // Device analytics
    updateDeviceAnalytics: (state, action: PayloadAction<Partial<DeviceAnalytics>>) => {
      state.deviceAnalytics = { ...state.deviceAnalytics, ...action.payload };
    },
    
    incrementAnalytics: (state, action: PayloadAction<{ metric: keyof Omit<DeviceAnalytics, 'featuresUsed' | 'lastFeatureUsage'>; value: number }>) => {
      const { metric, value } = action.payload;
      (state.deviceAnalytics as any)[metric] += value;
    },
    
    updateFeatureUsage: (state, action: PayloadAction<{ feature: string; usageCount: number }>) => {
      state.deviceAnalytics.featuresUsed[action.payload.feature] = action.payload.usageCount;
      state.deviceAnalytics.lastFeatureUsage[action.payload.feature] = Date.now();
    },
    
    // Device security
    updateDeviceSecurity: (state, action: PayloadAction<Partial<DeviceSecurity>>) => {
      state.deviceSecurity = { ...state.deviceSecurity, ...action.payload };
    },
    
    addSecurityThreat: (state, action: PayloadAction<Omit<SecurityThreat, 'id'>>) => {
      const threat: SecurityThreat = {
        ...action.payload,
        id: crypto.randomUUID(),
      };
      state.deviceSecurity.threatsDetected.unshift(threat);
      
      // Keep only latest 20 threats
      if (state.deviceSecurity.threatsDetected.length > 20) {
        state.deviceSecurity.threatsDetected = state.deviceSecurity.threatsDetected.slice(0, 20);
      }
    },
    
    resolveSecurityThreat: (state, action: PayloadAction<string>) => {
      const threat = state.deviceSecurity.threatsDetected.find(t => t.id === action.payload);
      if (threat) {
        threat.resolved = true;
      }
    },
    
    addDevicePermission: (state, action: PayloadAction<DevicePermission>) => {
      const existingIndex = state.deviceSecurity.permissions.findIndex(p => p.resource === action.payload.resource);
      if (existingIndex >= 0) {
        state.deviceSecurity.permissions[existingIndex] = action.payload;
      } else {
        state.deviceSecurity.permissions.push(action.payload);
      }
    },
    
    updateDevicePermission: (state, action: PayloadAction<{ resource: string; updates: Partial<DevicePermission> }>) => {
      const permission = state.deviceSecurity.permissions.find(p => p.resource === action.payload.resource);
      if (permission) {
        Object.assign(permission, action.payload.updates);
      }
    },
    
    addAccessLog: (state, action: PayloadAction<Omit<AccessLog, 'id'>>) => {
      const log: AccessLog = {
        ...action.payload,
        id: crypto.randomUUID(),
      };
      state.deviceSecurity.accessLogs.unshift(log);
      
      // Keep only latest 100 logs
      if (state.deviceSecurity.accessLogs.length > 100) {
        state.deviceSecurity.accessLogs = state.deviceSecurity.accessLogs.slice(0, 100);
      }
    },
    
    // Loading and error states
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    
    // Utility actions
    resetDevice: (state) => {
      return {
        ...initialState,
        // Preserve some settings
        deviceSettings: state.deviceSettings,
        notificationSettings: state.notificationSettings,
        capabilities: state.capabilities,
        supportedFeatures: state.supportedFeatures,
      };
    },
    
    syncDeviceData: (state, action: PayloadAction<{ deviceId: string; lastSyncAt: number }>) => {
      const device = state.devices.find(d => d.id === action.payload.deviceId);
      if (device) {
        device.lastSyncAt = action.payload.lastSyncAt;
      }
    },
  },
});

export const {
  // Current device
  setCurrentDevice,
  
  // Devices management
  setDevices,
  addDevice,
  removeDevice,
  updateDevice,
  setDeviceAsPrimary,
  updateDeviceActivity,
  
  // Device settings
  updateDeviceSettings,
  updateNotificationSettings,
  updateNotificationCategory,
  
  // Device registration
  setRegistrationStatus,
  setRegistrationToken,
  setPushToken,
  setRegistering,
  
  // Device capabilities
  setCapabilities,
  updateCapability,
  setSupportedFeatures,
  addSupportedFeature,
  removeSupportedFeature,
  
  // Device analytics
  updateDeviceAnalytics,
  incrementAnalytics,
  updateFeatureUsage,
  
  // Device security
  updateDeviceSecurity,
  addSecurityThreat,
  resolveSecurityThreat,
  addDevicePermission,
  updateDevicePermission,
  addAccessLog,
  
  // Loading and error states
  setLoading,
  setError,
  
  // Utility actions
  resetDevice,
  syncDeviceData,
} = deviceSlice.actions;

export default deviceSlice.reducer;

// Selectors
export const selectCurrentDevice = (state: { device: DeviceState }) => state.device.currentDevice;
export const selectDevices = (state: { device: DeviceState }) => state.device.devices;
export const selectPrimaryDevice = (state: { device: DeviceState }) => 
  state.device.devices.find(d => d.isPrimary);
export const selectOtherDevices = (state: { device: DeviceState }) => 
  state.device.devices.filter(d => !d.isCurrent);
export const selectDeviceSettings = (state: { device: DeviceState }) => state.device.deviceSettings;
export const selectNotificationSettings = (state: { device: DeviceState }) => state.device.notificationSettings;
export const selectRegistrationStatus = (state: { device: DeviceState }) => state.device.registrationStatus;
export const selectRegistrationToken = (state: { device: DeviceState }) => state.device.registrationToken;
export const selectPushToken = (state: { device: DeviceState }) => state.device.pushToken;
export const selectCapabilities = (state: { device: DeviceState }) => state.device.capabilities;
export const selectSupportedFeatures = (state: { device: DeviceState }) => state.device.supportedFeatures;
export const selectDeviceAnalytics = (state: { device: DeviceState }) => state.device.deviceAnalytics;
export const selectDeviceSecurity = (state: { device: DeviceState }) => state.device.deviceSecurity;
export const selectUnresolvedThreats = (state: { device: DeviceState }) => 
  state.device.deviceSecurity.threatsDetected.filter(t => !t.resolved);
export const selectDevicePermissions = (state: { device: DeviceState }) => 
  state.device.deviceSecurity.permissions;
export const selectAccessLogs = (state: { device: DeviceState }) => 
  state.device.deviceSecurity.accessLogs;
export const selectDeviceLoading = (state: { device: DeviceState }) => state.device.isLoading;
export const selectDeviceError = (state: { device: DeviceState }) => state.device.error;
export const selectIsRegistering = (state: { device: DeviceState }) => state.device.isRegistering;
