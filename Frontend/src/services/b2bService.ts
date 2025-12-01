import apiClient from './api';

// B2B Types based on backend documentation
export interface PartnerRegistrationRequest {
  businessName: string;
  businessType: BusinessType;
  contactEmail: string;
  contactPhone: string;
  description?: string;
  website?: string;
  address?: string;
  city?: string;
  district?: string;
  country?: string;
  taxId?: string;
  businessLicense?: string;
  timezone?: string;
  preferredLanguage?: string;
  integrationConfig?: {
    autoApproveListings?: boolean;
    enableBulkOperations?: boolean;
    enableRealTimeSync?: boolean;
    customSettings?: Record<string, any>;
  };
  requestedScopes?: string[];
}

export interface PartnerResponse {
  id: number;
  businessName: string;
  businessType: BusinessType;
  contactEmail: string;
  contactPhone: string;
  description?: string;
  website?: string;
  address?: string;
  city?: string;
  district?: string;
  country?: string;
  status: PartnerStatus;
  subscriptionTier: SubscriptionTier;
  rateLimitPerMinute: number;
  burstCapacity: number;
  maxApiCallsPerDay: number;
  apiCallsToday: number;
  webhookEnabled: boolean;
  timezone: string;
  preferredLanguage: string;
  apiVersion: string;
  createdAt: string;
  updatedAt: string;
  activatedAt?: string;
  suspendedAt?: string;
  deactivatedAt?: string;
}

export interface APIKeyCreateRequest {
  keyName: string;
  environment: 'DEVELOPMENT' | 'PRODUCTION';
  description?: string;
  rateLimitPerMinute?: number;
  maxRequestsPerDay?: number;
  expiresAt?: string;
  allowedIPs?: string[];
}

export interface APIKeyResponse {
  id: number;
  keyName: string;
  apiKey?: string; // Only shown on creation
  maskedApiKey: string;
  environment: string;
  description?: string;
  rateLimitPerMinute: number;
  maxRequestsPerDay: number;
  active: boolean;
  createdAt: string;
  expiresAt?: string;
}

export interface WebhookCreateRequest {
  webhookName: string;
  endpointUrl: string;
  eventTypes: string[];
  description?: string;
  retryAttempts?: number;
  timeoutSeconds?: number;
  filters?: Record<string, any>;
  headers?: Record<string, string>;
}

export interface WebhookResponse {
  id: number;
  webhookName: string;
  endpointUrl: string;
  eventTypes: string[];
  status: 'ACTIVE' | 'INACTIVE' | 'FAILED';
  retryAttempts: number;
  timeoutSeconds: number;
  successRate: number;
  totalDeliveries: number;
  successfulDeliveries: number;
  active: boolean;
  createdAt: string;
  description?: string;
}

export interface RateLimitStatusResponse {
  requestsPerMinute: number;
  burstCapacity: number;
  requestsThisMinute: number;
  remainingRequestsThisMinute: number;
  resetTimeInSeconds: number;
  rateLimited: boolean;
  limitType: string;
}

// Enums
export enum BusinessType {
  CARGO_TRANSPORT = 'CARGO_TRANSPORT',
  WHOLESALE_STORE = 'WHOLESALE_STORE',
  ECOMMERCE_PLATFORM = 'ECOMMERCE_PLATFORM',
  DELIVERY_SERVICE = 'DELIVERY_SERVICE',
  MARKETPLACE = 'MARKETPLACE',
  LOGISTICS_PROVIDER = 'LOGISTICS_PROVIDER',
  RETAILER = 'RETAILER',
  DISTRIBUTOR = 'DISTRIBUTOR',
  OTHER = 'OTHER'
}

export enum PartnerStatus {
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  DEACTIVATED = 'DEACTIVATED',
  BANNED = 'BANNED'
}

export enum SubscriptionTier {
  FREE = 'FREE',
  BASIC = 'BASIC',
  PROFESSIONAL = 'PROFESSIONAL',
  ENTERPRISE = 'ENTERPRISE'
}

// API Response wrapper
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
  error?: string;
}

// Paginated response
interface PaginatedResponse<T> {
  data: T[];
  currentPage: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

class B2BService {
  private baseUrl = '/v1/partners';

  // Partner Management
  async registerPartner(request: PartnerRegistrationRequest): Promise<ApiResponse<PartnerResponse>> {
    const response = await apiClient.post(`${this.baseUrl}/register`, request);
    return response.data;
  }

  async getPartnerProfile(partnerId: number): Promise<ApiResponse<PartnerResponse>> {
    const response = await apiClient.get(`${this.baseUrl}/${partnerId}`);
    return response.data;
  }

  async createApiKey(partnerId: number, request: APIKeyCreateRequest): Promise<ApiResponse<APIKeyResponse>> {
    const response = await apiClient.post(`${this.baseUrl}/${partnerId}/api-keys`, request);
    return response.data;
  }

  async createWebhook(partnerId: number, request: WebhookCreateRequest): Promise<ApiResponse<WebhookResponse>> {
    const response = await apiClient.post(`${this.baseUrl}/${partnerId}/webhooks`, request);
    return response.data;
  }

  // Public API endpoints
  async getPartnerByApiKey(apiKey: string): Promise<ApiResponse<PartnerResponse>> {
    const response = await apiClient.get(`${this.baseUrl}/public/profile`, {
      headers: { 'X-API-Key': apiKey }
    });
    return response.data;
  }

  async getRateLimitStatus(apiKey: string): Promise<ApiResponse<RateLimitStatusResponse>> {
    const response = await apiClient.get(`${this.baseUrl}/public/rate-limit`, {
      headers: { 'X-API-Key': apiKey }
    });
    return response.data;
  }

  async getApiKeys(partnerId: number, pageable?: any): Promise<ApiResponse<PaginatedResponse<APIKeyResponse>>> {
    const params = pageable ? { 
      page: pageable.page || 0, 
      size: pageable.size || 10,
      sort: pageable.sort || 'createdAt,desc'
    } : {};
    const response = await apiClient.get(`${this.baseUrl}/${partnerId}/api-keys`, { params });
    return response.data;
  }

  async getWebhooks(partnerId: number, pageable?: any): Promise<ApiResponse<PaginatedResponse<WebhookResponse>>> {
    const params = pageable ? { 
      page: pageable.page || 0, 
      size: pageable.size || 10,
      sort: pageable.sort || 'createdAt,desc'
    } : {};
    const response = await apiClient.get(`${this.baseUrl}/${partnerId}/webhooks`, { params });
    return response.data;
  }

  async testWebhook(partnerId: number, webhookId: number): Promise<ApiResponse<string>> {
    const response = await apiClient.post(`${this.baseUrl}/${partnerId}/webhooks/${webhookId}/test`);
    return response.data;
  }

  async getApiKeyUsage(partnerId: number, apiKeyId: number): Promise<ApiResponse<any>> {
    const response = await apiClient.get(`${this.baseUrl}/${partnerId}/api-keys/${apiKeyId}/usage`);
    return response.data;
  }

  // Utility methods
  getBusinessTypeDisplayName(type: BusinessType): string {
    const displayNames = {
      [BusinessType.CARGO_TRANSPORT]: 'Cargo Transport',
      [BusinessType.WHOLESALE_STORE]: 'Wholesale Store',
      [BusinessType.ECOMMERCE_PLATFORM]: 'E-commerce Platform',
      [BusinessType.DELIVERY_SERVICE]: 'Delivery Service',
      [BusinessType.MARKETPLACE]: 'Marketplace',
      [BusinessType.LOGISTICS_PROVIDER]: 'Logistics Provider',
      [BusinessType.RETAILER]: 'Retailer',
      [BusinessType.DISTRIBUTOR]: 'Distributor',
      [BusinessType.OTHER]: 'Other'
    };
    return displayNames[type] || type;
  }

  getPartnerStatusDisplayName(status: PartnerStatus): string {
    const displayNames = {
      [PartnerStatus.PENDING_VERIFICATION]: 'Pending Verification',
      [PartnerStatus.ACTIVE]: 'Active',
      [PartnerStatus.SUSPENDED]: 'Suspended',
      [PartnerStatus.DEACTIVATED]: 'Deactivated',
      [PartnerStatus.BANNED]: 'Banned'
    };
    return displayNames[status] || status;
  }

  getSubscriptionTierDisplayName(tier: SubscriptionTier): string {
    const displayNames = {
      [SubscriptionTier.FREE]: 'Free',
      [SubscriptionTier.BASIC]: 'Basic',
      [SubscriptionTier.PROFESSIONAL]: 'Professional',
      [SubscriptionTier.ENTERPRISE]: 'Enterprise'
    };
    return displayNames[tier] || tier;
  }
}

export const b2bService = new B2BService();
export default b2bService;