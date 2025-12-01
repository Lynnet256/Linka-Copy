package com.linka.backend.service;

import com.linka.backend.dto.PartnerDTOs.*;
import com.linka.backend.entity.Partner;
import com.linka.backend.entity.PartnerAPIKey;
import com.linka.backend.entity.Webhook;
import com.linka.backend.entity.PartnerScope;
import com.linka.backend.repository.PartnerRepository;
import com.linka.backend.repository.PartnerAPIKeyRepository;
import com.linka.backend.repository.WebhookRepository;
import com.linka.backend.repository.PartnerScopeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Service for managing partner businesses and B2B operations
 * Handles partner registration, updates, status management, and business logic
 */
@Service
@Transactional
public class PartnerService {
    
    @Autowired
    private PartnerRepository partnerRepository;
    
    @Autowired
    private PartnerAPIKeyRepository apiKeyRepository;
    
    @Autowired
    private WebhookRepository webhookRepository;
    
    @Autowired
    private PartnerScopeRepository scopeRepository;
    
    @Autowired
    private EmailService emailService;
    
    /**
     * Register a new partner business
     */
    public PartnerResponse registerPartner(PartnerRegistrationRequest request) {
        // Validate business name uniqueness
        if (partnerRepository.existsByBusinessNameIgnoreCase(request.getBusinessName())) {
            throw new IllegalArgumentException("Business name already exists");
        }
        
        // Validate contact email uniqueness
        if (partnerRepository.existsByContactEmail(request.getContactEmail())) {
            throw new IllegalArgumentException("Contact email already exists");
        }
        
        // Create partner entity
        Partner partner = new Partner();
        partner.setBusinessName(request.getBusinessName());
        partner.setBusinessType(request.getBusinessType());
        partner.setContactEmail(request.getContactEmail());
        partner.setContactPhone(request.getContactPhone());
        partner.setDescription(request.getDescription());
        partner.setWebsite(request.getWebsite());
        partner.setAddress(request.getAddress());
        partner.setCity(request.getCity());
        partner.setDistrict(request.getDistrict());
        partner.setCountry(request.getCountry());
        partner.setTaxId(request.getTaxId());
        partner.setBusinessLicense(request.getBusinessLicense());
        partner.setTimezone(request.getTimezone());
        partner.setPreferredLanguage(request.getPreferredLanguage());
        
        // Set subscription tier based on business type
        partner.setSubscriptionTier(determineSubscriptionTier(request.getBusinessType()));
        
        // Set rate limits based on subscription tier
        partner.setRateLimitPerMinute(partner.getSubscriptionTier().getRateLimitPerMinute());
        partner.setBurstCapacity(partner.getSubscriptionTier().getBurstCapacity());
        partner.setMaxApiCallsPerDay(partner.getSubscriptionTier().getMaxApiCallsPerDay());
        
        // Set integration configuration
        if (request.getIntegrationConfig() != null) {
            Partner.IntegrationConfig config = new Partner.IntegrationConfig();
            config.setAllowedListingTypes(request.getIntegrationConfig().getAllowedListingTypes());
            config.setRestrictedCategories(request.getIntegrationConfig().getRestrictedCategories());
            config.setAutoApproveListings(request.getIntegrationConfig().isAutoApproveListings());
            config.setEnableBulkOperations(request.getIntegrationConfig().isEnableBulkOperations());
            config.setEnableRealTimeSync(request.getIntegrationConfig().isEnableRealTimeSync());
            config.setCustomSettings(request.getIntegrationConfig().getCustomSettings());
            partner.setIntegrationConfig(config);
        }
        
        // Save partner
        Partner savedPartner = partnerRepository.save(partner);
        
        // Create default scopes based on business type
        List<String> defaultScopes = getDefaultScopes(request.getBusinessType());
        createDefaultScopes(savedPartner, defaultScopes);
        
        // Send welcome email
        sendWelcomeEmail(savedPartner);
        
        return convertToPartnerResponse(savedPartner);
    }
    
    /**
     * Update partner information
     */
    public PartnerResponse updatePartner(Long partnerId, PartnerUpdateRequest request) {
        Partner partner = findPartnerById(partnerId);
        
        // Update fields if provided
        if (request.getBusinessName() != null) {
            partner.setBusinessName(request.getBusinessName());
        }
        if (request.getDescription() != null) {
            partner.setDescription(request.getDescription());
        }
        if (request.getWebsite() != null) {
            partner.setWebsite(request.getWebsite());
        }
        if (request.getAddress() != null) {
            partner.setAddress(request.getAddress());
        }
        if (request.getCity() != null) {
            partner.setCity(request.getCity());
        }
        if (request.getDistrict() != null) {
            partner.setDistrict(request.getDistrict());
        }
        if (request.getTaxId() != null) {
            partner.setTaxId(request.getTaxId());
        }
        if (request.getBusinessLicense() != null) {
            partner.setBusinessLicense(request.getBusinessLicense());
        }
        if (request.getTimezone() != null) {
            partner.setTimezone(request.getTimezone());
        }
        if (request.getPreferredLanguage() != null) {
            partner.setPreferredLanguage(request.getPreferredLanguage());
        }
        
        // Update integration configuration
        if (request.getIntegrationConfig() != null) {
            Partner.IntegrationConfig config = new Partner.IntegrationConfig();
            config.setAllowedListingTypes(request.getIntegrationConfig().getAllowedListingTypes());
            config.setRestrictedCategories(request.getIntegrationConfig().getRestrictedCategories());
            config.setAutoApproveListings(request.getIntegrationConfig().isAutoApproveListings());
            config.setEnableBulkOperations(request.getIntegrationConfig().isEnableBulkOperations());
            config.setEnableRealTimeSync(request.getIntegrationConfig().isEnableRealTimeSync());
            config.setCustomSettings(request.getIntegrationConfig().getCustomSettings());
            partner.setIntegrationConfig(config);
        }
        
        Partner updatedPartner = partnerRepository.save(partner);
        return convertToPartnerResponse(updatedPartner);
    }
    
    /**
     * Get partner by ID
     */
    public PartnerResponse getPartner(Long partnerId) {
        Partner partner = findPartnerById(partnerId);
        return convertToPartnerResponse(partner);
    }
    
    /**
     * Get partner by API key
     */
    public PartnerResponse getPartnerByApiKey(String apiKey) {
        PartnerAPIKey key = apiKeyRepository.findByApiKey(apiKey)
            .orElseThrow(() -> new IllegalArgumentException("Invalid API key"));
        
        if (!key.isActive()) {
            throw new IllegalArgumentException("API key is not active");
        }
        
        if (key.isExpired() || key.isRevoked()) {
            throw new IllegalArgumentException("API key is expired or revoked");
        }
        
        return convertToPartnerResponse(key.getPartner());
    }
    
    /**
     * Change partner status
     */
    public void changePartnerStatus(Long partnerId, Partner.PartnerStatus status) {
        Partner partner = findPartnerById(partnerId);
        Partner.PartnerStatus oldStatus = partner.getStatus();
        
        partner.setStatus(status);
        
        // Set status-specific timestamps
        switch (status) {
            case ACTIVE:
                partner.setActivatedAt(LocalDateTime.now());
                partner.setSuspendedAt(null);
                partner.setDeactivatedAt(null);
                break;
            case SUSPENDED:
                partner.setSuspendedAt(LocalDateTime.now());
                break;
            case DEACTIVATED:
                partner.setDeactivatedAt(LocalDateTime.now());
                // Deactivate all API keys and webhooks
                deactivatePartnerResources(partner);
                break;
        }
        
        partnerRepository.save(partner);
        
        // Send status change notification
        sendStatusChangeNotification(partner, oldStatus, status);
    }
    
    /**
     * Get paginated partners
     */
    public Page<PartnerResponse> getPartners(Pageable pageable) {
        return partnerRepository.findAll(pageable)
            .map(this::convertToPartnerResponse);
    }
    
    /**
     * Search partners
     */
    public Page<PartnerResponse> searchPartners(String searchTerm, Pageable pageable) {
        return partnerRepository.searchPartners(searchTerm, pageable)
            .map(this::convertToPartnerResponse);
    }
    
    /**
     * Get partners by business type
     */
    public List<PartnerResponse> getPartnersByBusinessType(Partner.BusinessType businessType) {
        return partnerRepository.findByBusinessType(businessType).stream()
            .map(this::convertToPartnerResponse)
            .collect(Collectors.toList());
    }
    
    /**
     * Get partner statistics
     */
    public PartnerStatistics getPartnerStatistics() {
        PartnerRepository.PartnerStatistics stats = partnerRepository.getPartnerStatistics();
        
        PartnerStatistics result = new PartnerStatistics();
        result.setTotalApiCalls(stats.getTotalApiCallsToday() != null ? stats.getTotalApiCallsToday() : 0L);
        result.setSuccessfulApiCalls(calculateSuccessfulCalls(stats));
        result.setFailedApiCalls(calculateFailedCalls(stats));
        result.setSuccessRate(calculateOverallSuccessRate(stats));
        result.setActiveApiKeys(countActiveApiKeys());
        result.setActiveWebhooks(countActiveWebhooks());
        result.setLastActivity(getLastActivity());
        result.setTopUsedEndpoints(getTopUsedEndpoints());
        result.setEndpointUsage(getEndpointUsage());
        
        return result;
    }
    
    /**
     * Get partner usage report
     */
    public UsageReportResponse getPartnerUsageReport(Long partnerId, LocalDateTime startDate, LocalDateTime endDate) {
        Partner partner = findPartnerById(partnerId);
        
        // This would typically involve complex analytics queries
        // For now, providing a simplified implementation
        UsageReportResponse report = new UsageReportResponse();
        report.setReportDate(LocalDateTime.now());
        report.setTotalApiCalls(partner.getApiCallsToday());
        report.setSuccessfulCalls(calculateSuccessfulCallsForPartner(partner));
        report.setFailedCalls(calculateFailedCallsForPartner(partner));
        report.setSuccessRate(calculateSuccessRateForPartner(partner));
        report.setEndpointUsage(getEndpointUsageForPartner(partner));
        report.setErrorTypes(getErrorTypesForPartner(partner));
        report.setTopEndpoints(getTopEndpointsForPartner(partner));
        report.setSummary(createUsageSummary(startDate, endDate));
        
        return report;
    }
    
    /**
     * Verify partner business information
     */
    public void verifyPartner(Long partnerId) {
        Partner partner = findPartnerById(partnerId);
        
        if (partner.getStatus() != Partner.PartnerStatus.PENDING_VERIFICATION) {
            throw new IllegalArgumentException("Partner is not pending verification");
        }
        
        // Here you would typically perform actual business verification
        // For now, we'll just change the status
        changePartnerStatus(partnerId, Partner.PartnerStatus.ACTIVE);
        
        // Create default API key for the partner
        createDefaultApiKey(partner);
    }
    
    // Helper methods
    
    private Partner findPartnerById(Long partnerId) {
        return partnerRepository.findById(partnerId)
            .orElseThrow(() -> new IllegalArgumentException("Partner not found"));
    }
    
    private Partner.SubscriptionTier determineSubscriptionTier(Partner.BusinessType businessType) {
        // Logic to determine subscription tier based on business type
        switch (businessType) {
            case LOGISTICS_PROVIDER:
                return Partner.SubscriptionTier.ENTERPRISE;
            case ECOMMERCE_PLATFORM:
            case MARKETPLACE:
                return Partner.SubscriptionTier.PROFESSIONAL;
            case CARGO_TRANSPORT:
            case WHOLESALE_STORE:
                return Partner.SubscriptionTier.BASIC;
            default:
                return Partner.SubscriptionTier.FREE;
        }
    }
    
    private List<String> getDefaultScopes(Partner.BusinessType businessType) {
        List<String> scopes = new ArrayList<>();
        
        // Basic scopes for all partners
        scopes.addAll(Arrays.asList(
            PartnerScope.Scopes.LISTINGS_READ,
            PartnerScope.Scopes.USERS_READ,
            PartnerScope.Scopes.CATEGORIES_READ
        ));
        
        // Business type specific scopes
        switch (businessType) {
            case CARGO_TRANSPORT:
                scopes.addAll(Arrays.asList(
                    PartnerScope.Scopes.CARGO_TRACKING,
                    PartnerScope.Scopes.DELIVERY_READ,
                    PartnerScope.Scopes.TRACKING_READ
                ));
                break;
            case WHOLESALE_STORE:
                scopes.addAll(Arrays.asList(
                    PartnerScope.Scopes.WHOLESALE_BULK,
                    PartnerScope.Scopes.INVENTORY_WRITE,
                    PartnerScope.Scopes.STOCK_SYNC
                ));
                break;
            case ECOMMERCE_PLATFORM:
                scopes.addAll(Arrays.asList(
                    PartnerScope.Scopes.ECOMMERCE_SYNC,
                    PartnerScope.Scopes.LISTINGS_BULK,
                    PartnerScope.Scopes.ORDERS_READ,
                    PartnerScope.Scopes.PAYMENTS_WRITE
                ));
                break;
            case DELIVERY_SERVICE:
                scopes.addAll(Arrays.asList(
                    PartnerScope.Scopes.DELIVERY_MANAGEMENT,
                    PartnerScope.Scopes.TRACKING_READ,
                    PartnerScope.Scopes.DELIVERY_WRITE
                ));
                break;
        }
        
        return scopes;
    }
    
    private void createDefaultScopes(Partner partner, List<String> scopeNames) {
        for (String scopeName : scopeNames) {
            PartnerScope scope = new PartnerScope(scopeName, partner);
            scope.setDescription("Default scope for " + scopeName);
            // Scopes are created but not granted by default - they need manual approval
            scopeRepository.save(scope);
        }
    }
    
    private void createDefaultApiKey(Partner partner) {
        PartnerAPIKey apiKey = new PartnerAPIKey("Production Key", partner, PartnerAPIKey.Environment.PRODUCTION);
        apiKey.setDescription("Default production API key");
        apiKey.setRateLimitPerMinute(partner.getRateLimitPerMinute());
        apiKey.setMaxRequestsPerDay(partner.getMaxApiCallsPerDay());
        apiKeyRepository.save(apiKey);
    }
    
    private void deactivatePartnerResources(Partner partner) {
        // Deactivate all API keys
        partner.getApiKeys().forEach(key -> {
            key.revoke();
            apiKeyRepository.save(key);
        });
        
        // Deactivate all webhooks
        partner.getWebhooks().forEach(webhook -> {
            webhook.deactivate();
            webhookRepository.save(webhook);
        });
    }
    
    private void sendWelcomeEmail(Partner partner) {
        // Implementation for sending welcome email
        // This would typically use the EmailService
    }
    
    private void sendStatusChangeNotification(Partner partner, Partner.PartnerStatus oldStatus, Partner.PartnerStatus newStatus) {
        // Implementation for sending status change notification
        // This would typically use the EmailService
    }
    
    private PartnerResponse convertToPartnerResponse(Partner partner) {
        PartnerResponse response = new PartnerResponse();
        response.setId(partner.getId());
        response.setBusinessName(partner.getBusinessName());
        response.setBusinessType(partner.getBusinessType());
        response.setContactEmail(partner.getContactEmail());
        response.setContactPhone(partner.getContactPhone());
        response.setDescription(partner.getDescription());
        response.setWebsite(partner.getWebsite());
        response.setAddress(partner.getAddress());
        response.setCity(partner.getCity());
        response.setDistrict(partner.getDistrict());
        response.setCountry(partner.getCountry());
        response.setTaxId(partner.getTaxId());
        response.setBusinessLicense(partner.getBusinessLicense());
        response.setLogoUrl(partner.getLogoUrl());
        response.setStatus(partner.getStatus());
        response.setSubscriptionTier(partner.getSubscriptionTier());
        response.setRateLimitPerMinute(partner.getRateLimitPerMinute());
        response.setBurstCapacity(partner.getBurstCapacity());
        response.setMaxApiCallsPerDay(partner.getMaxApiCallsPerDay());
        response.setApiCallsToday(partner.getApiCallsToday());
        response.setLastApiCallDate(partner.getLastApiCallDate());
        response.setWebhookEnabled(partner.isWebhookEnabled());
        response.setTimezone(partner.getTimezone());
        response.setPreferredLanguage(partner.getPreferredLanguage());
        response.setApiVersion(partner.getApiVersion());
        response.setCreatedAt(partner.getCreatedAt());
        response.setUpdatedAt(partner.getUpdatedAt());
        response.setActivatedAt(partner.getActivatedAt());
        
        // Add statistics
        response.setStatistics(createPartnerStatistics(partner));
        
        return response;
    }
    
    private PartnerStatistics createPartnerStatistics(Partner partner) {
        PartnerStatistics stats = new PartnerStatistics();
        stats.setTotalApiCalls(partner.getApiCallsToday());
        stats.setSuccessfulApiCalls(calculateSuccessfulCallsForPartner(partner));
        stats.setFailedApiCalls(calculateFailedCallsForPartner(partner));
        stats.setSuccessRate(calculateSuccessRateForPartner(partner));
        stats.setActiveApiKeys(partner.getApiKeys().size());
        stats.setActiveWebhooks(partner.getWebhooks().size());
        stats.setLastActivity(partner.getLastApiCallDate());
        stats.setTopUsedEndpoints(getTopUsedEndpoints());
        stats.setEndpointUsage(getEndpointUsage());
        
        return stats;
    }
    
    // Placeholder methods for analytics - these would be implemented with proper data aggregation
    private Long calculateSuccessfulCalls(PartnerRepository.PartnerStatistics stats) {
        return stats.getTotalApiCallsToday() != null ? (long)(stats.getTotalApiCallsToday() * 0.95) : 0L;
    }
    
    private Long calculateFailedCalls(PartnerRepository.PartnerStatistics stats) {
        return stats.getTotalApiCallsToday() != null ? (long)(stats.getTotalApiCallsToday() * 0.05) : 0L;
    }
    
    private double calculateOverallSuccessRate(PartnerRepository.PartnerStatistics stats) {
        return 95.0; // Placeholder
    }
    
    private int countActiveApiKeys() {
        return (int) apiKeyRepository.count();
    }
    
    private int countActiveWebhooks() {
        return (int) webhookRepository.count();
    }
    
    private LocalDateTime getLastActivity() {
        // Simplified approach - return current time as placeholder
        return LocalDateTime.now();
    }
    
    private String getTopUsedEndpoints() {
        return "GET /api/v1/listings, POST /api/v1/transactions";
    }
    
    private Map<String, Integer> getEndpointUsage() {
        Map<String, Integer> usage = new HashMap<>();
        usage.put("GET /api/v1/listings", 150);
        usage.put("POST /api/v1/transactions", 75);
        usage.put("GET /api/v1/users", 45);
        return usage;
    }
    
    private Long calculateSuccessfulCallsForPartner(Partner partner) {
        return (long)(partner.getApiCallsToday() * 0.95);
    }
    
    private Long calculateFailedCallsForPartner(Partner partner) {
        return (long)(partner.getApiCallsToday() * 0.05);
    }
    
    private double calculateSuccessRateForPartner(Partner partner) {
        return 95.0; // Placeholder
    }
    
    private Map<String, Integer> getEndpointUsageForPartner(Partner partner) {
        return getEndpointUsage(); // Simplified
    }
    
    private Map<String, Integer> getErrorTypesForPartner(Partner partner) {
        Map<String, Integer> errors = new HashMap<>();
        errors.put("RATE_LIMIT_EXCEEDED", 5);
        errors.put("INVALID_REQUEST", 3);
        errors.put("AUTHENTICATION_FAILED", 2);
        return errors;
    }
    
    private List<UsageDetail> getTopEndpointsForPartner(Partner partner) {
        List<UsageDetail> details = new ArrayList<>();
        details.add(new UsageDetail("GET /api/v1/listings", 100, 250.5, 95, 5));
        details.add(new UsageDetail("POST /api/v1/transactions", 50, 180.3, 48, 2));
        return details;
    }
    
    private UsageSummary createUsageSummary(LocalDateTime startDate, LocalDateTime endDate) {
        UsageSummary summary = new UsageSummary();
        summary.setPeriod(startDate + " to " + endDate);
        summary.setTotalCost(java.math.BigDecimal.valueOf(25.50));
        summary.setPeakConcurrentUsers(15);
        summary.setBusiestHour("14:00-15:00");
        summary.setTopError("RATE_LIMIT_EXCEEDED");
        return summary;
    }
}