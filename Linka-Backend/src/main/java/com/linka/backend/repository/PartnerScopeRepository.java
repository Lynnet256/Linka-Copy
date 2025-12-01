package com.linka.backend.repository;

import com.linka.backend.entity.PartnerScope;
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
 * Repository for PartnerScope entity operations
 * Provides database access and custom queries for scope management
 */
@Repository
public interface PartnerScopeRepository extends JpaRepository<PartnerScope, Long> {
    
    /**
     * Find scope by partner and scope name
     */
    Optional<PartnerScope> findByPartnerAndScopeName(Partner partner, String scopeName);
    
    /**
     * Find scopes by partner
     */
    List<PartnerScope> findByPartner(Partner partner);
    
    /**
     * Find scopes by partner with pagination
     */
    Page<PartnerScope> findByPartner(Partner partner, Pageable pageable);
    
    /**
     * Find granted scopes by partner
     */
    List<PartnerScope> findByPartnerAndGrantedTrue(Partner partner);
    
    /**
     * Find scopes by scope name
     */
    List<PartnerScope> findByScopeName(String scopeName);
    
    /**
     * Find granted scopes by scope name
     */
    List<PartnerScope> findByScopeNameAndGrantedTrue(String scopeName);
    
    /**
     * Find scopes by partner and granted status
     */
    List<PartnerScope> findByPartnerAndGranted(Partner partner, boolean granted);
    
    /**
     * Find expired scopes
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.expiresAt IS NOT NULL AND ps.expiresAt <= :currentTime")
    List<PartnerScope> findExpiredScopes(@Param("currentTime") LocalDateTime currentTime);
    
    /**
     * Find scopes expiring within specified time
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.expiresAt IS NOT NULL AND ps.expiresAt BETWEEN :currentTime AND :expiryTime")
    List<PartnerScope> findScopesExpiringSoon(@Param("currentTime") LocalDateTime currentTime, 
                                            @Param("expiryTime") LocalDateTime expiryTime);
    
    /**
     * Find revoked scopes
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.revokedAt IS NOT NULL")
    List<PartnerScope> findRevokedScopes();
    
    /**
     * Find scopes with usage
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.usageCount > 0")
    List<PartnerScope> findScopesWithUsage();
    
    /**
     * Find high-usage scopes
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.usageCount > :threshold")
    List<PartnerScope> findHighUsageScopes(@Param("threshold") long threshold);
    
    /**
     * Find scopes by partner and scope pattern
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.partner = :partner AND ps.scopeName LIKE CONCAT(:pattern, '%')")
    List<PartnerScope> findScopesByPartnerAndPattern(@Param("partner") Partner partner, @Param("pattern") String pattern);
    
    /**
     * Find scopes by rate limit override
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.rateLimitOverride IS NOT NULL")
    List<PartnerScope> findScopesWithRateLimitOverride();
    
    /**
     * Find scopes by daily limit override
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.dailyLimitOverride IS NOT NULL")
    List<PartnerScope> findScopesWithDailyLimitOverride();
    
    /**
     * Find recently used scopes
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.lastUsedAt IS NOT NULL ORDER BY ps.lastUsedAt DESC")
    List<PartnerScope> findRecentlyUsedScopes(Pageable pageable);
    
    /**
     * Find unused scopes
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.usageCount = 0")
    List<PartnerScope> findUnusedScopes();
    
    /**
     * Find scopes by partner that are usable
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.partner = :partner AND ps.granted = true " +
           "AND (ps.expiresAt IS NULL OR ps.expiresAt > :currentTime) " +
           "AND ps.revokedAt IS NULL")
    List<PartnerScope> findUsableScopesByPartner(@Param("partner") Partner partner, @Param("currentTime") LocalDateTime currentTime);
    
    /**
     * Get scope usage statistics
     */
    @Query("SELECT " +
           "COUNT(ps) as totalScopes, " +
           "COUNT(CASE WHEN ps.granted = true THEN 1 END) as grantedScopes, " +
           "SUM(ps.usageCount) as totalUsage, " +
           "AVG(ps.usageCount) as averageUsage " +
           "FROM PartnerScope ps")
    ScopeStatistics getScopeStatistics();
    
    /**
     * Find scopes by partner with conditions
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.partner = :partner AND ps.conditions IS NOT NULL")
    List<PartnerScope> findScopesWithConditions(@Param("partner") Partner partner);
    
    /**
     * Find scopes with specific rate limit override
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.rateLimitOverride = :rateLimit")
    List<PartnerScope> findScopesByRateLimitOverride(@Param("rateLimit") Integer rateLimit);
    
    /**
     * Count granted scopes by partner
     */
    @Query("SELECT COUNT(ps) FROM PartnerScope ps WHERE ps.partner = :partner AND ps.granted = true")
    long countGrantedScopesByPartner(@Param("partner") Partner partner);
    
    /**
     * Find top scopes by usage
     */
    @Query("SELECT ps FROM PartnerScope ps ORDER BY ps.usageCount DESC")
    List<PartnerScope> findTopScopesByUsage(Pageable pageable);
    
    /**
     * Find scopes created in date range
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.createdAt BETWEEN :startDate AND :endDate")
    List<PartnerScope> findScopesByCreatedAtRange(@Param("startDate") LocalDateTime startDate, 
                                                @Param("endDate") LocalDateTime endDate);
    
    /**
     * Search scopes by name or description
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE " +
           "LOWER(ps.scopeName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(ps.description) LIKE LOWER(CONCAT('%', :searchTerm, '%'))")
    Page<PartnerScope> searchScopes(@Param("searchTerm") String searchTerm, Pageable pageable);
    
    /**
     * Find scopes by partner that need review (expired or revoked)
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.partner = :partner AND " +
           "(ps.expiresAt <= :currentTime OR ps.revokedAt IS NOT NULL)")
    List<PartnerScope> findScopesNeedingReview(@Param("partner") Partner partner, @Param("currentTime") LocalDateTime currentTime);
    
    /**
     * Check if scope name exists for partner
     */
    boolean existsByPartnerAndScopeName(Partner partner, String scopeName);
    
    /**
     * Find scopes with recent activity
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.lastUsedAt >= :since")
    List<PartnerScope> findScopesWithRecentActivity(@Param("since") LocalDateTime since);
    
    /**
     * Find scopes by category (based on scope name prefix)
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.scopeName LIKE CONCAT(:category, ':%')")
    List<PartnerScope> findScopesByCategory(@Param("category") String category);
    
    /**
     * Find business-specific scopes for partner
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.partner = :partner AND ps.scopeName LIKE CONCAT(:prefix, '%')")
    List<PartnerScope> findBusinessSpecificScopes(@Param("partner") Partner partner, @Param("prefix") String prefix);
    
    /**
     * Get partner scope usage summary
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.partner = :partner ORDER BY ps.usageCount DESC")
    List<PartnerScope> getPartnerScopeUsageSummary(@Param("partner") Partner partner);
    
    /**
     * Find scopes that can be renewed (expired but recently used)
     */
    @Query("SELECT ps FROM PartnerScope ps WHERE ps.expiresAt <= :currentTime " +
           "AND ps.usageCount > 0 " +
           "AND (ps.lastUsedAt IS NULL OR ps.lastUsedAt > :recentCutoff)")
    List<PartnerScope> findRenewableScopes(@Param("currentTime") LocalDateTime currentTime, 
                                         @Param("recentCutoff") LocalDateTime recentCutoff);
    
    /**
     * Scope statistics data class
     */
    interface ScopeStatistics {
        Long getTotalScopes();
        Long getGrantedScopes();
        Long getTotalUsage();
        Double getAverageUsage();
    }
}