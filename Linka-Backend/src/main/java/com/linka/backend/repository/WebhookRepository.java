package com.linka.backend.repository;

import com.linka.backend.entity.Webhook;
import com.linka.backend.entity.Partner;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Repository for Webhook entity operations
 * Provides database access and custom queries for webhook management
 */
@Repository
public interface WebhookRepository extends JpaRepository<Webhook, Long> {
    
    /**
     * Find webhooks by partner
     */
    List<Webhook> findByPartner(Partner partner);
    
    /**
     * Find webhooks by partner with pagination
     */
    Page<Webhook> findByPartner(Partner partner, Pageable pageable);
    
    /**
     * Find active webhooks by partner
     */
    List<Webhook> findByPartnerAndActiveTrue(Partner partner);
    
    /**
     * Find webhooks by status
     */
    List<Webhook> findByStatus(Webhook.WebhookStatus status);
    
    /**
     * Find webhooks by endpoint URL
     */
    List<Webhook> findByEndpointUrl(String endpointUrl);
    
    /**
     * Find webhooks by event type
     */
    @Query("SELECT w FROM Webhook w JOIN w.eventTypes et WHERE et = :eventType")
    List<Webhook> findByEventType(@Param("eventType") String eventType);
    
    /**
     * Find webhooks by partner and event type
     */
    @Query("SELECT w FROM Webhook w JOIN w.eventTypes et WHERE w.partner = :partner AND et = :eventType")
    List<Webhook> findByPartnerAndEventType(@Param("partner") Partner partner, @Param("eventType") String eventType);
    
    /**
     * Find webhooks supporting specific event
     */
    @Query("SELECT w FROM Webhook w WHERE :eventType MEMBER OF w.eventTypes AND w.active = true")
    List<Webhook> findWebhooksSupportingEvent(@Param("eventType") String eventType);
    
    /**
     * Find webhooks by success rate
     */
    @Query("SELECT w FROM Webhook w WHERE w.successRate <= :minSuccessRate")
    List<Webhook> findWebhooksByMinSuccessRate(@Param("minSuccessRate") Double minSuccessRate);
    
    /**
     * Find failed webhooks (low success rate or recent failures)
     */
    @Query("SELECT w FROM Webhook w WHERE w.successRate < 80.0 OR " +
           "(w.lastFailedDeliveryAt IS NOT NULL AND w.lastFailedDeliveryAt > :recentCutoff)")
    List<Webhook> findFailedWebhooks(@Param("recentCutoff") LocalDateTime recentCutoff);
    
    /**
     * Find webhooks with recent activity
     */
    @Query("SELECT w FROM Webhook w WHERE w.lastDeliveryAt >= :since")
    List<Webhook> findWebhooksWithRecentActivity(@Param("since") LocalDateTime since);
    
    /**
     * Find webhooks that haven't delivered recently
     */
    @Query("SELECT w FROM Webhook w WHERE w.lastDeliveryAt IS NULL OR w.lastDeliveryAt < :cutoffDate")
    List<Webhook> findInactiveWebhooks(@Param("cutoffDate") LocalDateTime cutoffDate);
    
    /**
     * Find webhooks by endpoint URL pattern
     */
    @Query("SELECT w FROM Webhook w WHERE w.endpointUrl LIKE CONCAT('%', :pattern, '%')")
    List<Webhook> findWebhooksByUrlPattern(@Param("pattern") String pattern);
    
    /**
     * Find webhooks with high delivery volume
     */
    @Query("SELECT w FROM Webhook w WHERE w.totalDeliveries > :threshold")
    List<Webhook> findHighVolumeWebhooks(@Param("threshold") long threshold);
    
    /**
     * Find webhooks by partner and status
     */
    List<Webhook> findByPartnerAndStatus(Partner partner, Webhook.WebhookStatus status);
    
    /**
     * Find webhooks that need retry
     */
    @Query("SELECT w FROM Webhook w WHERE w.active = true AND w.status = 'ACTIVE'")
    List<Webhook> findActiveWebhooksNeedingRetry();
    
    /**
     * Get webhook delivery statistics
     */
    @Query("SELECT " +
           "COUNT(w) as totalWebhooks, " +
           "COUNT(CASE WHEN w.active = true THEN 1 END) as activeWebhooks, " +
           "SUM(w.totalDeliveries) as totalDeliveries, " +
           "SUM(w.successfulDeliveries) as successfulDeliveries, " +
           "SUM(w.failedDeliveries) as failedDeliveries, " +
           "AVG(w.successRate) as averageSuccessRate " +
           "FROM Webhook w")
    WebhookStatistics getWebhookStatistics();
    
    /**
     * Find webhooks by partner and event type with pagination
     */
    @Query("SELECT DISTINCT w FROM Webhook w JOIN w.eventTypes et WHERE w.partner = :partner AND et = :eventType")
    Page<Webhook> findByPartnerAndEventTypePaginated(@Param("partner") Partner partner, 
                                                   @Param("eventType") String eventType, 
                                                   Pageable pageable);
    
    /**
     * Find webhooks by delivery failure rate
     */
    @Query("SELECT w FROM Webhook w WHERE (w.failedDeliveries * 100.0 / NULLIF(w.totalDeliveries, 0)) > :failureRateThreshold")
    List<Webhook> findWebhooksByFailureRate(@Param("failureRateThreshold") Double failureRateThreshold);
    
    /**
     * Find webhooks created in date range
     */
    @Query("SELECT w FROM Webhook w WHERE w.createdAt BETWEEN :startDate AND :endDate")
    List<Webhook> findWebhooksByCreatedAtRange(@Param("startDate") LocalDateTime startDate, 
                                             @Param("endDate") LocalDateTime endDate);
    
    /**
     * Find webhooks by partner with delivery statistics
     */
    @Query("SELECT w FROM Webhook w WHERE w.partner = :partner ORDER BY w.totalDeliveries DESC")
    List<Webhook> findWebhooksByPartnerOrderByDeliveries(@Param("partner") Partner partner);
    
    /**
     * Search webhooks by name or description
     */
    @Query("SELECT w FROM Webhook w WHERE " +
           "LOWER(w.webhookName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(w.description) LIKE LOWER(CONCAT('%', :searchTerm, '%'))")
    Page<Webhook> searchWebhooks(@Param("searchTerm") String searchTerm, Pageable pageable);
    
    /**
     * Find webhooks by timeout configuration
     */
    @Query("SELECT w FROM Webhook w WHERE w.timeoutSeconds <= :maxTimeout")
    List<Webhook> findWebhooksByTimeout(@Param("maxTimeout") int maxTimeout);
    
    /**
     * Find webhooks with specific rate limit
     */
    @Query("SELECT w FROM Webhook w WHERE w.rateLimitPerMinute >= :minRateLimit")
    List<Webhook> findWebhooksByMinRateLimit(@Param("minRateLimit") int minRateLimit);
    
    /**
     * Find webhooks that haven't been updated recently
     */
    @Query("SELECT w FROM Webhook w WHERE w.updatedAt < :cutoffDate")
    List<Webhook> findStaleWebhooks(@Param("cutoffDate") LocalDateTime cutoffDate);
    
    /**
     * Count webhooks by partner and status
     */
    @Query("SELECT COUNT(w) FROM Webhook w WHERE w.partner = :partner AND w.status = :status")
    long countWebhooksByPartnerAndStatus(@Param("partner") Partner partner, @Param("status") Webhook.WebhookStatus status);
    
    /**
     * Find most recently delivered webhooks
     */
    @Query("SELECT w FROM Webhook w WHERE w.lastDeliveryAt IS NOT NULL ORDER BY w.lastDeliveryAt DESC")
    List<Webhook> findMostRecentlyDeliveredWebhooks(Pageable pageable);
    
    /**
     * Find webhooks by endpoint domain
     */
    @Query("SELECT w FROM Webhook w WHERE w.endpointUrl LIKE CONCAT('%://', :domain, '/%')")
    List<Webhook> findWebhooksByDomain(@Param("domain") String domain);
    
    /**
     * Get top performing webhooks
     */
    @Query("SELECT w FROM Webhook w WHERE w.active = true AND w.totalDeliveries > 0 ORDER BY w.successRate DESC, w.totalDeliveries DESC")
    List<Webhook> findTopPerformingWebhooks(Pageable pageable);
    
    /**
     * Check if endpoint URL exists
     */
    boolean existsByEndpointUrl(String endpointUrl);
    
    /**
     * Find webhooks with no successful deliveries
     */
    @Query("SELECT w FROM Webhook w WHERE w.totalDeliveries > 0 AND w.successfulDeliveries = 0")
    List<Webhook> findWebhooksWithNoSuccessfulDeliveries();
    
    /**
     * Find webhooks by retry configuration
     */
    @Query("SELECT w FROM Webhook w WHERE w.retryAttempts <= :maxRetries")
    List<Webhook> findWebhooksByMaxRetries(@Param("maxRetries") int maxRetries);
    
    /**
     * Webhook statistics data class
     */
    interface WebhookStatistics {
        Long getTotalWebhooks();
        Long getActiveWebhooks();
        Long getTotalDeliveries();
        Long getSuccessfulDeliveries();
        Long getFailedDeliveries();
        Double getAverageSuccessRate();
    }
}