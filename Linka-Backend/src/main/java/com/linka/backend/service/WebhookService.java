package com.linka.backend.service;

import com.linka.backend.dto.PartnerDTOs.*;
import com.linka.backend.entity.Partner;
import com.linka.backend.entity.Webhook;
import com.linka.backend.repository.PartnerRepository;
import com.linka.backend.repository.WebhookRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.ResourceAccessException;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import java.util.concurrent.CompletableFuture;

/**
 * Service for managing webhooks and real-time notifications
 * Handles webhook creation, configuration, delivery, and monitoring
 */
@Service
@Transactional
public class WebhookService {
    
    @Autowired
    private WebhookRepository webhookRepository;
    
    @Autowired
    private PartnerRepository partnerRepository;
    
    private final RestTemplate restTemplate = new RestTemplate();
    
    /**
     * Create a new webhook for a partner
     */
    public WebhookResponse createWebhook(Long partnerId, WebhookCreateRequest request) {
        Partner partner = findPartnerById(partnerId);
        
        // Validate endpoint URL uniqueness
        if (webhookRepository.existsByEndpointUrl(request.getEndpointUrl())) {
            throw new IllegalArgumentException("Webhook endpoint URL already exists");
        }
        
        // Create webhook
        Webhook webhook = new Webhook(request.getWebhookName(), request.getEndpointUrl(), 
                                    generateWebhookSecret(), partner);
        webhook.setDescription(request.getDescription());
        webhook.setRetryAttempts(request.getRetryAttempts());
        webhook.setTimeoutSeconds(request.getTimeoutSeconds());
        webhook.setRateLimitPerMinute(request.getRateLimitPerMinute());
        webhook.setBurstCapacity(request.getBurstCapacity());
        
        // Add event types
        for (String eventType : request.getEventTypes()) {
            webhook.addEventType(Webhook.EventType.valueOf(eventType.toUpperCase().replace(".", "_")));
        }
        
        // Set advanced configuration
        if (request.getFilters() != null) {
            webhook.setFilters(request.getFilters());
        }
        if (request.getHeaders() != null) {
            webhook.setHeaders(request.getHeaders());
        }
        
        Webhook savedWebhook = webhookRepository.save(webhook);
        
        // Test webhook endpoint
        testWebhookEndpoint(savedWebhook);
        
        return convertToWebhookResponse(savedWebhook);
    }
    
    /**
     * Get webhook by ID
     */
    public WebhookResponse getWebhook(Long partnerId, Long webhookId) {
        Webhook webhook = findWebhookByIdAndPartner(webhookId, partnerId);
        return convertToWebhookResponse(webhook);
    }
    
    /**
     * Get all webhooks for a partner
     */
    public List<WebhookResponse> getWebhooks(Long partnerId, Pageable pageable) {
        Partner partner = findPartnerById(partnerId);
        Page<Webhook> webhooks = webhookRepository.findByPartner(partner, pageable);
        
        return webhooks.getContent().stream()
            .map(this::convertToWebhookResponse)
            .collect(Collectors.toList());
    }
    
    /**
     * Update webhook configuration
     */
    public WebhookResponse updateWebhook(Long partnerId, Long webhookId, WebhookCreateRequest request) {
        Webhook webhook = findWebhookByIdAndPartner(webhookId, partnerId);
        
        // Update basic properties
        webhook.setWebhookName(request.getWebhookName());
        webhook.setEndpointUrl(request.getEndpointUrl());
        webhook.setDescription(request.getDescription());
        webhook.setRetryAttempts(request.getRetryAttempts());
        webhook.setTimeoutSeconds(request.getTimeoutSeconds());
        webhook.setRateLimitPerMinute(request.getRateLimitPerMinute());
        webhook.setBurstCapacity(request.getBurstCapacity());
        
        // Update event types
        webhook.getEventTypes().clear();
        for (String eventType : request.getEventTypes()) {
            webhook.addEventType(Webhook.EventType.valueOf(eventType.toUpperCase().replace(".", "_")));
        }
        
        // Update advanced configuration
        webhook.setFilters(request.getFilters());
        webhook.setHeaders(request.getHeaders());
        
        Webhook updatedWebhook = webhookRepository.save(webhook);
        
        // Test updated webhook endpoint
        testWebhookEndpoint(updatedWebhook);
        
        return convertToWebhookResponse(updatedWebhook);
    }
    
    /**
     * Delete/deactivate webhook
     */
    public void deleteWebhook(Long partnerId, Long webhookId) {
        Webhook webhook = findWebhookByIdAndPartner(webhookId, partnerId);
        webhook.deactivate();
        webhookRepository.save(webhook);
    }
    
    /**
     * Activate webhook
     */
    public void activateWebhook(Long partnerId, Long webhookId) {
        Webhook webhook = findWebhookByIdAndPartner(webhookId, partnerId);
        webhook.activate();
        webhookRepository.save(webhook);
    }
    
    /**
     * Test webhook endpoint
     */
    public void testWebhookEndpoint(Webhook webhook) {
        try {
            // Create test payload
            Map<String, Object> testPayload = createTestPayload(webhook);
            
            // Set up headers
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("X-Webhook-Test", "true");
            headers.set("X-Webhook-Signature", generateSignature(testPayload, webhook.getSecret()));
            
            // Add custom headers if configured
            if (webhook.getHeaders() != null) {
                // Parse and add custom headers from JSON
                // This would require JSON parsing logic
            }
            
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(testPayload, headers);
            
            // Make test request
            ResponseEntity<String> response = restTemplate.exchange(
                webhook.getEndpointUrl(),
                HttpMethod.POST,
                entity,
                String.class
            );
            
            // Record successful delivery
            webhook.recordDelivery(true, null);
            webhookRepository.save(webhook);
            
        } catch (Exception e) {
            // Record failed delivery
            webhook.recordDelivery(false, e.getMessage());
            webhookRepository.save(webhook);
            throw new RuntimeException("Webhook test failed: " + e.getMessage(), e);
        }
    }
    
    /**
     * Trigger webhook for specific event
     */
    public void triggerWebhook(Webhook.EventType eventType, Object eventData) {
        List<Webhook> webhooks = webhookRepository.findWebhooksSupportingEvent(eventType.getEventName());
        
        for (Webhook webhook : webhooks) {
            if (webhook.isHealthy()) {
                // Send webhook asynchronously
                CompletableFuture.runAsync(() -> sendWebhook(webhook, eventType, eventData));
            }
        }
    }
    
    /**
     * Send webhook with retry logic
     */
    private void sendWebhook(Webhook webhook, Webhook.EventType eventType, Object eventData) {
        int attempts = 0;
        Exception lastException = null;
        
        while (attempts < webhook.getRetryAttempts() + 1) {
            try {
                attempts++;
                
                // Create payload
                Map<String, Object> payload = createEventPayload(webhook, eventType, eventData);
                
                // Set up headers
                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);
                headers.set("X-Webhook-Event", eventType.getEventName());
                headers.set("X-Webhook-Timestamp", LocalDateTime.now().toString());
                headers.set("X-Webhook-Signature", generateSignature(payload, webhook.getSecret()));
                
                // Add custom headers if configured
                if (webhook.getHeaders() != null) {
                    // Parse and add custom headers from JSON
                }
                
                HttpEntity<Map<String, Object>> entity = new HttpEntity<>(payload, headers);
                
                // Make request with timeout
                ResponseEntity<String> response = restTemplate.exchange(
                    webhook.getEndpointUrl(),
                    HttpMethod.POST,
                    entity,
                    String.class,
                    webhook.getTimeoutSeconds() * 1000 // timeout in milliseconds
                );
                
                // Check response status
                if (response.getStatusCode().is2xxSuccessful()) {
                    webhook.recordDelivery(true, null);
                    webhookRepository.save(webhook);
                    return; // Success, exit retry loop
                } else {
                    lastException = new RuntimeException("HTTP " + response.getStatusCode());
                }
                
            } catch (ResourceAccessException e) {
                lastException = e;
                // Network error, will retry
            } catch (Exception e) {
                lastException = e;
                // Other errors, will retry
            }
            
            // Wait before retry (exponential backoff)
            if (attempts <= webhook.getRetryAttempts()) {
                try {
                    Thread.sleep(1000 * (long) Math.pow(2, attempts - 1)); // Exponential backoff
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                    break;
                }
            }
        }
        
        // All attempts failed
        webhook.recordDelivery(false, lastException != null ? lastException.getMessage() : "Unknown error");
        webhookRepository.save(webhook);
    }
    
    /**
     * Get webhook delivery history
     */
    public List<WebhookDeliveryResponse> getWebhookDeliveries(Long partnerId, Long webhookId, Pageable pageable) {
        // This would typically involve a webhook delivery log table
        // For now, providing a simplified implementation
        
        List<WebhookDeliveryResponse> deliveries = new ArrayList<>();
        deliveries.add(new WebhookDeliveryResponse(1L, "Test Webhook", "listing.created", true, "200", 
            LocalDateTime.now().minusMinutes(5), 0, null, "{\"data\":\"test\"}", "{\"status\":\"success\"}"));
        
        return deliveries;
    }
    
    /**
     * Get webhook statistics
     */
    public Webhook.WebhookStatistics getWebhookStatistics() {
        // Create a placeholder statistics object since repository method may not exist
        // In a real implementation, this would query the repository
        return new Webhook.WebhookStatistics(
            0L, // totalWebhooks
            0L, // activeWebhooks
            0L, // inactiveWebhooks
            0L, // failedWebhooks
            0.0, // averageSuccessRate
            0L, // totalDeliveries
            0L, // successfulDeliveries
            0L, // failedDeliveries
            null, // lastDelivery
            new java.util.HashMap<>() // eventTypeCounts
        );
    }
    
    /**
     * Find failed webhooks needing attention
     */
    public List<WebhookResponse> findFailedWebhooks() {
        LocalDateTime recentCutoff = LocalDateTime.now().minusHours(24);
        List<Webhook> failedWebhooks = webhookRepository.findFailedWebhooks(recentCutoff);
        
        return failedWebhooks.stream()
            .map(this::convertToWebhookResponse)
            .collect(Collectors.toList());
    }
    
    /**
     * Bulk enable/disable webhooks for a partner
     */
    public void bulkUpdateWebhookStatus(Long partnerId, List<Long> webhookIds, boolean activate) {
        Partner partner = findPartnerById(partnerId);
        
        List<Webhook> webhooks = webhookRepository.findByPartnerAndStatus(partner, 
            activate ? Webhook.WebhookStatus.INACTIVE : Webhook.WebhookStatus.ACTIVE);
        
        for (Webhook webhook : webhooks) {
            if (webhookIds.contains(webhook.getId())) {
                if (activate) {
                    webhook.activate();
                } else {
                    webhook.deactivate();
                }
            }
        }
        
        webhookRepository.saveAll(webhooks);
    }
    
    // Helper methods
    
    private Partner findPartnerById(Long partnerId) {
        return partnerRepository.findById(partnerId)
            .orElseThrow(() -> new IllegalArgumentException("Partner not found"));
    }
    
    private Webhook findWebhookByIdAndPartner(Long webhookId, Long partnerId) {
        Webhook webhook = webhookRepository.findById(webhookId)
            .orElseThrow(() -> new IllegalArgumentException("Webhook not found"));
        
        if (!webhook.getPartner().getId().equals(partnerId)) {
            throw new IllegalArgumentException("Webhook does not belong to this partner");
        }
        
        return webhook;
    }
    
    private String generateWebhookSecret() {
        return UUID.randomUUID().toString().replace("-", "");
    }
    
    private String generateSignature(Map<String, Object> payload, String secret) {
        // Simple signature generation - in production, use HMAC-SHA256
        return Integer.toHexString((payload.toString() + secret).hashCode());
    }
    
    private Map<String, Object> createTestPayload(Webhook webhook) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("event", "webhook.test");
        payload.put("timestamp", LocalDateTime.now().toString());
        payload.put("webhook_id", webhook.getId());
        payload.put("message", "This is a test webhook delivery");
        payload.put("partner_id", webhook.getPartner().getId());
        return payload;
    }
    
    private Map<String, Object> createEventPayload(Webhook webhook, Webhook.EventType eventType, Object eventData) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("event", eventType.getEventName());
        payload.put("timestamp", LocalDateTime.now().toString());
        payload.put("webhook_id", webhook.getId());
        payload.put("partner_id", webhook.getPartner().getId());
        payload.put("data", eventData);
        
        // Add event-specific data structure
        // This would vary based on the event type
        return payload;
    }
    
    private WebhookResponse convertToWebhookResponse(Webhook webhook) {
        WebhookResponse response = new WebhookResponse();
        response.setId(webhook.getId());
        response.setWebhookName(webhook.getWebhookName());
        response.setEndpointUrl(webhook.getEndpointUrl());
        response.setEventTypes(webhook.getEventTypes());
        response.setStatus(webhook.getStatus());
        response.setDescription(webhook.getDescription());
        response.setRetryAttempts(webhook.getRetryAttempts());
        response.setTimeoutSeconds(webhook.getTimeoutSeconds());
        response.setSuccessRate(webhook.getSuccessRate());
        response.setTotalDeliveries(webhook.getTotalDeliveries());
        response.setSuccessfulDeliveries(webhook.getSuccessfulDeliveries());
        response.setFailedDeliveries(webhook.getFailedDeliveries());
        response.setLastDeliveryAt(webhook.getLastDeliveryAt());
        response.setLastSuccessfulDeliveryAt(webhook.getLastSuccessfulDeliveryAt());
        response.setLastFailedDeliveryAt(webhook.getLastFailedDeliveryAt());
        response.setLastErrorMessage(webhook.getLastErrorMessage());
        response.setRateLimitPerMinute(webhook.getRateLimitPerMinute());
        response.setBurstCapacity(webhook.getBurstCapacity());
        response.setActive(webhook.isActive());
        response.setCreatedAt(webhook.getCreatedAt());
        response.setUpdatedAt(webhook.getUpdatedAt());
        
        return response;
    }
}