package com.linka.backend.repository;

import com.linka.backend.entity.PartnerAPIKey;
import com.linka.backend.entity.Partner;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Repository for PartnerAPIKey entity operations
 * Provides database access and custom queries for API key management
 */
@Repository
public interface PartnerAPIKeyRepository extends JpaRepository<PartnerAPIKey, Long> {
    
    /**
     * Find API key by key value (for authentication)
     */
    Optional<PartnerAPIKey> findByApiKey(String apiKey);
    
    /**
     * Find API keys by partner
     */
    List<PartnerAPIKey> findByPartner(Partner partner);
    
    /**
     * Find API keys by partner with pagination
     */
    Page<PartnerAPIKey> findByPartner(Partner partner, Pageable pageable);
    
    /**
     * Find active API keys by partner
     */
    List<PartnerAPIKey> findByPartnerAndActiveTrue(Partner partner);
    
    /**
     * Find API keys by environment
     */
    List<PartnerAPIKey> findByEnvironment(PartnerAPIKey.Environment environment);
    
    /**
     * Find active API keys by environment
     */
    List<PartnerAPIKey> findByEnvironmentAndActiveTrue(PartnerAPIKey.Environment environment);
    
    /**
     * Find API keys by partner and environment
     */
    List<PartnerAPIKey> findByPartnerAndEnvironment(Partner partner, PartnerAPIKey.Environment environment);
    
    /**
     * Find API keys by partner, environment, and active status
     */
    List<PartnerAPIKey> findByPartnerAndEnvironmentAndActiveTrue(Partner partner, PartnerAPIKey.Environment environment);
    
    /**
     * Find API keys by key name
     */
    List<PartnerAPIKey> findByKeyName(String keyName);
    
    /**
     * Find API keys that expire within the specified time
     */
    @Query("SELECT ak FROM PartnerAPIKey ak WHERE ak.expiresAt <= :expiryTime AND ak.active = true")
    List<PartnerAPIKey> findExpiringApiKeys(@Param("expiryTime") LocalDateTime expiryTime);
    
    /**
     * Find API keys that haven't been used recently
     */
    @Query("SELECT ak FROM PartnerAPIKey ak WHERE ak.lastUsedAt IS NULL OR ak.lastUsedAt < :cutoffDate")
    List<PartnerAPIKey> findUnusedApiKeys(@Param("cutoffDate") LocalDateTime cutoffDate);
    
    /**
     * Find API keys by partner with high usage
     */
    @Query("SELECT ak FROM PartnerAPIKey ak WHERE ak.partner = :partner AND ak.usageCount > :threshold")
    List<PartnerAPIKey> findHighUsageApiKeys(@Param("partner") Partner partner, @Param("threshold") long threshold);
    
    /**
     * Find API keys exceeding daily limits
     */
    @Query("SELECT ak FROM PartnerAPIKey ak WHERE ak.requestsToday >= ak.maxRequestsPerDay AND ak.active = true")
    List<PartnerAPIKey> findApiKeysExceededDailyLimit();
    
    /**
     * Find API keys that are expired
     */
    @Query("SELECT ak FROM PartnerAPIKey ak WHERE ak.expiresAt IS NOT NULL AND ak.expiresAt <= :currentTime")
    List<PartnerAPIKey> findExpiredApiKeys(@Param("currentTime") LocalDateTime currentTime);
    
    /**
     * Find API keys by IP restriction
     * Uses LIKE to match IP address in comma-separated list stored as JSON string
     */
    @Query("SELECT ak FROM PartnerAPIKey ak WHERE ak.allowedIPs IS NOT NULL AND ak.allowedIPs LIKE CONCAT('%,', :ipAddress, ',%') " +
           "OR ak.allowedIPs LIKE CONCAT(:ipAddress, ',%') " +
           "OR ak.allowedIPs LIKE CONCAT('%,', :ipAddress) " +
           "OR ak.allowedIPs = :ipAddress")
    List<PartnerAPIKey> findApiKeysByAllowedIP(@Param("ipAddress") String ipAddress);
    
    /**
     * Find most recently used API keys
     */
    @Query("SELECT ak FROM PartnerAPIKey ak WHERE ak.lastUsedAt IS NOT NULL ORDER BY ak.lastUsedAt DESC")
    List<PartnerAPIKey> findMostRecentlyUsedApiKeys(Pageable pageable);
    
    /**
     * Find API keys by partner with specific usage range
     */
    @Query("SELECT ak FROM PartnerAPIKey ak WHERE ak.partner = :partner AND ak.usageCount BETWEEN :minUsage AND :maxUsage")
    List<PartnerAPIKey> findApiKeysByUsageRange(@Param("partner") Partner partner, 
                                               @Param("minUsage") long minUsage, 
                                               @Param("maxUsage") long maxUsage);
    
    /**
     * Count active API keys by partner
     */
    @Query("SELECT COUNT(ak) FROM PartnerAPIKey ak WHERE ak.partner = :partner AND ak.active = true")
    long countActiveApiKeysByPartner(@Param("partner") Partner partner);
    
    /**
     * Get API key usage statistics
     */
    @Query("SELECT " +
           "COUNT(ak) as totalKeys, " +
           "COUNT(CASE WHEN ak.active = true THEN 1 END) as activeKeys, " +
           "SUM(ak.usageCount) as totalUsage, " +
           "SUM(ak.requestsToday) as totalRequestsToday " +
           "FROM PartnerAPIKey ak")
    APIKeyStatistics getAPIKeyStatistics();
    
    /**
     * Find API keys by partner and rate limit
     */
    @Query("SELECT ak FROM PartnerAPIKey ak WHERE ak.partner = :partner AND ak.rateLimitPerMinute <= :maxRateLimit")
    List<PartnerAPIKey> findApiKeysByRateLimit(@Param("partner") Partner partner, @Param("maxRateLimit") int maxRateLimit);
    
    /**
     * Find API keys that need daily reset
     */
    @Query("SELECT ak FROM PartnerAPIKey ak WHERE ak.dailyResetDate IS NULL OR ak.dailyResetDate < :today")
    List<PartnerAPIKey> findApiKeysNeedingDailyReset(@Param("today") LocalDateTime today);
    
    /**
     * Search API keys by name or description
     */
    @Query("SELECT ak FROM PartnerAPIKey ak WHERE " +
           "LOWER(ak.keyName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(ak.description) LIKE LOWER(CONCAT('%', :searchTerm, '%'))")
    Page<PartnerAPIKey> searchApiKeys(@Param("searchTerm") String searchTerm, Pageable pageable);
    
    /**
     * Find API keys with zero usage
     */
    @Query("SELECT ak FROM PartnerAPIKey ak WHERE ak.usageCount = 0")
    List<PartnerAPIKey> findUnusedApiKeys();
    
    /**
     * Find API keys by environment and partner status
     */
    @Query("SELECT ak FROM PartnerAPIKey ak WHERE ak.environment = :environment AND ak.partner.status = 'ACTIVE'")
    List<PartnerAPIKey> findActiveApiKeysByEnvironment(@Param("environment") PartnerAPIKey.Environment environment);
    
    /**
     * Check if API key name exists for partner
     */
    boolean existsByKeyNameAndPartner(String keyName, Partner partner);
    
    /**
     * Find duplicate API keys (by hash)
     */
    @Query("SELECT ak FROM PartnerAPIKey ak WHERE ak.keyHash IN " +
           "(SELECT ak2.keyHash FROM PartnerAPIKey ak2 GROUP BY ak2.keyHash HAVING COUNT(ak2) > 1)")
    List<PartnerAPIKey> findDuplicateApiKeys();
    
    /**
     * Get top API keys by usage
     */
    @Query("SELECT ak FROM PartnerAPIKey ak WHERE ak.active = true ORDER BY ak.usageCount DESC")
    List<PartnerAPIKey> findTopApiKeysByUsage(Pageable pageable);
    
    /**
     * Find API keys created in date range
     */
    @Query("SELECT ak FROM PartnerAPIKey ak WHERE ak.createdAt BETWEEN :startDate AND :endDate")
    List<PartnerAPIKey> findApiKeysByCreatedAtRange(@Param("startDate") LocalDateTime startDate, 
                                                  @Param("endDate") LocalDateTime endDate);
    
    /**
     * API Key statistics data class
     */
    interface APIKeyStatistics {
        Long getTotalKeys();
        Long getActiveKeys();
        Long getTotalUsage();
        Long getTotalRequestsToday();
    }
}