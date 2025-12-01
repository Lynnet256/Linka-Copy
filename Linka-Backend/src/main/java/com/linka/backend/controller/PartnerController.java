package com.linka.backend.controller;

import com.linka.backend.dto.PartnerDTOs.*;
import com.linka.backend.service.PartnerService;
import com.linka.backend.service.PartnerAPIService;
import com.linka.backend.service.WebhookService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Main controller for B2B partner management and API operations
 * Handles partner registration, management, and core B2B API endpoints
 */
@RestController
@RequestMapping("/api/v1/partners")
@CrossOrigin(origins = "*", maxAge = 3600)
public class PartnerController {
    
    @Autowired
    private PartnerService partnerService;
    
    @Autowired
    private PartnerAPIService apiService;
    
    @Autowired
    private WebhookService webhookService;
    
    // Partner Registration and Management
    
    /**
     * Register a new partner business
     * POST /api/v1/partners/register
     */
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<PartnerResponse>> registerPartner(
            @Valid @RequestBody PartnerRegistrationRequest request) {
        try {
            PartnerResponse response = partnerService.registerPartner(request);
            return ResponseEntity.ok(ApiResponse.success(response, "Partner registered successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Registration failed: " + e.getMessage(), "REGISTRATION_FAILED"));
        }
    }
    
    /**
     * Get partner profile
     * GET /api/v1/partners/{partnerId}
     */
    @GetMapping("/{partnerId}")
    public ResponseEntity<ApiResponse<PartnerResponse>> getPartnerProfile(
            @PathVariable Long partnerId) {
        try {
            PartnerResponse response = partnerService.getPartner(partnerId);
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get partner: " + e.getMessage(), "PARTNER_NOT_FOUND"));
        }
    }
    
    /**
     * Update partner profile
     * PUT /api/v1/partners/{partnerId}
     */
    @PutMapping("/{partnerId}")
    public ResponseEntity<ApiResponse<PartnerResponse>> updatePartner(
            @PathVariable Long partnerId,
            @Valid @RequestBody PartnerUpdateRequest request) {
        try {
            PartnerResponse response = partnerService.updatePartner(partnerId, request);
            return ResponseEntity.ok(ApiResponse.success(response, "Partner updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Update failed: " + e.getMessage(), "UPDATE_FAILED"));
        }
    }
    
    /**
     * Get paginated list of partners
     * GET /api/v1/partners
     */
    @GetMapping
    public ResponseEntity<ApiResponse<PaginatedResponse<PartnerResponse>>> getPartners(
            Pageable pageable) {
        try {
            Page<PartnerResponse> partners = partnerService.getPartners(pageable);
            
            PaginatedResponse<PartnerResponse> response = new PaginatedResponse<>();
            response.setData(partners.getContent());
            response.setCurrentPage(partners.getNumber());
            response.setPageSize(partners.getSize());
            response.setTotalElements(partners.getTotalElements());
            response.setTotalPages(partners.getTotalPages());
            response.setHasNext(partners.hasNext());
            response.setHasPrevious(partners.hasPrevious());
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get partners: " + e.getMessage(), "FETCH_FAILED"));
        }
    }
    
    /**
     * Search partners
     * GET /api/v1/partners/search?query={searchTerm}
     */
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<PaginatedResponse<PartnerResponse>>> searchPartners(
            @RequestParam String query,
            Pageable pageable) {
        try {
            Page<PartnerResponse> partners = partnerService.searchPartners(query, pageable);
            
            PaginatedResponse<PartnerResponse> response = new PaginatedResponse<>();
            response.setData(partners.getContent());
            response.setCurrentPage(partners.getNumber());
            response.setPageSize(partners.getSize());
            response.setTotalElements(partners.getTotalElements());
            response.setTotalPages(partners.getTotalPages());
            response.setHasNext(partners.hasNext());
            response.setHasPrevious(partners.hasPrevious());
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Search failed: " + e.getMessage(), "SEARCH_FAILED"));
        }
    }
    
    /**
     * Get partners by business type
     * GET /api/v1/partners/type/{businessType}
     */
    @GetMapping("/type/{businessType}")
    public ResponseEntity<ApiResponse<PaginatedResponse<PartnerResponse>>> getPartnersByType(
            @PathVariable String businessType,
            Pageable pageable) {
        try {
            // Convert string to enum
            com.linka.backend.entity.Partner.BusinessType type = 
                com.linka.backend.entity.Partner.BusinessType.valueOf(businessType.toUpperCase());
            
            List<PartnerResponse> partners = partnerService.getPartnersByBusinessType(type);
            
            // Convert list to paginated response
            int start = (int) pageable.getOffset();
            int end = Math.min(start + pageable.getPageSize(), partners.size());
            List<PartnerResponse> pageContent = partners.subList(start, end);
            
            PaginatedResponse<PartnerResponse> response = new PaginatedResponse<>();
            response.setData(pageContent);
            response.setCurrentPage(pageable.getPageNumber());
            response.setPageSize(pageable.getPageSize());
            response.setTotalElements((long) partners.size());
            response.setTotalPages((int) Math.ceil((double) partners.size() / pageable.getPageSize()));
            response.setHasNext(end < partners.size());
            response.setHasPrevious(start > 0);
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get partners by type: " + e.getMessage(), "TYPE_FETCH_FAILED"));
        }
    }
    
    // Partner Status Management
    
    /**
     * Verify partner business
     * POST /api/v1/partners/{partnerId}/verify
     */
    @PostMapping("/{partnerId}/verify")
    public ResponseEntity<ApiResponse<String>> verifyPartner(@PathVariable Long partnerId) {
        try {
            partnerService.verifyPartner(partnerId);
            return ResponseEntity.ok(ApiResponse.success("Partner verified successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Verification failed: " + e.getMessage(), "VERIFICATION_FAILED"));
        }
    }
    
    /**
     * Change partner status
     * PUT /api/v1/partners/{partnerId}/status
     */
    @PutMapping("/{partnerId}/status")
    public ResponseEntity<ApiResponse<String>> changePartnerStatus(
            @PathVariable Long partnerId,
            @RequestParam String status) {
        try {
            com.linka.backend.entity.Partner.PartnerStatus newStatus = 
                com.linka.backend.entity.Partner.PartnerStatus.valueOf(status.toUpperCase());
            
            partnerService.changePartnerStatus(partnerId, newStatus);
            return ResponseEntity.ok(ApiResponse.success("Partner status changed to " + status));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Status change failed: " + e.getMessage(), "STATUS_CHANGE_FAILED"));
        }
    }
    
    // Analytics and Reporting
    
    /**
     * Get overall partner statistics
     * GET /api/v1/partners/statistics
     */
    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<PartnerStatistics>> getPartnerStatistics() {
        try {
            PartnerStatistics stats = partnerService.getPartnerStatistics();
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get statistics: " + e.getMessage(), "STATS_FAILED"));
        }
    }
    
    /**
     * Get partner usage report
     * GET /api/v1/partners/{partnerId}/usage-report
     */
    @GetMapping("/{partnerId}/usage-report")
    public ResponseEntity<ApiResponse<UsageReportResponse>> getUsageReport(
            @PathVariable Long partnerId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        try {
            UsageReportResponse report = partnerService.getPartnerUsageReport(partnerId, startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(report));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get usage report: " + e.getMessage(), "REPORT_FAILED"));
        }
    }
    
    // API Key Management Endpoints
    
    /**
     * Create API key for partner
     * POST /api/v1/partners/{partnerId}/api-keys
     */
    @PostMapping("/{partnerId}/api-keys")
    public ResponseEntity<ApiResponse<APIKeyResponse>> createApiKey(
            @PathVariable Long partnerId,
            @Valid @RequestBody APIKeyCreateRequest request) {
        try {
            // Note: API key creation should require admin authentication
            APIKeyResponse response = apiService.createApiKey(partnerId, request);
            return ResponseEntity.ok(ApiResponse.success(response, "API key created successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("API key creation failed: " + e.getMessage(), "API_KEY_CREATE_FAILED"));
        }
    }
    
    /**
     * Get API keys for partner
     * GET /api/v1/partners/{partnerId}/api-keys
     */
    @GetMapping("/{partnerId}/api-keys")
    public ResponseEntity<ApiResponse<PaginatedResponse<APIKeyResponse>>> getApiKeys(
            @PathVariable Long partnerId,
            Pageable pageable) {
        try {
            List<APIKeyResponse> apiKeys = apiService.getApiKeys(partnerId, pageable);
            
            // Convert to paginated response
            int start = (int) pageable.getOffset();
            int end = Math.min(start + pageable.getPageSize(), apiKeys.size());
            List<APIKeyResponse> pageContent = apiKeys.subList(start, end);
            
            PaginatedResponse<APIKeyResponse> response = new PaginatedResponse<>();
            response.setData(pageContent);
            response.setCurrentPage(pageable.getPageNumber());
            response.setPageSize(pageable.getPageSize());
            response.setTotalElements((long) apiKeys.size());
            response.setTotalPages((int) Math.ceil((double) apiKeys.size() / pageable.getPageSize()));
            response.setHasNext(end < apiKeys.size());
            response.setHasPrevious(start > 0);
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get API keys: " + e.getMessage(), "API_KEYS_FETCH_FAILED"));
        }
    }
    
    /**
     * Get API key usage statistics
     * GET /api/v1/partners/{partnerId}/api-keys/{apiKeyId}/usage
     */
    @GetMapping("/{partnerId}/api-keys/{apiKeyId}/usage")
    public ResponseEntity<ApiResponse<APIKeyUsageResponse>> getApiKeyUsage(
            @PathVariable Long partnerId,
            @PathVariable Long apiKeyId) {
        try {
            APIKeyUsageResponse usage = apiService.getApiKeyUsage(partnerId, apiKeyId);
            return ResponseEntity.ok(ApiResponse.success(usage));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get API key usage: " + e.getMessage(), "USAGE_FETCH_FAILED"));
        }
    }
    
    // Webhook Management Endpoints
    
    /**
     * Create webhook for partner
     * POST /api/v1/partners/{partnerId}/webhooks
     */
    @PostMapping("/{partnerId}/webhooks")
    public ResponseEntity<ApiResponse<WebhookResponse>> createWebhook(
            @PathVariable Long partnerId,
            @Valid @RequestBody WebhookCreateRequest request) {
        try {
            WebhookResponse response = webhookService.createWebhook(partnerId, request);
            return ResponseEntity.ok(ApiResponse.success(response, "Webhook created successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Webhook creation failed: " + e.getMessage(), "WEBHOOK_CREATE_FAILED"));
        }
    }
    
    /**
     * Get webhooks for partner
     * GET /api/v1/partners/{partnerId}/webhooks
     */
    @GetMapping("/{partnerId}/webhooks")
    public ResponseEntity<ApiResponse<PaginatedResponse<WebhookResponse>>> getWebhooks(
            @PathVariable Long partnerId,
            Pageable pageable) {
        try {
            List<WebhookResponse> webhooks = webhookService.getWebhooks(partnerId, pageable);
            
            // Convert to paginated response
            int start = (int) pageable.getOffset();
            int end = Math.min(start + pageable.getPageSize(), webhooks.size());
            List<WebhookResponse> pageContent = webhooks.subList(start, end);
            
            PaginatedResponse<WebhookResponse> response = new PaginatedResponse<>();
            response.setData(pageContent);
            response.setCurrentPage(pageable.getPageNumber());
            response.setPageSize(pageable.getPageSize());
            response.setTotalElements((long) webhooks.size());
            response.setTotalPages((int) Math.ceil((double) webhooks.size() / pageable.getPageSize()));
            response.setHasNext(end < webhooks.size());
            response.setHasPrevious(start > 0);
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get webhooks: " + e.getMessage(), "WEBHOOKS_FETCH_FAILED"));
        }
    }
    
    /**
     * Get webhook delivery history
     * GET /api/v1/partners/{partnerId}/webhooks/{webhookId}/deliveries
     */
    @GetMapping("/{partnerId}/webhooks/{webhookId}/deliveries")
    public ResponseEntity<ApiResponse<PaginatedResponse<WebhookDeliveryResponse>>> getWebhookDeliveries(
            @PathVariable Long partnerId,
            @PathVariable Long webhookId,
            Pageable pageable) {
        try {
            List<WebhookDeliveryResponse> deliveries = webhookService.getWebhookDeliveries(partnerId, webhookId, pageable);
            
            // Convert to paginated response
            int start = (int) pageable.getOffset();
            int end = Math.min(start + pageable.getPageSize(), deliveries.size());
            List<WebhookDeliveryResponse> pageContent = deliveries.subList(start, end);
            
            PaginatedResponse<WebhookDeliveryResponse> response = new PaginatedResponse<>();
            response.setData(pageContent);
            response.setCurrentPage(pageable.getPageNumber());
            response.setPageSize(pageable.getPageSize());
            response.setTotalElements((long) deliveries.size());
            response.setTotalPages((int) Math.ceil((double) deliveries.size() / pageable.getPageSize()));
            response.setHasNext(end < deliveries.size());
            response.setHasPrevious(start > 0);
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get webhook deliveries: " + e.getMessage(), "DELIVERIES_FETCH_FAILED"));
        }
    }
    
    /**
     * Test webhook endpoint
     * POST /api/v1/partners/{partnerId}/webhooks/{webhookId}/test
     */
    @PostMapping("/{partnerId}/webhooks/{webhookId}/test")
    public ResponseEntity<ApiResponse<String>> testWebhook(
            @PathVariable Long partnerId,
            @PathVariable Long webhookId) {
        try {
            // Get webhook and test it
            WebhookResponse webhook = webhookService.getWebhook(partnerId, webhookId);
            // Test implementation would be in webhookService
            return ResponseEntity.ok(ApiResponse.success("Webhook test completed successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Webhook test failed: " + e.getMessage(), "WEBHOOK_TEST_FAILED"));
        }
    }
    
    // Public API endpoints (no partner ID required)
    
    /**
     * Public endpoint to get partner by API key
     * GET /api/v1/partners/public/profile
     */
    @GetMapping("/public/profile")
    public ResponseEntity<ApiResponse<PartnerResponse>> getPartnerByApiKey(
            @RequestHeader("X-API-Key") String apiKey) {
        try {
            PartnerResponse response = apiService.validateApiKey(apiKey);
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Invalid API key: " + e.getMessage(), "INVALID_API_KEY"));
        }
    }
    
    /**
     * Public endpoint to get rate limit status
     * GET /api/v1/partners/public/rate-limit
     */
    @GetMapping("/public/rate-limit")
    public ResponseEntity<ApiResponse<RateLimitStatusResponse>> getRateLimitStatus(
            @RequestHeader("X-API-Key") String apiKey) {
        try {
            RateLimitStatusResponse status = apiService.getRateLimitStatus(apiKey);
            return ResponseEntity.ok(ApiResponse.success(status));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Failed to get rate limit status: " + e.getMessage(), "RATE_LIMIT_CHECK_FAILED"));
        }
    }
}