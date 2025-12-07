/**
 * Subscription Slice for Enterprise State Management
 * Handles subscription plans, billing, usage tracking, and subscription events
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface SubscriptionState {
  // Current subscription
  currentSubscription: Subscription | null;
  isActive: boolean;
  isTrial: boolean;
  trialDaysRemaining: number;
  
  // Available plans
  availablePlans: SubscriptionPlan[];
  recommendedPlan: string | null;
  
  // Billing
  billingInfo: BillingInfo;
  paymentMethods: PaymentMethod[];
  invoices: Invoice[];
  
  // Usage tracking
  usage: SubscriptionUsage;
  limits: SubscriptionLimits;
  quotaUsage: QuotaUsage[];
  
  // Subscription events
  subscriptionEvents: SubscriptionEvent[];
  
  // Settings
  autoRenewal: boolean;
  cancellationRequested: boolean;
  cancellationDate: number | null;
  gracePeriodEnd: number | null;
  
  // Loading and error states
  isLoading: boolean;
  error: string | null;
  isUpdating: boolean;
}

interface Subscription {
  id: string;
  planId: string;
  status: 'active' | 'cancelled' | 'expired' | 'past_due' | 'trialing' | 'incomplete';
  currentPeriodStart: number;
  currentPeriodEnd: number;
  cancelAtPeriodEnd: boolean;
  trialStart: number | null;
  trialEnd: number | null;
  createdAt: number;
  updatedAt: number;
  metadata?: Record<string, any>;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: 'month' | 'year';
  features: PlanFeature[];
  limits: PlanLimits;
  isPopular: boolean;
  isTrialAvailable: boolean;
  trialDuration: number; // days
  stripePriceId?: string;
  stripeProductId?: string;
}

interface PlanFeature {
  name: string;
  description: string;
  included: boolean;
  limit?: number;
  unit?: string;
}

interface PlanLimits {
  maxListings: number;
  maxMessages: number;
  maxStorage: number; // MB
  maxApiRequests: number;
  priority: 'low' | 'medium' | 'high' | 'premium';
  supportLevel: 'basic' | 'standard' | 'premium';
}

interface BillingInfo {
  customerId: string;
  email: string;
  name: string;
  address?: BillingAddress;
  taxId?: string;
  defaultPaymentMethodId?: string;
}

interface BillingAddress {
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
}

interface PaymentMethod {
  id: string;
  type: 'card' | 'bank_account' | 'paypal' | 'mobile_money';
  last4?: string;
  brand?: string;
  expMonth?: number;
  expYear?: number;
  isDefault: boolean;
  isVerified: boolean;
  billingDetails?: {
    name: string;
    email: string;
  };
}

interface Invoice {
  id: string;
  number: string;
  status: 'draft' | 'open' | 'paid' | 'void' | 'uncollectible';
  amount: number;
  currency: string;
  dueDate: number;
  paidAt?: number;
  hostedInvoiceUrl?: string;
  invoicePdf?: string;
  lineItems: InvoiceLineItem[];
  createdAt: number;
}

interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  amount: number;
  currency: string;
  period?: {
    start: number;
    end: number;
  };
}

interface SubscriptionUsage {
  listingsCreated: number;
  messagesSent: number;
  storageUsed: number; // MB
  apiRequests: number;
  profileViews: number;
  dataTransfer: number; // MB
  lastUpdated: number;
}

interface SubscriptionLimits {
  maxListings: number;
  maxMessages: number;
  maxStorage: number; // MB
  maxApiRequests: number;
  maxProfileViews: number;
  maxDataTransfer: number; // MB
}

interface QuotaUsage {
  resource: string;
  used: number;
  limit: number;
  resetDate: number;
  percentage: number;
  isNearLimit: boolean;
  isOverLimit: boolean;
}

interface SubscriptionEvent {
  id: string;
  type: 'subscription_created' | 'subscription_updated' | 'subscription_cancelled' | 'payment_succeeded' | 'payment_failed' | 'trial_started' | 'trial_ended' | 'usage_limit_reached';
  timestamp: number;
  description: string;
  amount?: number;
  currency?: string;
  planId?: string;
  metadata?: Record<string, any>;
}

const initialState: SubscriptionState = {
  // Current subscription
  currentSubscription: null,
  isActive: false,
  isTrial: false,
  trialDaysRemaining: 0,
  
  // Available plans
  availablePlans: [],
  recommendedPlan: null,
  
  // Billing
  billingInfo: {
    customerId: '',
    email: '',
    name: '',
  },
  paymentMethods: [],
  invoices: [],
  
  // Usage tracking
  usage: {
    listingsCreated: 0,
    messagesSent: 0,
    storageUsed: 0,
    apiRequests: 0,
    profileViews: 0,
    dataTransfer: 0,
    lastUpdated: Date.now(),
  },
  limits: {
    maxListings: 10,
    maxMessages: 100,
    maxStorage: 100, // MB
    maxApiRequests: 1000,
    maxProfileViews: 1000,
    maxDataTransfer: 1000, // MB
  },
  quotaUsage: [],
  
  // Subscription events
  subscriptionEvents: [],
  
  // Settings
  autoRenewal: true,
  cancellationRequested: false,
  cancellationDate: null,
  gracePeriodEnd: null,
  
  // Loading and error states
  isLoading: false,
  error: null,
  isUpdating: false,
};

const subscriptionSlice = createSlice({
  name: 'subscription',
  initialState,
  reducers: {
    // Current subscription
    setCurrentSubscription: (state, action: PayloadAction<Subscription | null>) => {
      state.currentSubscription = action.payload;
      state.isActive = action.payload?.status === 'active' || action.payload?.status === 'trialing';
      state.isTrial = action.payload?.status === 'trialing';
      
      if (state.isTrial && action.payload?.trialEnd) {
        const now = Date.now();
        const trialEnd = action.payload.trialEnd;
        state.trialDaysRemaining = Math.max(0, Math.ceil((trialEnd - now) / (1000 * 60 * 60 * 24)));
      } else {
        state.trialDaysRemaining = 0;
      }
    },
    
    setSubscriptionStatus: (state, action: PayloadAction<Subscription['status']>) => {
      if (state.currentSubscription) {
        state.currentSubscription.status = action.payload;
        state.isActive = action.payload === 'active' || action.payload === 'trialing';
        state.isTrial = action.payload === 'trialing';
      }
    },
    
    // Available plans
    setAvailablePlans: (state, action: PayloadAction<SubscriptionPlan[]>) => {
      state.availablePlans = action.payload;
    },
    
    setRecommendedPlan: (state, action: PayloadAction<string | null>) => {
      state.recommendedPlan = action.payload;
    },
    
    // Billing info
    setBillingInfo: (state, action: PayloadAction<Partial<BillingInfo>>) => {
      state.billingInfo = { ...state.billingInfo, ...action.payload };
    },
    
    // Payment methods
    addPaymentMethod: (state, action: PayloadAction<PaymentMethod>) => {
      state.paymentMethods.push(action.payload);
    },
    
    removePaymentMethod: (state, action: PayloadAction<string>) => {
      state.paymentMethods = state.paymentMethods.filter(pm => pm.id !== action.payload);
    },
    
    updatePaymentMethod: (state, action: PayloadAction<{ id: string; updates: Partial<PaymentMethod> }>) => {
      const paymentMethod = state.paymentMethods.find(pm => pm.id === action.payload.id);
      if (paymentMethod) {
        Object.assign(paymentMethod, action.payload.updates);
      }
    },
    
    setDefaultPaymentMethod: (state, action: PayloadAction<string>) => {
      state.paymentMethods.forEach(pm => {
        pm.isDefault = pm.id === action.payload;
      });
      state.billingInfo.defaultPaymentMethodId = action.payload;
    },
    
    // Invoices
    setInvoices: (state, action: PayloadAction<Invoice[]>) => {
      state.invoices = action.payload;
    },
    
    addInvoice: (state, action: PayloadAction<Invoice>) => {
      const existingIndex = state.invoices.findIndex(inv => inv.id === action.payload.id);
      if (existingIndex >= 0) {
        state.invoices[existingIndex] = action.payload;
      } else {
        state.invoices.unshift(action.payload);
      }
    },
    
    // Usage tracking
    updateUsage: (state, action: PayloadAction<Partial<SubscriptionUsage>>) => {
      state.usage = { ...state.usage, ...action.payload, lastUpdated: Date.now() };
    },
    
    incrementUsage: (state, action: PayloadAction<{ resource: keyof Omit<SubscriptionUsage, 'lastUpdated'>; amount: number }>) => {
      const { resource, amount } = action.payload;
      (state.usage as any)[resource] += amount;
      state.usage.lastUpdated = Date.now();
    },
    
    setLimits: (state, action: PayloadAction<SubscriptionLimits>) => {
      state.limits = action.payload;
    },
    
    setQuotaUsage: (state, action: PayloadAction<QuotaUsage[]>) => {
      state.quotaUsage = action.payload;
    },
    
    updateQuotaUsage: (state, action: PayloadAction<{ resource: string; used: number; limit: number }>) => {
      const { resource, used, limit } = action.payload;
      const existing = state.quotaUsage.find(q => q.resource === resource);
      
      if (existing) {
        existing.used = used;
        existing.limit = limit;
        existing.percentage = (used / limit) * 100;
        existing.isNearLimit = existing.percentage >= 80;
        existing.isOverLimit = existing.percentage >= 100;
      } else {
        const percentage = (used / limit) * 100;
        state.quotaUsage.push({
          resource,
          used,
          limit,
          resetDate: Date.now() + (30 * 24 * 60 * 60 * 1000), // 30 days from now
          percentage,
          isNearLimit: percentage >= 80,
          isOverLimit: percentage >= 100,
        });
      }
    },
    
    // Subscription events
    addSubscriptionEvent: (state, action: PayloadAction<Omit<SubscriptionEvent, 'id' | 'timestamp'>>) => {
      const event: SubscriptionEvent = {
        ...action.payload,
        id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
      };
      state.subscriptionEvents.unshift(event);
      
      // Keep only latest 50 events
      if (state.subscriptionEvents.length > 50) {
        state.subscriptionEvents = state.subscriptionEvents.slice(0, 50);
      }
    },
    
    clearSubscriptionEvents: (state) => {
      state.subscriptionEvents = [];
    },
    
    // Settings
    setAutoRenewal: (state, action: PayloadAction<boolean>) => {
      state.autoRenewal = action.payload;
    },
    
    requestCancellation: (state, action: PayloadAction<{ cancellationDate: number; gracePeriodEnd?: number }>) => {
      state.cancellationRequested = true;
      state.cancellationDate = action.payload.cancellationDate;
      state.gracePeriodEnd = action.payload.gracePeriodEnd || null;
    },
    
    cancelCancellation: (state) => {
      state.cancellationRequested = false;
      state.cancellationDate = null;
      state.gracePeriodEnd = null;
    },
    
    // Loading and error states
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    
    setUpdating: (state, action: PayloadAction<boolean>) => {
      state.isUpdating = action.payload;
    },
    
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    
    // Utility actions
    resetSubscription: (state) => {
      return {
        ...initialState,
        // Preserve billing info and payment methods
        billingInfo: state.billingInfo,
        paymentMethods: state.paymentMethods,
        availablePlans: state.availablePlans,
      };
    },
  },
});

export const {
  // Current subscription
  setCurrentSubscription,
  setSubscriptionStatus,
  
  // Available plans
  setAvailablePlans,
  setRecommendedPlan,
  
  // Billing info
  setBillingInfo,
  
  // Payment methods
  addPaymentMethod,
  removePaymentMethod,
  updatePaymentMethod,
  setDefaultPaymentMethod,
  
  // Invoices
  setInvoices,
  addInvoice,
  
  // Usage tracking
  updateUsage,
  incrementUsage,
  setLimits,
  setQuotaUsage,
  updateQuotaUsage,
  
  // Subscription events
  addSubscriptionEvent,
  clearSubscriptionEvents,
  
  // Settings
  setAutoRenewal,
  requestCancellation,
  cancelCancellation,
  
  // Loading and error states
  setLoading,
  setUpdating,
  setError,
  
  // Utility actions
  resetSubscription,
} = subscriptionSlice.actions;

export default subscriptionSlice.reducer;

// Selectors
export const selectCurrentSubscription = (state: { subscription: SubscriptionState }) => state.subscription.currentSubscription;
export const selectIsActive = (state: { subscription: SubscriptionState }) => state.subscription.isActive;
export const selectIsTrial = (state: { subscription: SubscriptionState }) => state.subscription.isTrial;
export const selectTrialDaysRemaining = (state: { subscription: SubscriptionState }) => state.subscription.trialDaysRemaining;
export const selectAvailablePlans = (state: { subscription: SubscriptionState }) => state.subscription.availablePlans;
export const selectRecommendedPlan = (state: { subscription: SubscriptionState }) => 
  state.subscription.availablePlans.find(plan => plan.id === state.subscription.recommendedPlan);
export const selectBillingInfo = (state: { subscription: SubscriptionState }) => state.subscription.billingInfo;
export const selectPaymentMethods = (state: { subscription: SubscriptionState }) => state.subscription.paymentMethods;
export const selectDefaultPaymentMethod = (state: { subscription: SubscriptionState }) => 
  state.subscription.paymentMethods.find(pm => pm.isDefault);
export const selectInvoices = (state: { subscription: SubscriptionState }) => state.subscription.invoices;
export const selectUnpaidInvoices = (state: { subscription: SubscriptionState }) => 
  state.subscription.invoices.filter(inv => inv.status === 'open');
export const selectUsage = (state: { subscription: SubscriptionState }) => state.subscription.usage;
export const selectLimits = (state: { subscription: SubscriptionState }) => state.subscription.limits;
export const selectQuotaUsage = (state: { subscription: SubscriptionState }) => state.subscription.quotaUsage;
export const selectNearLimitResources = (state: { subscription: SubscriptionState }) => 
  state.subscription.quotaUsage.filter(q => q.isNearLimit);
export const selectOverLimitResources = (state: { subscription: SubscriptionState }) => 
  state.subscription.quotaUsage.filter(q => q.isOverLimit);
export const selectSubscriptionEvents = (state: { subscription: SubscriptionState }) => state.subscription.subscriptionEvents;
export const selectAutoRenewal = (state: { subscription: SubscriptionState }) => state.subscription.autoRenewal;
export const selectCancellationRequested = (state: { subscription: SubscriptionState }) => state.subscription.cancellationRequested;
export const selectSubscriptionLoading = (state: { subscription: SubscriptionState }) => state.subscription.isLoading;
export const selectSubscriptionUpdating = (state: { subscription: SubscriptionState }) => state.subscription.isUpdating;
export const selectSubscriptionError = (state: { subscription: SubscriptionState }) => state.subscription.error;
