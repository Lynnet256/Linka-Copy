package com.linka.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Manages webhook configurations for real-time notifications to partner systems
 * Supports different event types like listing updates, order status changes, etc.
 */
@Entity
@Table(name = "webhooks")
public class Webhook {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Webhook name is required")
    @Size(max = 100, message = "Webhook name cannot exceed 100 characters")
    @Column(name = "webhook_name", nullable = false)
    private String webhookName;
    
    @NotBlank(message = "Endpoint URL is required")
    @Column(name = "endpoint_url", nullable = false)
    private String endpointUrl;
    
    @NotBlank(message = "Secret is required")
    @Column(name = "secret", nullable = false)
    private String secret;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "partner_id", nullable = false)
    private Partner partner;
    
    @ElementCollection
    @CollectionTable(name = "webhook_events", joinColumns = @JoinColumn(name = "webhook_id"))
    @Column(name = "event_type")
    private List<String> eventTypes = new ArrayList<>();
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private WebhookStatus status = WebhookStatus.ACTIVE;
    
    @Column(name = "description")
    private String description;
    
    @Column(name = "retry_attempts", nullable = false)
    private int retryAttempts = 3;
    
    @Column(name = "timeout_seconds", nullable = false)
    private int timeoutSeconds = 30;
    
    @Column(name = "success_rate")
    private Double successRate = 100.0;
    
    @Column(name = "total_deliveries", nullable = false)
    private long totalDeliveries = 0;
    
    @Column(name = "successful_deliveries", nullable = false)
    private long successfulDeliveries = 0;
    
    @Column(name = "failed_deliveries", nullable = false)
    private long failedDeliveries = 0;
    
    @Column(name = "last_delivery_at")
    private LocalDateTime lastDeliveryAt;
    
    @Column(name = "last_successful_delivery_at")
    private LocalDateTime lastSuccessfulDeliveryAt;
    
    @Column(name = "last_failed_delivery_at")
    private LocalDateTime lastFailedDeliveryAt;
    
    @Column(name = "last_error_message")
    private String lastErrorMessage;
    
    @Column(name = "rate_limit_per_minute", nullable = false)
    private int rateLimitPerMinute = 60;
    
    @Column(name = "burst_capacity", nullable = false)
    private int burstCapacity = 10;
    
    @Column(name = "is_active", nullable = false)
    private boolean active = true;
    
    @Column(name = "filters", nullable = true)
    private String filters; // JSON string for advanced filtering
    
    @Column(name = "headers", nullable = true)
    private String headers; // JSON string for custom HTTP headers
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
    
    @Column(name = "deactivated_at")
    private LocalDateTime deactivatedAt;
    
    // Constructors
    public Webhook() {}
    
    public Webhook(String webhookName, String endpointUrl, String secret, Partner partner) {
        this.webhookName = webhookName;
        this.endpointUrl = endpointUrl;
        this.secret = secret;
        this.partner = partner;
    }
    
    // Enum definitions
    public enum WebhookStatus {
        ACTIVE,
        INACTIVE,
        FAILED,
        SUSPENDED
    }
    
    public enum EventType {
        // Listing Events
        LISTING_CREATED("listing.created"),
        LISTING_UPDATED("listing.updated"),
        LISTING_DELETED("listing.deleted"),
        LISTING_STATUS_CHANGED("listing.status_changed"),
        
        // Transaction Events
        TRANSACTION_CREATED("transaction.created"),
        TRANSACTION_UPDATED("transaction.updated"),
        TRANSACTION_COMPLETED("transaction.completed"),
        TRANSACTION_CANCELLED("transaction.cancelled"),
        
        // User Events
        USER_REGISTERED("user.registered"),
        USER_PROFILE_UPDATED("user.profile_updated"),
        
        // Inventory Events
        STOCK_LOW("inventory.stock_low"),
        STOCK_OUT("inventory.stock_out"),
        STOCK_RESTOCKED("inventory.restocked"),
        
        // Payment Events
        PAYMENT_INITIATED("payment.initiated"),
        PAYMENT_COMPLETED("payment.completed"),
        PAYMENT_FAILED("payment.failed"),
        PAYMENT_REFUNDED("payment.refunded"),
        
        // Delivery Events
        DELIVERY_SCHEDULED("delivery.scheduled"),
        DELIVERY_IN_TRANSIT("delivery.in_transit"),
        DELIVERY_COMPLETED("delivery.completed"),
        DELIVERY_FAILED("delivery.failed"),
        
        // System Events
        PARTNER_STATUS_CHANGED("partner.status_changed"),
        API_RATE_LIMIT_EXCEEDED("api.rate_limit_exceeded"),
        SYSTEM_MAINTENANCE("system.maintenance");
        
        private final String eventName;
        
        EventType(String eventName) {
            this.eventName = eventName;
        }
        
        public String getEventName() {
            return eventName;
        }
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getWebhookName() { return webhookName; }
    public void setWebhookName(String webhookName) { this.webhookName = webhookName; }
    
    public String getEndpointUrl() { return endpointUrl; }
    public void setEndpointUrl(String endpointUrl) { this.endpointUrl = endpointUrl; }
    
    public String getSecret() { return secret; }
    public void setSecret(String secret) { this.secret = secret; }
    
    public Partner getPartner() { return partner; }
    public void setPartner(Partner partner) { this.partner = partner; }
    
    public List<String> getEventTypes() { return eventTypes; }
    public void setEventTypes(List<String> eventTypes) { this.eventTypes = eventTypes; }
    
    public WebhookStatus getStatus() { return status; }
    public void setStatus(WebhookStatus status) { this.status = status; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    
    public int getRetryAttempts() { return retryAttempts; }
    public void setRetryAttempts(int retryAttempts) { this.retryAttempts = retryAttempts; }
    
    public int getTimeoutSeconds() { return timeoutSeconds; }
    public void setTimeoutSeconds(int timeoutSeconds) { this.timeoutSeconds = timeoutSeconds; }
    
    public Double getSuccessRate() { return successRate; }
    public void setSuccessRate(Double successRate) { this.successRate = successRate; }
    
    public long getTotalDeliveries() { return totalDeliveries; }
    public void setTotalDeliveries(long totalDeliveries) { this.totalDeliveries = totalDeliveries; }
    
    public long getSuccessfulDeliveries() { return successfulDeliveries; }
    public void setSuccessfulDeliveries(long successfulDeliveries) { this.successfulDeliveries = successfulDeliveries; }
    
    public long getFailedDeliveries() { return failedDeliveries; }
    public void setFailedDeliveries(long failedDeliveries) { this.failedDeliveries = failedDeliveries; }
    
    public LocalDateTime getLastDeliveryAt() { return lastDeliveryAt; }
    public void setLastDeliveryAt(LocalDateTime lastDeliveryAt) { this.lastDeliveryAt = lastDeliveryAt; }
    
    public LocalDateTime getLastSuccessfulDeliveryAt() { return lastSuccessfulDeliveryAt; }
    public void setLastSuccessfulDeliveryAt(LocalDateTime lastSuccessfulDeliveryAt) { this.lastSuccessfulDeliveryAt = lastSuccessfulDeliveryAt; }
    
    public LocalDateTime getLastFailedDeliveryAt() { return lastFailedDeliveryAt; }
    public void setLastFailedDeliveryAt(LocalDateTime lastFailedDeliveryAt) { this.lastFailedDeliveryAt = lastFailedDeliveryAt; }
    
    public String getLastErrorMessage() { return lastErrorMessage; }
    public void setLastErrorMessage(String lastErrorMessage) { this.lastErrorMessage = lastErrorMessage; }
    
    public int getRateLimitPerMinute() { return rateLimitPerMinute; }
    public void setRateLimitPerMinute(int rateLimitPerMinute) { this.rateLimitPerMinute = rateLimitPerMinute; }
    
    public int getBurstCapacity() { return burstCapacity; }
    public void setBurstCapacity(int burstCapacity) { this.burstCapacity = burstCapacity; }
    
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    
    public String getFilters() { return filters; }
    public void setFilters(String filters) { this.filters = filters; }
    
    public String getHeaders() { return headers; }
    public void setHeaders(String headers) { this.headers = headers; }
    
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    
    public LocalDateTime getDeactivatedAt() { return deactivatedAt; }
    public void setDeactivatedAt(LocalDateTime deactivatedAt) { this.deactivatedAt = deactivatedAt; }
    
    // Helper methods
    public void addEventType(EventType eventType) {
        String eventName = eventType.getEventName();
        if (!eventTypes.contains(eventName)) {
            eventTypes.add(eventName);
        }
    }
    
    public void removeEventType(EventType eventType) {
        eventTypes.remove(eventType.getEventName());
    }
    
    public boolean supportsEvent(EventType eventType) {
        return eventTypes.contains(eventType.getEventName());
    }
    
    public void recordDelivery(boolean success, String errorMessage) {
        this.totalDeliveries++;
        this.lastDeliveryAt = LocalDateTime.now();
        
        if (success) {
            this.successfulDeliveries++;
            this.lastSuccessfulDeliveryAt = LocalDateTime.now();
        } else {
            this.failedDeliveries++;
            this.lastFailedDeliveryAt = LocalDateTime.now();
            this.lastErrorMessage = errorMessage;
        }
        
        // Update success rate
        if (totalDeliveries > 0) {
            this.successRate = (double) successfulDeliveries / totalDeliveries * 100;
        }
        
        // Auto-suspend if success rate drops below 50%
        if (this.successRate < 50.0 && totalDeliveries >= 10) {
            this.status = WebhookStatus.FAILED;
        }
    }
    
    public void deactivate() {
        this.active = false;
        this.status = WebhookStatus.INACTIVE;
        this.deactivatedAt = LocalDateTime.now();
    }
    
    public void activate() {
        this.active = true;
        this.status = WebhookStatus.ACTIVE;
        this.deactivatedAt = null;
    }
    
    public boolean isHealthy() {
        return active && (successRate == null || successRate >= 80.0) && status == WebhookStatus.ACTIVE;
    }
    
    public boolean isRateLimited() {
        // This would typically be checked against a Redis counter
        // For now, we'll assume no rate limiting unless explicitly set
        return false;
    }
    
    public void generateSecret() {
        // Generate a random secret for webhook signature verification
        this.secret = java.util.UUID.randomUUID().toString().replace("-", "");
    }
    
    /**
     * Inner class for webhook statistics
     */
    public static class WebhookStatistics {
        private long totalWebhooks;
        private long activeWebhooks;
        private long inactiveWebhooks;
        private long failedWebhooks;
        private double averageSuccessRate;
        private long totalDeliveries;
        private long successfulDeliveries;
        private long failedDeliveries;
        private LocalDateTime lastDelivery;
        private Map<String, Long> eventTypeCounts;
        
        // Constructors
        public WebhookStatistics() {}
        
        public WebhookStatistics(long totalWebhooks, long activeWebhooks, long inactiveWebhooks, 
                               long failedWebhooks, double averageSuccessRate, long totalDeliveries,
                               long successfulDeliveries, long failedDeliveries, LocalDateTime lastDelivery,
                               Map<String, Long> eventTypeCounts) {
            this.totalWebhooks = totalWebhooks;
            this.activeWebhooks = activeWebhooks;
            this.inactiveWebhooks = inactiveWebhooks;
            this.failedWebhooks = failedWebhooks;
            this.averageSuccessRate = averageSuccessRate;
            this.totalDeliveries = totalDeliveries;
            this.successfulDeliveries = successfulDeliveries;
            this.failedDeliveries = failedDeliveries;
            this.lastDelivery = lastDelivery;
            this.eventTypeCounts = eventTypeCounts;
        }
        
        // Getters and Setters
        public long getTotalWebhooks() { return totalWebhooks; }
        public void setTotalWebhooks(long totalWebhooks) { this.totalWebhooks = totalWebhooks; }
        
        public long getActiveWebhooks() { return activeWebhooks; }
        public void setActiveWebhooks(long activeWebhooks) { this.activeWebhooks = activeWebhooks; }
        
        public long getInactiveWebhooks() { return inactiveWebhooks; }
        public void setInactiveWebhooks(long inactiveWebhooks) { this.inactiveWebhooks = inactiveWebhooks; }
        
        public long getFailedWebhooks() { return failedWebhooks; }
        public void setFailedWebhooks(long failedWebhooks) { this.failedWebhooks = failedWebhooks; }
        
        public double getAverageSuccessRate() { return averageSuccessRate; }
        public void setAverageSuccessRate(double averageSuccessRate) { this.averageSuccessRate = averageSuccessRate; }
        
        public long getTotalDeliveries() { return totalDeliveries; }
        public void setTotalDeliveries(long totalDeliveries) { this.totalDeliveries = totalDeliveries; }
        
        public long getSuccessfulDeliveries() { return successfulDeliveries; }
        public void setSuccessfulDeliveries(long successfulDeliveries) { this.successfulDeliveries = successfulDeliveries; }
        
        public long getFailedDeliveries() { return failedDeliveries; }
        public void setFailedDeliveries(long failedDeliveries) { this.failedDeliveries = failedDeliveries; }
        
        public LocalDateTime getLastDelivery() { return lastDelivery; }
        public void setLastDelivery(LocalDateTime lastDelivery) { this.lastDelivery = lastDelivery; }
        
        public Map<String, Long> getEventTypeCounts() { return eventTypeCounts; }
        public void setEventTypeCounts(Map<String, Long> eventTypeCounts) { this.eventTypeCounts = eventTypeCounts; }
    }
}