package com.linka.backend.service;

import com.linka.backend.dto.PartnerDTOs.*;
import com.linka.backend.entity.Partner;
import com.linka.backend.entity.PartnerAPIKey;
import com.linka.backend.repository.PartnerRepository;
import com.linka.backend.repository.PartnerAPIKeyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.HashMap;
import java.util.stream.Collectors;

/**
 * Service for managing partner API keys and authentication
 * Handles API key creation, validation, rate limiting, and usage tracking
 */
@Service
@Transactional
public class PartnerAPIService {
    
    @Autowired
    private PartnerAPIKeyRepository apiKeyRepository;
    
    @Autowired
    private PartnerRepository partnerRepository;
    
    /**
     * Create a new API key for a partner
     */
    public APIKeyResponse createApiKey(Long partnerId, APIKeyCreateRequest request) {
        Partner partner = findPartnerById(partnerId);
        
        // Validate key name uniqueness for this partner
        if (apiKeyRepository.existsByKeyNameAndPartner(request.getKeyName(), partner)) {
            throw new IllegalArgumentException("API key name already exists for this partner");
        }
        
        // Create API key
        PartnerAPIKey apiKey = new PartnerAPIKey(request.getKeyName(), partner, request.getEnvironment());
        apiKey.setDescription(request.getDescription());
        apiKey.setRateLimitPerMinute(request.getRateLimitPerMinute() > 0 ? 
            request.getRateLimitPerMinute() : partner.getRateLimitPerMinute());
        apiKey.setMaxRequestsPerDay(request.getMaxRequestsPerDay() > 0 ? 
            request.getMaxRequestsPerDay() : partner.getMaxApiCallsPerDay());
        apiKey.setExpiresAt(request.getExpiresAt());
        
        // Set IP restrictions if provided
        if (request.getAllowedIPs() != null && !request.getAllowedIPs().isEmpty()) {
            apiKey.setAllowedIPs(String.join(",", request.getAllowedIPs()));
        }
        
        PartnerAPIKey savedKey = apiKeyRepository.save(apiKey);
        
        return convertToApiKeyResponse(savedKey, true); // true to show full API key
    }
    
    /**
     * Get API key by ID
     */
    public APIKeyResponse getApiKey(Long partnerId, Long apiKeyId) {
        PartnerAPIKey apiKey = findApiKeyByIdAndPartner(apiKeyId, partnerId);
        return convertToApiKeyResponse(apiKey, false); // false to mask the API key
    }
    
    /**
     * Get all API keys for a partner
     */
    public List<APIKeyResponse> getApiKeys(Long partnerId, Pageable pageable) {
        Partner partner = findPartnerById(partnerId);
        Page<PartnerAPIKey> apiKeys = apiKeyRepository.findByPartner(partner, pageable);
        
        return apiKeys.getContent().stream()
            .map(key -> convertToApiKeyResponse(key, false))
            .collect(Collectors.toList());
    }
    
    /**
     * Revoke an API key
     */
    public void revokeApiKey(Long partnerId, Long apiKeyId) {
        PartnerAPIKey apiKey = findApiKeyByIdAndPartner(apiKeyId, partnerId);
        
        if (!apiKey.isActive()) {
            throw new IllegalArgumentException("API key is already inactive");
        }
        
        apiKey.revoke();
        apiKeyRepository.save(apiKey);
    }
    
    /**
     * Activate a revoked API key
     */
    public void activateApiKey(Long partnerId, Long apiKeyId) {
        PartnerAPIKey apiKey = findApiKeyByIdAndPartner(apiKeyId, partnerId);
        
        if (apiKey.isActive()) {
            throw new IllegalArgumentException("API key is already active");
        }
        
        apiKey.activate();
        apiKeyRepository.save(apiKey);
    }
    
    /**
     * Regenerate API key (invalidate old and create new)
     */
    public APIKeyResponse regenerateApiKey(Long partnerId, Long apiKeyId) {
        PartnerAPIKey oldApiKey = findApiKeyByIdAndPartner(apiKeyId, partnerId);
        
        // Revoke old key
        oldApiKey.revoke();
        apiKeyRepository.save(oldApiKey);
        
        // Create new key with same properties
        APIKeyCreateRequest request = new APIKeyCreateRequest();
        request.setKeyName(oldApiKey.getKeyName() + "_regenerated_" + System.currentTimeMillis());
        request.setEnvironment(oldApiKey.getEnvironment());
        request.setDescription("Regenerated API key replacing: " + oldApiKey.getKeyName());
        request.setRateLimitPerMinute(oldApiKey.getRateLimitPerMinute());
        request.setMaxRequestsPerDay(oldApiKey.getMaxRequestsPerDay());
        request.setExpiresAt(oldApiKey.getExpiresAt());
        
        return createApiKey(partnerId, request);
    }
    
    /**
     * Validate API key and return partner information
     */
    public PartnerResponse validateApiKey(String apiKeyValue) {
        PartnerAPIKey apiKey = apiKeyRepository.findByApiKey(apiKeyValue)
            .orElseThrow(() -> new IllegalArgumentException("Invalid API key"));
        
        // Check if key is active
        if (!apiKey.isActive()) {
            throw new IllegalArgumentException("API key is not active");
        }
        
        // Check if key is expired
        if (apiKey.isExpired()) {
            throw new IllegalArgumentException("API key has expired");
        }
        
        // Check if key is revoked
        if (apiKey.isRevoked()) {
            throw new IllegalArgumentException("API key has been revoked");
        }
        
        // Check if partner is active
        if (!apiKey.getPartner().isActive()) {
            throw new IllegalArgumentException("Partner account is not active");
        }
        
        // Check IP restrictions if configured
        // In a real implementation, you'd get the actual client IP
        String clientIP = "127.0.0.1"; // Placeholder
        if (apiKey.hasIPRestriction() && !apiKey.isIPAllowed(clientIP)) {
            throw new IllegalArgumentException("API key not allowed from this IP address");
        }
        
        return convertToPartnerResponse(apiKey.getPartner());
    }
    
    /**
     * Record API key usage
     */
    public void recordApiKeyUsage(String apiKeyValue, String endpoint, String method, String clientIP) {
        PartnerAPIKey apiKey = apiKeyRepository.findByApiKey(apiKeyValue)
            .orElseThrow(() -> new IllegalArgumentException("Invalid API key"));
        
        // Record usage
        apiKey.recordUsage(clientIP);
        apiKeyRepository.save(apiKey);
        
        // Update partner usage
        Partner partner = apiKey.getPartner();
        partner.incrementApiCalls();
        partnerRepository.save(partner);
        
        // Here you would typically log the request details for analytics
        // logApiRequest(apiKey, endpoint, method, clientIP);
    }
    
    /**
     * Get API key usage statistics
     */
    public APIKeyUsageResponse getApiKeyUsage(Long partnerId, Long apiKeyId) {
        PartnerAPIKey apiKey = findApiKeyByIdAndPartner(apiKeyId, partnerId);
        
        APIKeyUsageResponse response = new APIKeyUsageResponse();
        response.setMaskedApiKey(apiKey.getMaskedApiKey());
        response.setEnvironment(apiKey.getEnvironment());
        response.setTotalUsage(apiKey.getUsageCount());
        response.setRequestsToday(apiKey.getRequestsToday());
        response.setLastUsedAt(apiKey.getLastUsedAt());
        response.setDailyResetDate(apiKey.getDailyResetDate());
        response.setRateLimitPerMinute(apiKey.getRateLimitPerMinute());
        response.setMaxRequestsPerDay(apiKey.getMaxRequestsPerDay());
        
        // Calculate usage percentage
        double dailyUsagePercentage = (double) apiKey.getRequestsToday() / apiKey.getMaxRequestsPerDay() * 100;
        response.setUsagePercentage(Math.round(dailyUsagePercentage * 100.0) / 100.0);
        
        // Check if within limits
        response.setWithinLimits(apiKey.canMakeRequest());
        
        // Add endpoint usage statistics
        response.setEndpointUsage(getEndpointUsageForApiKey(apiKey));
        
        return response;
    }
    
    /**
     * Get rate limit status for API key
     */
    public RateLimitStatusResponse getRateLimitStatus(String apiKeyValue) {
        PartnerAPIKey apiKey = apiKeyRepository.findByApiKey(apiKeyValue)
            .orElseThrow(() -> new IllegalArgumentException("Invalid API key"));
        
        RateLimitStatusResponse response = new RateLimitStatusResponse();
        response.setRequestsPerMinute(apiKey.getRateLimitPerMinute());
        response.setBurstCapacity(apiKey.getBurstCapacity());
        
        // In a real implementation, you'd check Redis for current minute usage
        // For now, using simplified logic
        response.setRequestsThisMinute(0); // Placeholder
        response.setRemainingRequestsThisMinute(apiKey.getRateLimitPerMinute());
        response.setResetTimeInSeconds(60); // Reset every minute
        response.setRateLimited(false); // Placeholder
        response.setLimitType("API_KEY");
        
        return response;
    }
    
    /**
     * Reset daily API usage for all keys (typically called by a scheduled job)
     */
    public void resetDailyApiUsage() {
        List<PartnerAPIKey> keysNeedingReset = apiKeyRepository.findApiKeysNeedingDailyReset(LocalDateTime.now().toLocalDate().atStartOfDay());
        
        for (PartnerAPIKey key : keysNeedingReset) {
            key.resetDailyUsage();
        }
        
        apiKeyRepository.saveAll(keysNeedingReset);
        
        // Also reset partner daily usage
        List<Partner> partnersNeedingReset = partnerRepository.findAll().stream()
            .filter(partner -> partner.getLastApiCallDate() == null || 
                partner.getLastApiCallDate().toLocalDate().isBefore(LocalDateTime.now().toLocalDate()))
            .collect(Collectors.toList());
        
        for (Partner partner : partnersNeedingReset) {
            partner.resetDailyApiCalls();
        }
        
        partnerRepository.saveAll(partnersNeedingReset);
    }
    
    /**
     * Find expired API keys
     */
    public List<APIKeyResponse> findExpiredApiKeys() {
        List<PartnerAPIKey> expiredKeys = apiKeyRepository.findExpiredApiKeys(LocalDateTime.now());
        
        return expiredKeys.stream()
            .map(key -> convertToApiKeyResponse(key, false))
            .collect(Collectors.toList());
    }
    
    /**
     * Find API keys exceeding daily limits
     */
    public List<APIKeyResponse> findApiKeysExceededLimits() {
        List<PartnerAPIKey> exceededKeys = apiKeyRepository.findApiKeysExceededDailyLimit();
        
        return exceededKeys.stream()
            .map(key -> convertToApiKeyResponse(key, false))
            .collect(Collectors.toList());
    }
    
    // Helper methods
    
    private Partner findPartnerById(Long partnerId) {
        return partnerRepository.findById(partnerId)
            .orElseThrow(() -> new IllegalArgumentException("Partner not found"));
    }
    
    private PartnerAPIKey findApiKeyByIdAndPartner(Long apiKeyId, Long partnerId) {
        PartnerAPIKey apiKey = apiKeyRepository.findById(apiKeyId)
            .orElseThrow(() -> new IllegalArgumentException("API key not found"));
        
        if (!apiKey.getPartner().getId().equals(partnerId)) {
            throw new IllegalArgumentException("API key does not belong to this partner");
        }
        
        return apiKey;
    }
    
    private APIKeyResponse convertToApiKeyResponse(PartnerAPIKey apiKey, boolean includeFullKey) {
        APIKeyResponse response = new APIKeyResponse();
        response.setId(apiKey.getId());
        response.setKeyName(apiKey.getKeyName());
        response.setApiKey(includeFullKey ? apiKey.getApiKey() : null);
        response.setMaskedApiKey(apiKey.getMaskedApiKey());
        response.setEnvironment(apiKey.getEnvironment());
        response.setDescription(apiKey.getDescription());
        response.setLastUsedAt(apiKey.getLastUsedAt());
        response.setLastUsedIp(apiKey.getLastUsedIp());
        response.setUsageCount(apiKey.getUsageCount());
        response.setRateLimitPerMinute(apiKey.getRateLimitPerMinute());
        response.setMaxRequestsPerDay(apiKey.getMaxRequestsPerDay());
        response.setRequestsToday(apiKey.getRequestsToday());
        response.setDailyResetDate(apiKey.getDailyResetDate());
        response.setActive(apiKey.isActive());
        response.setExpiresAt(apiKey.getExpiresAt());
        response.setCreatedAt(apiKey.getCreatedAt());
        response.setRevokedAt(apiKey.getRevokedAt());
        
        return response;
    }
    
    private PartnerResponse convertToPartnerResponse(Partner partner) {
        PartnerResponse response = new PartnerResponse();
        response.setId(partner.getId());
        response.setBusinessName(partner.getBusinessName());
        response.setBusinessType(partner.getBusinessType());
        response.setContactEmail(partner.getContactEmail());
        response.setContactPhone(partner.getContactPhone());
        response.setStatus(partner.getStatus());
        response.setSubscriptionTier(partner.getSubscriptionTier());
        response.setApiVersion(partner.getApiVersion());
        response.setCreatedAt(partner.getCreatedAt());
        response.setActivatedAt(partner.getActivatedAt());
        
        return response;
    }
    
    private Map<String, Integer> getEndpointUsageForApiKey(PartnerAPIKey apiKey) {
        // This would typically involve querying a request log table
        Map<String, Integer> usage = new HashMap<>();
        usage.put("GET /api/v1/listings", 45);
        usage.put("POST /api/v1/transactions", 23);
        usage.put("GET /api/v1/users", 12);
        return usage;
    }
}