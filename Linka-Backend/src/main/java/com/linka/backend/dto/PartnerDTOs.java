package com.linka.backend.dto;

import jakarta.validation.constraints.*;
import com.linka.backend.entity.Partner;
import com.linka.backend.entity.PartnerAPIKey;
import com.linka.backend.entity.Webhook;
import com.linka.backend.entity.PartnerScope;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Data Transfer Objects for Partner/B2B API operations
 * These DTOs handle requests and responses for partner management
 */
public class PartnerDTOs {
    
    // Partner Registration and Management DTOs
    
    @lombok.Data
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    public static class PartnerRegistrationRequest {
        @NotBlank(message = "Business name is required")
        @Size(max = 200, message = "Business name cannot exceed 200 characters")
        private String businessName;
        
        @NotNull(message = "Business type is required")
        private Partner.BusinessType businessType;
        
        @NotBlank(message = "Contact email is required")
        @Email(message = "Invalid email format")
        private String contactEmail;
        
        @NotBlank(message = "Contact phone is required")
        private String contactPhone;
        
        @Size(max = 1000, message = "Description cannot exceed 1000 characters")
        private String description;
        
        @Pattern(regexp = "^https?://.*", message = "Website must be a valid URL")
        private String website;
        
        private String address;
        private String city;
        private String district;
        
        @NotBlank(message = "Country is required")
        private String country = "Uganda";
        
        private String taxId;
        private String businessLicense;
        private String timezone = "Africa/Kampala";
        private String preferredLanguage = "en";
        
        // Integration-specific configuration
        private IntegrationConfigRequest integrationConfig;
        
        // Requested scopes (will be reviewed/approved)
        private List<String> requestedScopes;
        
        // Explicit getters and setters for compatibility
        public String getBusinessName() { return businessName; }
        public void setBusinessName(String businessName) { this.businessName = businessName; }
        
        public Partner.BusinessType getBusinessType() { return businessType; }
        public void setBusinessType(Partner.BusinessType businessType) { this.businessType = businessType; }
        
        public String getContactEmail() { return contactEmail; }
        public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
        
        public String getContactPhone() { return contactPhone; }
        public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }
        
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        
        public String getWebsite() { return website; }
        public void setWebsite(String website) { this.website = website; }
        
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        
        public String getCountry() { return country; }
        public void setCountry(String country) { this.country = country; }
        
        public String getTaxId() { return taxId; }
        public void setTaxId(String taxId) { this.taxId = taxId; }
        
        public String getBusinessLicense() { return businessLicense; }
        public void setBusinessLicense(String businessLicense) { this.businessLicense = businessLicense; }
        
        public String getTimezone() { return timezone; }
        public void setTimezone(String timezone) { this.timezone = timezone; }
        
        public String getPreferredLanguage() { return preferredLanguage; }
        public void setPreferredLanguage(String preferredLanguage) { this.preferredLanguage = preferredLanguage; }
        
        public IntegrationConfigRequest getIntegrationConfig() { return integrationConfig; }
        public void setIntegrationConfig(IntegrationConfigRequest integrationConfig) { this.integrationConfig = integrationConfig; }
        
        public List<String> getRequestedScopes() { return requestedScopes; }
        public void setRequestedScopes(List<String> requestedScopes) { this.requestedScopes = requestedScopes; }
    }
    
    @lombok.Data
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    public static class PartnerUpdateRequest {
        @Size(max = 200, message = "Business name cannot exceed 200 characters")
        private String businessName;
        
        @Size(max = 1000, message = "Description cannot exceed 1000 characters")
        private String description;
        
        @Pattern(regexp = "^https?://.*", message = "Website must be a valid URL")
        private String website;
        
        private String address;
        private String city;
        private String district;
        
        private String taxId;
        private String businessLicense;
        private String timezone;
        private String preferredLanguage;
        
        private IntegrationConfigRequest integrationConfig;
        
        // Explicit getters and setters for compatibility
        public String getBusinessName() { return businessName; }
        public void setBusinessName(String businessName) { this.businessName = businessName; }
        
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        
        public String getWebsite() { return website; }
        public void setWebsite(String website) { this.website = website; }
        
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        
        public String getTaxId() { return taxId; }
        public void setTaxId(String taxId) { this.taxId = taxId; }
        
        public String getBusinessLicense() { return businessLicense; }
        public void setBusinessLicense(String businessLicense) { this.businessLicense = businessLicense; }
        
        public String getTimezone() { return timezone; }
        public void setTimezone(String timezone) { this.timezone = timezone; }
        
        public String getPreferredLanguage() { return preferredLanguage; }
        public void setPreferredLanguage(String preferredLanguage) { this.preferredLanguage = preferredLanguage; }
        
        public IntegrationConfigRequest getIntegrationConfig() { return integrationConfig; }
        public void setIntegrationConfig(IntegrationConfigRequest integrationConfig) { this.integrationConfig = integrationConfig; }
    }
    
    @lombok.Data
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    public static class IntegrationConfigRequest {
        private List<String> allowedListingTypes;
        private List<String> restrictedCategories;
        private boolean autoApproveListings = false;
        private boolean enableBulkOperations = false;
        private boolean enableRealTimeSync = false;
        private Map<String, Object> customSettings;
        
        // Explicit getters and setters for compatibility
        public List<String> getAllowedListingTypes() { return allowedListingTypes; }
        public void setAllowedListingTypes(List<String> allowedListingTypes) { this.allowedListingTypes = allowedListingTypes; }
        
        public List<String> getRestrictedCategories() { return restrictedCategories; }
        public void setRestrictedCategories(List<String> restrictedCategories) { this.restrictedCategories = restrictedCategories; }
        
        public boolean isAutoApproveListings() { return autoApproveListings; }
        public void setAutoApproveListings(boolean autoApproveListings) { this.autoApproveListings = autoApproveListings; }
        
        public boolean isEnableBulkOperations() { return enableBulkOperations; }
        public void setEnableBulkOperations(boolean enableBulkOperations) { this.enableBulkOperations = enableBulkOperations; }
        
        public boolean isEnableRealTimeSync() { return enableRealTimeSync; }
        public void setEnableRealTimeSync(boolean enableRealTimeSync) { this.enableRealTimeSync = enableRealTimeSync; }
        
        public Map<String, Object> getCustomSettings() { return customSettings; }
        public void setCustomSettings(Map<String, Object> customSettings) { this.customSettings = customSettings; }
    }
    
    public static class PartnerResponse {
        private Long id;
        private String businessName;
        private Partner.BusinessType businessType;
        private String contactEmail;
        private String contactPhone;
        private String description;
        private String website;
        private String address;
        private String city;
        private String district;
        private String country;
        private String taxId;
        private String businessLicense;
        private String logoUrl;
        private Partner.PartnerStatus status;
        private Partner.SubscriptionTier subscriptionTier;
        private int rateLimitPerMinute;
        private int burstCapacity;
        private int maxApiCallsPerDay;
        private int apiCallsToday;
        private LocalDateTime lastApiCallDate;
        private boolean webhookEnabled;
        private String timezone;
        private String preferredLanguage;
        private String apiVersion;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private LocalDateTime activatedAt;
        
        // Partner statistics
        private PartnerStatistics statistics;
        
        // Constructors
        public PartnerResponse() {}
        
        public PartnerResponse(Long id, String businessName, Partner.BusinessType businessType,
                             String contactEmail, String contactPhone, String description,
                             String website, String address, String city, String district,
                             String country, String taxId, String businessLicense, String logoUrl,
                             Partner.PartnerStatus status, Partner.SubscriptionTier subscriptionTier,
                             int rateLimitPerMinute, int burstCapacity, int maxApiCallsPerDay,
                             int apiCallsToday, LocalDateTime lastApiCallDate, boolean webhookEnabled,
                             String timezone, String preferredLanguage, String apiVersion,
                             LocalDateTime createdAt, LocalDateTime updatedAt, LocalDateTime activatedAt,
                             PartnerStatistics statistics) {
            this.id = id;
            this.businessName = businessName;
            this.businessType = businessType;
            this.contactEmail = contactEmail;
            this.contactPhone = contactPhone;
            this.description = description;
            this.website = website;
            this.address = address;
            this.city = city;
            this.district = district;
            this.country = country;
            this.taxId = taxId;
            this.businessLicense = businessLicense;
            this.logoUrl = logoUrl;
            this.status = status;
            this.subscriptionTier = subscriptionTier;
            this.rateLimitPerMinute = rateLimitPerMinute;
            this.burstCapacity = burstCapacity;
            this.maxApiCallsPerDay = maxApiCallsPerDay;
            this.apiCallsToday = apiCallsToday;
            this.lastApiCallDate = lastApiCallDate;
            this.webhookEnabled = webhookEnabled;
            this.timezone = timezone;
            this.preferredLanguage = preferredLanguage;
            this.apiVersion = apiVersion;
            this.createdAt = createdAt;
            this.updatedAt = updatedAt;
            this.activatedAt = activatedAt;
            this.statistics = statistics;
        }
        
        // Getters and Setters
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        
        public String getBusinessName() { return businessName; }
        public void setBusinessName(String businessName) { this.businessName = businessName; }
        
        public Partner.BusinessType getBusinessType() { return businessType; }
        public void setBusinessType(Partner.BusinessType businessType) { this.businessType = businessType; }
        
        public String getContactEmail() { return contactEmail; }
        public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
        
        public String getContactPhone() { return contactPhone; }
        public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }
        
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        
        public String getWebsite() { return website; }
        public void setWebsite(String website) { this.website = website; }
        
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        
        public String getCountry() { return country; }
        public void setCountry(String country) { this.country = country; }
        
        public String getTaxId() { return taxId; }
        public void setTaxId(String taxId) { this.taxId = taxId; }
        
        public String getBusinessLicense() { return businessLicense; }
        public void setBusinessLicense(String businessLicense) { this.businessLicense = businessLicense; }
        
        public String getLogoUrl() { return logoUrl; }
        public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }
        
        public Partner.PartnerStatus getStatus() { return status; }
        public void setStatus(Partner.PartnerStatus status) { this.status = status; }
        
        public Partner.SubscriptionTier getSubscriptionTier() { return subscriptionTier; }
        public void setSubscriptionTier(Partner.SubscriptionTier subscriptionTier) { this.subscriptionTier = subscriptionTier; }
        
        public int getRateLimitPerMinute() { return rateLimitPerMinute; }
        public void setRateLimitPerMinute(int rateLimitPerMinute) { this.rateLimitPerMinute = rateLimitPerMinute; }
        
        public int getBurstCapacity() { return burstCapacity; }
        public void setBurstCapacity(int burstCapacity) { this.burstCapacity = burstCapacity; }
        
        public int getMaxApiCallsPerDay() { return maxApiCallsPerDay; }
        public void setMaxApiCallsPerDay(int maxApiCallsPerDay) { this.maxApiCallsPerDay = maxApiCallsPerDay; }
        
        public int getApiCallsToday() { return apiCallsToday; }
        public void setApiCallsToday(int apiCallsToday) { this.apiCallsToday = apiCallsToday; }
        
        public LocalDateTime getLastApiCallDate() { return lastApiCallDate; }
        public void setLastApiCallDate(LocalDateTime lastApiCallDate) { this.lastApiCallDate = lastApiCallDate; }
        
        public boolean isWebhookEnabled() { return webhookEnabled; }
        public void setWebhookEnabled(boolean webhookEnabled) { this.webhookEnabled = webhookEnabled; }
        
        public String getTimezone() { return timezone; }
        public void setTimezone(String timezone) { this.timezone = timezone; }
        
        public String getPreferredLanguage() { return preferredLanguage; }
        public void setPreferredLanguage(String preferredLanguage) { this.preferredLanguage = preferredLanguage; }
        
        public String getApiVersion() { return apiVersion; }
        public void setApiVersion(String apiVersion) { this.apiVersion = apiVersion; }
        
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
        
        public LocalDateTime getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
        
        public LocalDateTime getActivatedAt() { return activatedAt; }
        public void setActivatedAt(LocalDateTime activatedAt) { this.activatedAt = activatedAt; }
        
        public PartnerStatistics getStatistics() { return statistics; }
        public void setStatistics(PartnerStatistics statistics) { this.statistics = statistics; }
    }
    
    @lombok.Data
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    public static class PartnerStatistics {
        private long totalApiCalls;
        private long successfulApiCalls;
        private long failedApiCalls;
        private double successRate;
        private int activeApiKeys;
        private int activeWebhooks;
        private LocalDateTime lastActivity;
        private String topUsedEndpoints;
        private Map<String, Integer> endpointUsage;
        
        // Explicit setters for compatibility
        public void setTotalApiCalls(long totalApiCalls) { this.totalApiCalls = totalApiCalls; }
        public void setSuccessfulApiCalls(Long successfulApiCalls) { this.successfulApiCalls = successfulApiCalls; }
        public void setFailedApiCalls(Long failedApiCalls) { this.failedApiCalls = failedApiCalls; }
        public void setSuccessRate(double successRate) { this.successRate = successRate; }
        public void setActiveApiKeys(int activeApiKeys) { this.activeApiKeys = activeApiKeys; }
        public void setActiveWebhooks(int activeWebhooks) { this.activeWebhooks = activeWebhooks; }
        public void setLastActivity(LocalDateTime lastActivity) { this.lastActivity = lastActivity; }
        public void setTopUsedEndpoints(String topUsedEndpoints) { this.topUsedEndpoints = topUsedEndpoints; }
        public void setEndpointUsage(Map<String, Integer> endpointUsage) { this.endpointUsage = endpointUsage; }
    }
    
    // API Key Management DTOs
    
    public static class APIKeyCreateRequest {
        @NotBlank(message = "API key name is required")
        @Size(max = 100, message = "API key name cannot exceed 100 characters")
        private String keyName;
        
        @NotNull(message = "Environment is required")
        private PartnerAPIKey.Environment environment;
        
        @Size(max = 500, message = "Description cannot exceed 500 characters")
        private String description;
        
        private int rateLimitPerMinute;
        private int maxRequestsPerDay;
        private LocalDateTime expiresAt;
        private List<String> allowedIPs;
        
        // Constructors
        public APIKeyCreateRequest() {}
        
        public APIKeyCreateRequest(String keyName, PartnerAPIKey.Environment environment, String description,
                                 int rateLimitPerMinute, int maxRequestsPerDay, LocalDateTime expiresAt,
                                 List<String> allowedIPs) {
            this.keyName = keyName;
            this.environment = environment;
            this.description = description;
            this.rateLimitPerMinute = rateLimitPerMinute;
            this.maxRequestsPerDay = maxRequestsPerDay;
            this.expiresAt = expiresAt;
            this.allowedIPs = allowedIPs;
        }
        
        // Getters and Setters
        public String getKeyName() { return keyName; }
        public void setKeyName(String keyName) { this.keyName = keyName; }
        
        public PartnerAPIKey.Environment getEnvironment() { return environment; }
        public void setEnvironment(PartnerAPIKey.Environment environment) { this.environment = environment; }
        
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        
        public int getRateLimitPerMinute() { return rateLimitPerMinute; }
        public void setRateLimitPerMinute(int rateLimitPerMinute) { this.rateLimitPerMinute = rateLimitPerMinute; }
        
        public int getMaxRequestsPerDay() { return maxRequestsPerDay; }
        public void setMaxRequestsPerDay(int maxRequestsPerDay) { this.maxRequestsPerDay = maxRequestsPerDay; }
        
        public LocalDateTime getExpiresAt() { return expiresAt; }
        public void setExpiresAt(LocalDateTime expiresAt) { this.expiresAt = expiresAt; }
        
        public List<String> getAllowedIPs() { return allowedIPs; }
        public void setAllowedIPs(List<String> allowedIPs) { this.allowedIPs = allowedIPs; }
    }
    
    public static class APIKeyResponse {
        private Long id;
        private String keyName;
        private String apiKey; // Full API key (only shown on creation)
        private String maskedApiKey; // Masked version for later requests
        private PartnerAPIKey.Environment environment;
        private String description;
        private LocalDateTime lastUsedAt;
        private String lastUsedIp;
        private long usageCount;
        private int rateLimitPerMinute;
        private int maxRequestsPerDay;
        private int requestsToday;
        private LocalDateTime dailyResetDate;
        private boolean active;
        private LocalDateTime expiresAt;
        private LocalDateTime createdAt;
        private LocalDateTime revokedAt;
        
        // Constructors
        public APIKeyResponse() {}
        
        public APIKeyResponse(Long id, String keyName, String apiKey, String maskedApiKey,
                            PartnerAPIKey.Environment environment, String description,
                            LocalDateTime lastUsedAt, String lastUsedIp, long usageCount,
                            int rateLimitPerMinute, int maxRequestsPerDay, int requestsToday,
                            LocalDateTime dailyResetDate, boolean active, LocalDateTime expiresAt,
                            LocalDateTime createdAt, LocalDateTime revokedAt) {
            this.id = id;
            this.keyName = keyName;
            this.apiKey = apiKey;
            this.maskedApiKey = maskedApiKey;
            this.environment = environment;
            this.description = description;
            this.lastUsedAt = lastUsedAt;
            this.lastUsedIp = lastUsedIp;
            this.usageCount = usageCount;
            this.rateLimitPerMinute = rateLimitPerMinute;
            this.maxRequestsPerDay = maxRequestsPerDay;
            this.requestsToday = requestsToday;
            this.dailyResetDate = dailyResetDate;
            this.active = active;
            this.expiresAt = expiresAt;
            this.createdAt = createdAt;
            this.revokedAt = revokedAt;
        }
        
        // Getters and Setters
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        
        public String getKeyName() { return keyName; }
        public void setKeyName(String keyName) { this.keyName = keyName; }
        
        public String getApiKey() { return apiKey; }
        public void setApiKey(String apiKey) { this.apiKey = apiKey; }
        
        public String getMaskedApiKey() { return maskedApiKey; }
        public void setMaskedApiKey(String maskedApiKey) { this.maskedApiKey = maskedApiKey; }
        
        public PartnerAPIKey.Environment getEnvironment() { return environment; }
        public void setEnvironment(PartnerAPIKey.Environment environment) { this.environment = environment; }
        
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        
        public LocalDateTime getLastUsedAt() { return lastUsedAt; }
        public void setLastUsedAt(LocalDateTime lastUsedAt) { this.lastUsedAt = lastUsedAt; }
        
        public String getLastUsedIp() { return lastUsedIp; }
        public void setLastUsedIp(String lastUsedIp) { this.lastUsedIp = lastUsedIp; }
        
        public long getUsageCount() { return usageCount; }
        public void setUsageCount(long usageCount) { this.usageCount = usageCount; }
        
        public int getRateLimitPerMinute() { return rateLimitPerMinute; }
        public void setRateLimitPerMinute(int rateLimitPerMinute) { this.rateLimitPerMinute = rateLimitPerMinute; }
        
        public int getMaxRequestsPerDay() { return maxRequestsPerDay; }
        public void setMaxRequestsPerDay(int maxRequestsPerDay) { this.maxRequestsPerDay = maxRequestsPerDay; }
        
        public int getRequestsToday() { return requestsToday; }
        public void setRequestsToday(int requestsToday) { this.requestsToday = requestsToday; }
        
        public LocalDateTime getDailyResetDate() { return dailyResetDate; }
        public void setDailyResetDate(LocalDateTime dailyResetDate) { this.dailyResetDate = dailyResetDate; }
        
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        
        public LocalDateTime getExpiresAt() { return expiresAt; }
        public void setExpiresAt(LocalDateTime expiresAt) { this.expiresAt = expiresAt; }
        
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
        
        public LocalDateTime getRevokedAt() { return revokedAt; }
        public void setRevokedAt(LocalDateTime revokedAt) { this.revokedAt = revokedAt; }
    }
    
    public static class APIKeyUsageResponse {
        private String maskedApiKey;
        private PartnerAPIKey.Environment environment;
        private long totalUsage;
        private int requestsToday;
        private LocalDateTime lastUsedAt;
        private LocalDateTime dailyResetDate;
        private int rateLimitPerMinute;
        private int maxRequestsPerDay;
        private double usagePercentage;
        private boolean withinLimits;
        private Map<String, Integer> endpointUsage;
        
        // Constructors
        public APIKeyUsageResponse() {}
        
        public APIKeyUsageResponse(String maskedApiKey, PartnerAPIKey.Environment environment,
                                 long totalUsage, int requestsToday, LocalDateTime lastUsedAt,
                                 LocalDateTime dailyResetDate, int rateLimitPerMinute,
                                 int maxRequestsPerDay, double usagePercentage, boolean withinLimits,
                                 Map<String, Integer> endpointUsage) {
            this.maskedApiKey = maskedApiKey;
            this.environment = environment;
            this.totalUsage = totalUsage;
            this.requestsToday = requestsToday;
            this.lastUsedAt = lastUsedAt;
            this.dailyResetDate = dailyResetDate;
            this.rateLimitPerMinute = rateLimitPerMinute;
            this.maxRequestsPerDay = maxRequestsPerDay;
            this.usagePercentage = usagePercentage;
            this.withinLimits = withinLimits;
            this.endpointUsage = endpointUsage;
        }
        
        // Getters and Setters
        public String getMaskedApiKey() { return maskedApiKey; }
        public void setMaskedApiKey(String maskedApiKey) { this.maskedApiKey = maskedApiKey; }
        
        public PartnerAPIKey.Environment getEnvironment() { return environment; }
        public void setEnvironment(PartnerAPIKey.Environment environment) { this.environment = environment; }
        
        public long getTotalUsage() { return totalUsage; }
        public void setTotalUsage(long totalUsage) { this.totalUsage = totalUsage; }
        
        public int getRequestsToday() { return requestsToday; }
        public void setRequestsToday(int requestsToday) { this.requestsToday = requestsToday; }
        
        public LocalDateTime getLastUsedAt() { return lastUsedAt; }
        public void setLastUsedAt(LocalDateTime lastUsedAt) { this.lastUsedAt = lastUsedAt; }
        
        public LocalDateTime getDailyResetDate() { return dailyResetDate; }
        public void setDailyResetDate(LocalDateTime dailyResetDate) { this.dailyResetDate = dailyResetDate; }
        
        public int getRateLimitPerMinute() { return rateLimitPerMinute; }
        public void setRateLimitPerMinute(int rateLimitPerMinute) { this.rateLimitPerMinute = rateLimitPerMinute; }
        
        public int getMaxRequestsPerDay() { return maxRequestsPerDay; }
        public void setMaxRequestsPerDay(int maxRequestsPerDay) { this.maxRequestsPerDay = maxRequestsPerDay; }
        
        public double getUsagePercentage() { return usagePercentage; }
        public void setUsagePercentage(double usagePercentage) { this.usagePercentage = usagePercentage; }
        
        public boolean isWithinLimits() { return withinLimits; }
        public void setWithinLimits(boolean withinLimits) { this.withinLimits = withinLimits; }
        
        public Map<String, Integer> getEndpointUsage() { return endpointUsage; }
        public void setEndpointUsage(Map<String, Integer> endpointUsage) { this.endpointUsage = endpointUsage; }
    }
    
    // Webhook Management DTOs
    
    @lombok.Data
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    public static class WebhookCreateRequest {
        @NotBlank(message = "Webhook name is required")
        @Size(max = 100, message = "Webhook name cannot exceed 100 characters")
        private String webhookName;
        
        @NotBlank(message = "Endpoint URL is required")
        @Pattern(regexp = "^https?://.*", message = "Endpoint URL must be a valid URL")
        private String endpointUrl;
        
        @NotNull(message = "Event types are required")
        @Size(min = 1, message = "At least one event type must be specified")
        private List<String> eventTypes;
        
        @Size(max = 500, message = "Description cannot exceed 500 characters")
        private String description;
        
        private int retryAttempts = 3;
        private int timeoutSeconds = 30;
        private int rateLimitPerMinute = 60;
        private int burstCapacity = 10;
        
        // Advanced filtering and headers
        private String filters; // JSON string
        private String headers; // JSON string
        
        // Explicit getters and setters for compatibility
        public String getWebhookName() { return webhookName; }
        public void setWebhookName(String webhookName) { this.webhookName = webhookName; }
        
        public String getEndpointUrl() { return endpointUrl; }
        public void setEndpointUrl(String endpointUrl) { this.endpointUrl = endpointUrl; }
        
        public List<String> getEventTypes() { return eventTypes; }
        public void setEventTypes(List<String> eventTypes) { this.eventTypes = eventTypes; }
        
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        
        public int getRetryAttempts() { return retryAttempts; }
        public void setRetryAttempts(int retryAttempts) { this.retryAttempts = retryAttempts; }
        
        public int getTimeoutSeconds() { return timeoutSeconds; }
        public void setTimeoutSeconds(int timeoutSeconds) { this.timeoutSeconds = timeoutSeconds; }
        
        public int getRateLimitPerMinute() { return rateLimitPerMinute; }
        public void setRateLimitPerMinute(int rateLimitPerMinute) { this.rateLimitPerMinute = rateLimitPerMinute; }
        
        public int getBurstCapacity() { return burstCapacity; }
        public void setBurstCapacity(int burstCapacity) { this.burstCapacity = burstCapacity; }
        
        public String getFilters() { return filters; }
        public void setFilters(String filters) { this.filters = filters; }
        
        public String getHeaders() { return headers; }
        public void setHeaders(String headers) { this.headers = headers; }
    }
    
    @lombok.Data
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    public static class WebhookResponse {
        private Long id;
        private String webhookName;
        private String endpointUrl;
        private List<String> eventTypes;
        private Webhook.WebhookStatus status;
        private String description;
        private int retryAttempts;
        private int timeoutSeconds;
        private double successRate;
        private long totalDeliveries;
        private long successfulDeliveries;
        private long failedDeliveries;
        private LocalDateTime lastDeliveryAt;
        private LocalDateTime lastSuccessfulDeliveryAt;
        private LocalDateTime lastFailedDeliveryAt;
        private String lastErrorMessage;
        private int rateLimitPerMinute;
        private int burstCapacity;
        private boolean active;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        
        // Explicit setters for compatibility
        public void setId(Long id) { this.id = id; }
        public void setWebhookName(String webhookName) { this.webhookName = webhookName; }
        public void setEndpointUrl(String endpointUrl) { this.endpointUrl = endpointUrl; }
        public void setEventTypes(List<String> eventTypes) { this.eventTypes = eventTypes; }
        public void setStatus(Webhook.WebhookStatus status) { this.status = status; }
        public void setDescription(String description) { this.description = description; }
        public void setRetryAttempts(int retryAttempts) { this.retryAttempts = retryAttempts; }
        public void setTimeoutSeconds(int timeoutSeconds) { this.timeoutSeconds = timeoutSeconds; }
        public void setSuccessRate(Double successRate) { this.successRate = successRate; }
        public void setTotalDeliveries(long totalDeliveries) { this.totalDeliveries = totalDeliveries; }
        public void setSuccessfulDeliveries(long successfulDeliveries) { this.successfulDeliveries = successfulDeliveries; }
        public void setFailedDeliveries(long failedDeliveries) { this.failedDeliveries = failedDeliveries; }
        public void setLastDeliveryAt(LocalDateTime lastDeliveryAt) { this.lastDeliveryAt = lastDeliveryAt; }
        public void setLastSuccessfulDeliveryAt(LocalDateTime lastSuccessfulDeliveryAt) { this.lastSuccessfulDeliveryAt = lastSuccessfulDeliveryAt; }
        public void setLastFailedDeliveryAt(LocalDateTime lastFailedDeliveryAt) { this.lastFailedDeliveryAt = lastFailedDeliveryAt; }
        public void setLastErrorMessage(String lastErrorMessage) { this.lastErrorMessage = lastErrorMessage; }
        public void setRateLimitPerMinute(int rateLimitPerMinute) { this.rateLimitPerMinute = rateLimitPerMinute; }
        public void setBurstCapacity(int burstCapacity) { this.burstCapacity = burstCapacity; }
        public void setActive(boolean active) { this.active = active; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
        public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    }
    
    public static class WebhookDeliveryResponse {
        private Long id;
        private String webhookName;
        private String eventType;
        private boolean success;
        private String responseStatus;
        private LocalDateTime deliveredAt;
        private int retryCount;
        private String errorMessage;
        private String requestPayload;
        private String responseBody;
        
        // NoArgsConstructor for Lombok compatibility
        public WebhookDeliveryResponse() {}
        
        // All Args Constructor for compatibility
        public WebhookDeliveryResponse(Long id, String webhookName, String eventType, boolean success, 
                                     String responseStatus, LocalDateTime deliveredAt, int retryCount, 
                                     String errorMessage, String requestPayload, String responseBody) {
            this.id = id;
            this.webhookName = webhookName;
            this.eventType = eventType;
            this.success = success;
            this.responseStatus = responseStatus;
            this.deliveredAt = deliveredAt;
            this.retryCount = retryCount;
            this.errorMessage = errorMessage;
            this.requestPayload = requestPayload;
            this.responseBody = responseBody;
        }
        
        // Getters and Setters
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        
        public String getWebhookName() { return webhookName; }
        public void setWebhookName(String webhookName) { this.webhookName = webhookName; }
        
        public String getEventType() { return eventType; }
        public void setEventType(String eventType) { this.eventType = eventType; }
        
        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        
        public String getResponseStatus() { return responseStatus; }
        public void setResponseStatus(String responseStatus) { this.responseStatus = responseStatus; }
        
        public LocalDateTime getDeliveredAt() { return deliveredAt; }
        public void setDeliveredAt(LocalDateTime deliveredAt) { this.deliveredAt = deliveredAt; }
        
        public int getRetryCount() { return retryCount; }
        public void setRetryCount(int retryCount) { this.retryCount = retryCount; }
        
        public String getErrorMessage() { return errorMessage; }
        public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
        
        public String getRequestPayload() { return requestPayload; }
        public void setRequestPayload(String requestPayload) { this.requestPayload = requestPayload; }
        
        public String getResponseBody() { return responseBody; }
        public void setResponseBody(String responseBody) { this.responseBody = responseBody; }
    }
    
    // Scope Management DTOs
    
    @lombok.Data
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    public static class ScopeManagementRequest {
        @NotBlank(message = "Scope name is required")
        private String scopeName;
        
        private String description;
        private boolean granted;
        private LocalDateTime expiresAt;
        private String conditions; // JSON string
        private Integer rateLimitOverride;
        private Integer dailyLimitOverride;
    }
    
    @lombok.Data
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    public static class ScopeResponse {
        private Long id;
        private String scopeName;
        private String description;
        private boolean granted;
        private LocalDateTime grantedAt;
        private LocalDateTime revokedAt;
        private LocalDateTime expiresAt;
        private String conditions;
        private Integer rateLimitOverride;
        private Integer dailyLimitOverride;
        private long usageCount;
        private LocalDateTime lastUsedAt;
        private boolean canUse;
        private boolean isExpired;
        private boolean isRevoked;
    }
    
    // Business Integration DTOs
    
    @lombok.Data
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    public static class BusinessIntegrationRequest {
        @NotBlank(message = "Integration type is required")
        private String integrationType; // CARGO, WHOLESALE, ECOMMERCE, DELIVERY
        
        @NotNull(message = "Configuration is required")
        private Map<String, Object> configuration;
        
        private List<String> requiredScopes;
        private boolean enableWebhooks = true;
        private String callbackUrl;
    }
    
    @lombok.Data
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    public static class BusinessIntegrationResponse {
        private String integrationType;
        private boolean success;
        private String message;
        private Map<String, Object> configuration;
        private List<String> grantedScopes;
        private List<String> webhookEndpoints;
        private String apiBaseUrl;
        private String documentationUrl;
        private LocalDateTime setupDate;
    }
    
    // Rate Limiting and Usage DTOs
    
    public static class RateLimitStatusResponse {
        private int requestsPerMinute;
        private int burstCapacity;
        private int requestsThisMinute;
        private int remainingRequestsThisMinute;
        private long resetTimeInSeconds;
        private boolean rateLimited;
        private String limitType; // PARTNER, API_KEY, SCOPE
        
        // Constructors
        public RateLimitStatusResponse() {}
        
        public RateLimitStatusResponse(int requestsPerMinute, int burstCapacity, int requestsThisMinute,
                                     int remainingRequestsThisMinute, long resetTimeInSeconds,
                                     boolean rateLimited, String limitType) {
            this.requestsPerMinute = requestsPerMinute;
            this.burstCapacity = burstCapacity;
            this.requestsThisMinute = requestsThisMinute;
            this.remainingRequestsThisMinute = remainingRequestsThisMinute;
            this.resetTimeInSeconds = resetTimeInSeconds;
            this.rateLimited = rateLimited;
            this.limitType = limitType;
        }
        
        // Getters and Setters
        public int getRequestsPerMinute() { return requestsPerMinute; }
        public void setRequestsPerMinute(int requestsPerMinute) { this.requestsPerMinute = requestsPerMinute; }
        
        public int getBurstCapacity() { return burstCapacity; }
        public void setBurstCapacity(int burstCapacity) { this.burstCapacity = burstCapacity; }
        
        public int getRequestsThisMinute() { return requestsThisMinute; }
        public void setRequestsThisMinute(int requestsThisMinute) { this.requestsThisMinute = requestsThisMinute; }
        
        public int getRemainingRequestsThisMinute() { return remainingRequestsThisMinute; }
        public void setRemainingRequestsThisMinute(int remainingRequestsThisMinute) { this.remainingRequestsThisMinute = remainingRequestsThisMinute; }
        
        public long getResetTimeInSeconds() { return resetTimeInSeconds; }
        public void setResetTimeInSeconds(long resetTimeInSeconds) { this.resetTimeInSeconds = resetTimeInSeconds; }
        
        public boolean isRateLimited() { return rateLimited; }
        public void setRateLimited(boolean rateLimited) { this.rateLimited = rateLimited; }
        
        public String getLimitType() { return limitType; }
        public void setLimitType(String limitType) { this.limitType = limitType; }
    }
    
    @lombok.Data
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    public static class UsageReportResponse {
        private LocalDateTime reportDate;
        private long totalApiCalls;
        private long successfulCalls;
        private long failedCalls;
        private double successRate;
        private Map<String, Integer> endpointUsage;
        private Map<String, Integer> errorTypes;
        private List<UsageDetail> topEndpoints;
        private UsageSummary summary;
        
        // Explicit setters for compatibility
        public void setReportDate(LocalDateTime reportDate) { this.reportDate = reportDate; }
        public void setTotalApiCalls(int totalApiCalls) { this.totalApiCalls = totalApiCalls; }
        public void setSuccessfulCalls(Long successfulCalls) { this.successfulCalls = successfulCalls; }
        public void setFailedCalls(Long failedCalls) { this.failedCalls = failedCalls; }
        public void setSuccessRate(double successRate) { this.successRate = successRate; }
        public void setEndpointUsage(Map<String, Integer> endpointUsage) { this.endpointUsage = endpointUsage; }
        public void setErrorTypes(Map<String, Integer> errorTypes) { this.errorTypes = errorTypes; }
        public void setTopEndpoints(List<UsageDetail> topEndpoints) { this.topEndpoints = topEndpoints; }
        public void setSummary(UsageSummary summary) { this.summary = summary; }
    }
    
    public static class UsageDetail {
        private String endpoint;
        private int callCount;
        private double averageResponseTime;
        private long successCount;
        private long errorCount;
        
        // NoArgsConstructor for Lombok compatibility
        public UsageDetail() {}
        
        // All Args Constructor for compatibility
        public UsageDetail(String endpoint, int callCount, double averageResponseTime, long successCount, long errorCount) {
            this.endpoint = endpoint;
            this.callCount = callCount;
            this.averageResponseTime = averageResponseTime;
            this.successCount = successCount;
            this.errorCount = errorCount;
        }
        
        // Getters and Setters
        public String getEndpoint() { return endpoint; }
        public void setEndpoint(String endpoint) { this.endpoint = endpoint; }
        
        public int getCallCount() { return callCount; }
        public void setCallCount(int callCount) { this.callCount = callCount; }
        
        public double getAverageResponseTime() { return averageResponseTime; }
        public void setAverageResponseTime(double averageResponseTime) { this.averageResponseTime = averageResponseTime; }
        
        public long getSuccessCount() { return successCount; }
        public void setSuccessCount(long successCount) { this.successCount = successCount; }
        
        public long getErrorCount() { return errorCount; }
        public void setErrorCount(long errorCount) { this.errorCount = errorCount; }
    }
    
    @lombok.Data
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    public static class UsageSummary {
        private String period;
        private BigDecimal totalCost;
        private int peakConcurrentUsers;
        private String busiestHour;
        private String topError;
        
        // Explicit setters for compatibility
        public void setPeriod(String period) { this.period = period; }
        public void setTotalCost(BigDecimal totalCost) { this.totalCost = totalCost; }
        public void setPeakConcurrentUsers(int peakConcurrentUsers) { this.peakConcurrentUsers = peakConcurrentUsers; }
        public void setBusiestHour(String busiestHour) { this.busiestHour = busiestHour; }
        public void setTopError(String topError) { this.topError = topError; }
    }
    
    // Generic API Response DTOs
    
    @lombok.Data
    @lombok.NoArgsConstructor
    public static class ApiResponse<T> {
        private boolean success;
        private T data;
        private String message;
        private String errorCode;
        private LocalDateTime timestamp;
        
        // Constructor for static factory methods
        public ApiResponse(boolean success, T data, String message, String errorCode, LocalDateTime timestamp) {
            this.success = success;
            this.data = data;
            this.message = message;
            this.errorCode = errorCode;
            this.timestamp = timestamp;
        }
        
        public static <T> ApiResponse<T> success(T data) {
            return new ApiResponse<T>(true, data, "Success", null, LocalDateTime.now());
        }
        
        public static <T> ApiResponse<T> success(T data, String message) {
            return new ApiResponse<T>(true, data, message, null, LocalDateTime.now());
        }
        
        public static <T> ApiResponse<T> error(String message, String errorCode) {
            return new ApiResponse<T>(false, null, message, errorCode, LocalDateTime.now());
        }
    }
    
    @lombok.Data
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    public static class PaginatedResponse<T> {
        private List<T> data;
        private int currentPage;
        private int pageSize;
        private long totalElements;
        private int totalPages;
        private boolean hasNext;
        private boolean hasPrevious;
        
        // Explicit setter methods for compatibility
        public void setData(List<T> data) {
            this.data = data;
        }
        
        public void setCurrentPage(int currentPage) {
            this.currentPage = currentPage;
        }
        
        public void setPageSize(int pageSize) {
            this.pageSize = pageSize;
        }
        
        public void setTotalElements(long totalElements) {
            this.totalElements = totalElements;
        }
        
        public void setTotalPages(int totalPages) {
            this.totalPages = totalPages;
        }
        
        public void setHasNext(boolean hasNext) {
            this.hasNext = hasNext;
        }
        
        public void setHasPrevious(boolean hasPrevious) {
            this.hasPrevious = hasPrevious;
        }
    }
    
    // Error Response DTOs
    
    @lombok.Data
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    public static class ApiErrorResponse {
        private String error;
        private String message;
        private String errorCode;
        private String details;
        private String timestamp;
        private String path;
        private Map<String, Object> metadata;
    }
}