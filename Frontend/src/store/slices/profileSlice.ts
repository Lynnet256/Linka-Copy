/**
 * Profile Slice for Enterprise State Management
 * Handles user profile data, preferences, and profile-related operations
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthUser } from '../../services/api';

interface ProfileState {
  data: ProfileData | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  lastUpdated: number | null;
  isEditing: boolean;
  isOptimisticUpdate: boolean;
  conflictDetected: boolean;
  originalData: ProfileData | null;
  validationErrors: Record<string, string>;
  avatar: {
    url: string | null;
    isUploading: boolean;
    uploadProgress: number;
  };
  preferences: ProfilePreferences;
  statistics: ProfileStatistics;
}

// Profile data interface that extends AuthUser with additional profile-specific fields
interface ProfileData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  userType: 'BUYER' | 'SELLER' | 'BOTH' | 'ADMIN';
  emailVerified: boolean;
  phoneNumber?: string;
  location?: string;
  city?: string;
  district?: string;
  status?: string;
  phoneVerified?: boolean;
  lastLogin?: string;
  bio?: string;
  avatar?: string;
  profession?: string;
  website?: string;
  linkedin?: string;
  preferredLanguage?: 'en' | 'sw' | 'lg';
  timezone?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  isVerified?: boolean;
  verificationScore?: number;
  createdAt: string;
  updatedAt: string;
}

interface ProfilePreferences {
  theme: 'light' | 'dark' | 'system';
  language: 'en' | 'sw' | 'lg';
  timezone: string;
  currency: string;
  dateFormat: string;
  communicationPreferences: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    smsNotifications: boolean;
    marketingEmails: boolean;
    securityAlerts: boolean;
    orderUpdates: boolean;
    newMessages: boolean;
    priceAlerts: boolean;
    weeklyDigest: boolean;
  };
  privacySettings: {
    profileVisibility: 'public' | 'private' | 'connections';
    showOnlineStatus: boolean;
    allowMessagesFromUnknown: boolean;
    showEmail: boolean;
    showPhone: boolean;
  };
}

interface ProfileStatistics {
  totalViews: number;
  totalLikes: number;
  totalMessages: number;
  listingCount: number;
  responseRate: number;
  avgResponseTime: string;
  profileCompleteness: number;
  trustScore: number;
  joinDate: string;
  lastActive: string;
}

const initialState: ProfileState = {
  data: null,
  isLoading: false,
  isSaving: false,
  error: null,
  lastUpdated: null,
  isEditing: false,
  isOptimisticUpdate: false,
  conflictDetected: false,
  originalData: null,
  validationErrors: {},
  avatar: {
    url: null,
    isUploading: false,
    uploadProgress: 0,
  },
  preferences: {
    theme: 'system',
    language: 'en',
    timezone: 'Africa/Nairobi',
    currency: 'UGX',
    dateFormat: 'DD/MM/YYYY',
    communicationPreferences: {
      emailNotifications: true,
      pushNotifications: true,
      smsNotifications: false,
      marketingEmails: false,
      securityAlerts: true,
      orderUpdates: true,
      newMessages: true,
      priceAlerts: true,
      weeklyDigest: true,
    },
    privacySettings: {
      profileVisibility: 'public',
      showOnlineStatus: true,
      allowMessagesFromUnknown: false,
      showEmail: false,
      showPhone: false,
    },
  },
  statistics: {
    totalViews: 0,
    totalLikes: 0,
    totalMessages: 0,
    listingCount: 0,
    responseRate: 0,
    avgResponseTime: '0h',
    profileCompleteness: 0,
    trustScore: 0,
    joinDate: '',
    lastActive: '',
  },
};

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    // Profile data actions
    setProfileData: (state, action: PayloadAction<ProfileData>) => {
      state.data = action.payload;
      state.lastUpdated = Date.now();
      state.error = null;
    },
    updateProfileField: (state, action: PayloadAction<{ field: keyof ProfileData; value: any }>) => {
      if (state.data) {
        (state.data as any)[action.payload.field] = action.payload.value;
      }
    },
    setProfileLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setProfileSaving: (state, action: PayloadAction<boolean>) => {
      state.isSaving = action.payload;
    },
    setProfileError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    // Editing actions
    startEditing: (state) => {
      state.isEditing = true;
      state.originalData = state.data ? { ...state.data } : null;
      state.conflictDetected = false;
    },
    stopEditing: (state) => {
      state.isEditing = false;
      state.originalData = null;
      state.conflictDetected = false;
      state.validationErrors = {};
    },
    setOptimisticUpdate: (state, action: PayloadAction<boolean>) => {
      state.isOptimisticUpdate = action.payload;
    },
    detectConflict: (state) => {
      state.conflictDetected = true;
    },
    resolveConflict: (state) => {
      state.conflictDetected = false;
      state.originalData = null;
    },

    // Validation actions
    setValidationErrors: (state, action: PayloadAction<Record<string, string>>) => {
      state.validationErrors = action.payload;
    },
    clearValidationErrors: (state) => {
      state.validationErrors = {};
    },

    // Avatar actions
    setAvatarUrl: (state, action: PayloadAction<string | null>) => {
      state.avatar.url = action.payload;
    },
    setAvatarUploading: (state, action: PayloadAction<boolean>) => {
      state.avatar.isUploading = action.payload;
    },
    setAvatarUploadProgress: (state, action: PayloadAction<number>) => {
      state.avatar.uploadProgress = Math.max(0, Math.min(100, action.payload));
    },

    // Preferences actions
    updatePreferences: (state, action: PayloadAction<Partial<ProfilePreferences>>) => {
      state.preferences = { ...state.preferences, ...action.payload };
    },
    updateCommunicationPreference: (state, action: PayloadAction<{ key: keyof ProfilePreferences['communicationPreferences']; value: boolean }>) => {
      state.preferences.communicationPreferences[action.payload.key] = action.payload.value;
    },
    updatePrivacySetting: (state, action: PayloadAction<{ key: keyof ProfilePreferences['privacySettings']; value: boolean }>) => {
      (state.preferences.privacySettings as any)[action.payload.key] = action.payload.value;
    },

    // Statistics actions
    updateStatistics: (state, action: PayloadAction<Partial<ProfileStatistics>>) => {
      state.statistics = { ...state.statistics, ...action.payload };
    },
    incrementViews: (state) => {
      state.statistics.totalViews += 1;
    },
    incrementLikes: (state) => {
      state.statistics.totalLikes += 1;
    },
    incrementMessages: (state) => {
      state.statistics.totalMessages += 1;
    },

    // Reset actions
    resetProfile: (state) => {
      return { ...initialState, preferences: state.preferences };
    },
    clearProfileData: (state) => {
      state.data = null;
      state.lastUpdated = null;
      state.error = null;
    },

    // Initialize profile from authentication user data
    initializeProfileFromAuth: (state, action: PayloadAction<AuthUser>) => {
      const user = action.payload;
      state.data = {
        id: user.id.toString(), // Convert number to string
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        userType: user.userType,
        emailVerified: user.emailVerified,
        phoneNumber: user.phoneNumber,
        location: user.location,
        city: user.city,
        district: user.district,
        status: user.status,
        phoneVerified: user.phoneVerified,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        // Map optional fields that may not exist on AuthUser
        bio: undefined,
        avatar: undefined,
        profession: undefined,
        website: undefined,
        linkedin: undefined,
        preferredLanguage: 'en',
        timezone: 'Africa/Nairobi',
        dateOfBirth: undefined,
        gender: undefined,
        isVerified: user.emailVerified, // Use emailVerified as proxy for isVerified
        verificationScore: 0,
      };
      state.lastUpdated = Date.now();
      state.error = null;
      state.isLoading = false;
    },
  },
});

export const {
  setProfileData,
  updateProfileField,
  setProfileLoading,
  setProfileSaving,
  setProfileError,
  startEditing,
  stopEditing,
  setOptimisticUpdate,
  detectConflict,
  resolveConflict,
  setValidationErrors,
  clearValidationErrors,
  setAvatarUrl,
  setAvatarUploading,
  setAvatarUploadProgress,
  updatePreferences,
  updateCommunicationPreference,
  updatePrivacySetting,
  updateStatistics,
  incrementViews,
  incrementLikes,
  incrementMessages,
  resetProfile,
  clearProfileData,
  initializeProfileFromAuth,
} = profileSlice.actions;

export default profileSlice.reducer;

// Selectors
export const selectProfileData = (state: { profile: ProfileState }) => state.profile.data;
export const selectProfileLoading = (state: { profile: ProfileState }) => state.profile.isLoading;
export const selectProfileSaving = (state: { profile: ProfileState }) => state.profile.isSaving;
export const selectProfileError = (state: { profile: ProfileState }) => state.profile.error;
export const selectProfileEditing = (state: { profile: ProfileState }) => state.profile.isEditing;
export const selectProfileOptimisticUpdate = (state: { profile: ProfileState }) => state.profile.isOptimisticUpdate;
export const selectProfileConflict = (state: { profile: ProfileState }) => state.profile.conflictDetected;
export const selectProfileValidationErrors = (state: { profile: ProfileState }) => state.profile.validationErrors;
export const selectProfileAvatar = (state: { profile: ProfileState }) => state.profile.avatar;
export const selectProfilePreferences = (state: { profile: ProfileState }) => state.profile.preferences;
export const selectProfileStatistics = (state: { profile: ProfileState }) => state.profile.statistics;
export const selectProfileCompleteness = (state: { profile: ProfileState }) => state.profile.statistics.profileCompleteness;