package com.linka.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.linka.backend.util.JsonConverter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Represents a business partner that integrates with Linka platform
 * Supports cargo transporters, wholesale stores, ecommerce apps, delivery services
 */
@Entity
@Table(name = "partners")
public class Partner {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Business name is required")
    @Size(max = 200, message = "Business name cannot exceed 200 characters")
    @Column(name = "business_name", nullable = false)
    private String businessName;
    
    @NotBlank(message = "Business type is required")
    @Enumerated(EnumType.STRING)
    @Column(name = "business_type", nullable = false)
    private BusinessType businessType;
    
    @NotBlank(message = "Contact email is required")
    @Email(message = "Invalid email format")
    @Column(name = "contact_email", nullable = false)
    private String contactEmail;
    
    @NotBlank(message = "Contact phone is required")
    @Column(name = "contact_phone", nullable = false)
    private String contactPhone;
    
    @Column(name = "description")
    private String description;
    
    @Column(name = "website")
    private String website;
    
    @Column(name = "address")
    private String address;
    
    @Column(name = "city")
    private String city;
    
    @Column(name = "district")
    private String district;
    
    @Column(name = "country", nullable = false)
    private String country = "Uganda";
    
    @Column(name = "tax_id")
    private String taxId;
    
    @Column(name = "business_license")
    private String businessLicense;
    
    @Column(name = "logo_url")
    private String logoUrl;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private PartnerStatus status = PartnerStatus.PENDING_VERIFICATION;
    
    @Column(name = "subscription_tier", nullable = false)
    @Enumerated(EnumType.STRING)
    private SubscriptionTier subscriptionTier = SubscriptionTier.FREE;
    
    @Column(name = "rate_limit_per_minute", nullable = false)
    private int rateLimitPerMinute = 60;
    
    @Column(name = "burst_capacity", nullable = false)
    private int burstCapacity = 100;
    
    @Column(name = "max_api_calls_per_day", nullable = false)
    private int maxApiCallsPerDay = 1000;
    
    @Column(name = "api_calls_today", nullable = false)
    private int apiCallsToday = 0;
    
    @Column(name = "last_api_call_date")
    private LocalDateTime lastApiCallDate;
    
    @Column(name = "webhook_url")
    private String webhookUrl;
    
    @Column(name = "webhook_secret")
    private String webhookSecret;
    
    @Column(name = "webhook_enabled", nullable = false)
    private boolean webhookEnabled = false;
    
    @Column(name = "integration_config")
    @Convert(converter = JsonConverter.class)
    private IntegrationConfig integrationConfig;
    
    @Column(name = "allowed_ips", nullable = true)
    @Convert(converter = JsonConverter.class)
    private List<String> allowedIPs = new ArrayList<>();
    
    @Column(name = "timezone", nullable = false)
    private String timezone = "Africa/Kampala";
    
    @Column(name = "preferred_language", nullable = false)
    private String preferredLanguage = "en";
    
    @Column(name = "api_version", nullable = false)
    private String apiVersion = "v1";
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
    
    @Column(name = "activated_at")
    private LocalDateTime activatedAt;
    
    @Column(name = "suspended_at")
    private LocalDateTime suspendedAt;
    
    @Column(name = "deactivated_at")
    private LocalDateTime deactivatedAt;
    
    @JsonIgnore
    @OneToMany(mappedBy = "partner", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<PartnerAPIKey> apiKeys = new ArrayList<>();
    
    @JsonIgnore
    @OneToMany(mappedBy = "partner", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Webhook> webhooks = new ArrayList<>();
    
    @JsonIgnore
    @OneToMany(mappedBy = "partner", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<PartnerScope> scopes = new ArrayList<>();
    
    // Constructors
    public Partner() {}
    
    public Partner(String businessName, BusinessType businessType, String contactEmail, String contactPhone) {
        this.businessName = businessName;
        this.businessType = businessType;
        this.contactEmail = contactEmail;
        this.contactPhone = contactPhone;
    }
    
    // Enum definitions
    public enum BusinessType {
        CARGO_TRANSPORT("Cargo Transport"),
        WHOLESALE_STORE("Wholesale Store"),
        ECOMMERCE_PLATFORM("E-commerce Platform"),
        DELIVERY_SERVICE("Delivery Service"),
        MARKETPLACE("Marketplace"),
        LOGISTICS_PROVIDER("Logistics Provider"),
        RETAILER("Retailer"),
        DISTRIBUTOR("Distributor"),
        OTHER("Other");
        
        private final String displayName;
        
        BusinessType(String displayName) {
            this.displayName = displayName;
        }
        
        public String getDisplayName() {
            return displayName;
        }
    }
    
    public enum PartnerStatus {
        PENDING_VERIFICATION,
        ACTIVE,
        SUSPENDED,
        DEACTIVATED,
        BANNED
    }
    
    public enum SubscriptionTier {
        FREE(60, 100, 1000),      // rateLimit, burstCapacity, dailyCalls
        BASIC(120, 200, 5000),
        PROFESSIONAL(300, 500, 25000),
        ENTERPRISE(1000, 1500, 100000);
        
        private final int rateLimitPerMinute;
        private final int burstCapacity;
        private final int maxApiCallsPerDay;
        
        SubscriptionTier(int rateLimit, int burst, int dailyCalls) {
            this.rateLimitPerMinute = rateLimit;
            this.burstCapacity = burst;
            this.maxApiCallsPerDay = dailyCalls;
        }
        
        public int getRateLimitPerMinute() { return rateLimitPerMinute; }
        public int getBurstCapacity() { return burstCapacity; }
        public int getMaxApiCallsPerDay() { return maxApiCallsPerDay; }
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getBusinessName() { return businessName; }
    public void setBusinessName(String businessName) { this.businessName = businessName; }
    
    public BusinessType getBusinessType() { return businessType; }
    public void setBusinessType(BusinessType businessType) { this.businessType = businessType; }
    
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
    
    public PartnerStatus getStatus() { return status; }
    public void setStatus(PartnerStatus status) { this.status = status; }
    
    public SubscriptionTier getSubscriptionTier() { return subscriptionTier; }
    public void setSubscriptionTier(SubscriptionTier subscriptionTier) { this.subscriptionTier = subscriptionTier; }
    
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
    
    public String getWebhookUrl() { return webhookUrl; }
    public void setWebhookUrl(String webhookUrl) { this.webhookUrl = webhookUrl; }
    
    public String getWebhookSecret() { return webhookSecret; }
    public void setWebhookSecret(String webhookSecret) { this.webhookSecret = webhookSecret; }
    
    public boolean isWebhookEnabled() { return webhookEnabled; }
    public void setWebhookEnabled(boolean webhookEnabled) { this.webhookEnabled = webhookEnabled; }
    
    public IntegrationConfig getIntegrationConfig() { return integrationConfig; }
    public void setIntegrationConfig(IntegrationConfig integrationConfig) { this.integrationConfig = integrationConfig; }
    
    public List<String> getAllowedIPs() { return allowedIPs; }
    public void setAllowedIPs(List<String> allowedIPs) { this.allowedIPs = allowedIPs; }
    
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
    
    public LocalDateTime getSuspendedAt() { return suspendedAt; }
    public void setSuspendedAt(LocalDateTime suspendedAt) { this.suspendedAt = suspendedAt; }
    
    public LocalDateTime getDeactivatedAt() { return deactivatedAt; }
    public void setDeactivatedAt(LocalDateTime deactivatedAt) { this.deactivatedAt = deactivatedAt; }
    
    public List<PartnerAPIKey> getApiKeys() { return apiKeys; }
    public void setApiKeys(List<PartnerAPIKey> apiKeys) { this.apiKeys = apiKeys; }
    
    public List<Webhook> getWebhooks() { return webhooks; }
    public void setWebhooks(List<Webhook> webhooks) { this.webhooks = webhooks; }
    
    public List<PartnerScope> getScopes() { return scopes; }
    public void setScopes(List<PartnerScope> scopes) { this.scopes = scopes; }
    
    // Helper methods
    public boolean isActive() {
        return status == PartnerStatus.ACTIVE;
    }
    
    public boolean isSuspended() {
        return status == PartnerStatus.SUSPENDED;
    }
    
    public boolean canMakeApiCall() {
        return isActive() && (apiCallsToday < maxApiCallsPerDay);
    }
    
    public void incrementApiCalls() {
        this.apiCallsToday++;
        this.lastApiCallDate = LocalDateTime.now();
    }
    
    public void resetDailyApiCalls() {
        this.apiCallsToday = 0;
    }
    
    public boolean hasScope(String scopeName) {
        return scopes.stream()
            .anyMatch(scope -> scope.getScopeName().equals(scopeName) && scope.isGranted());
    }
    
    public void addScope(PartnerScope scope) {
        if (!hasScope(scope.getScopeName())) {
            scopes.add(scope);
        }
    }
    
    public void removeScope(String scopeName) {
        scopes.removeIf(scope -> scope.getScopeName().equals(scopeName));
    }
    
    // Integration configuration class
    public static class IntegrationConfig {
        private List<String> allowedListingTypes = new ArrayList<>();
        private List<String> restrictedCategories = new ArrayList<>();
        private boolean autoApproveListings = false;
        private boolean enableBulkOperations = false;
        private boolean enableRealTimeSync = false;
        private Map<String, Object> customSettings = new HashMap<>();
        
        // Constructors
        public IntegrationConfig() {}
        
        // Getters and Setters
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
}