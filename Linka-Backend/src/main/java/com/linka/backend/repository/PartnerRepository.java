package com.linka.backend.repository;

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
 * Repository for Partner entity operations
 * Provides database access and custom queries for partner management
 */
@Repository
public interface PartnerRepository extends JpaRepository<Partner, Long> {
    
    /**
     * Find partner by business name (case insensitive)
     */
    Optional<Partner> findByBusinessNameIgnoreCase(String businessName);
    
    /**
     * Find partner by contact email
     */
    Optional<Partner> findByContactEmail(String contactEmail);
    
    /**
     * Find partner by business type
     */
    List<Partner> findByBusinessType(Partner.BusinessType businessType);
    
    /**
     * Find partners by status
     */
    List<Partner> findByStatus(Partner.PartnerStatus status);
    
    /**
     * Find partners by subscription tier
     */
    List<Partner> findBySubscriptionTier(Partner.SubscriptionTier subscriptionTier);
    
    /**
     * Find partners with webhooks enabled
     */
    @Query("SELECT p FROM Partner p WHERE p.webhookEnabled = true AND p.status = 'ACTIVE'")
    List<Partner> findPartnersWithWebhooks();
    
    /**
     * Find partners by location
     */
    @Query("SELECT p FROM Partner p WHERE p.city = :city OR p.district = :district")
    List<Partner> findByLocation(@Param("city") String city, @Param("district") String district);
    
    /**
     * Find partners created within date range
     */
    @Query("SELECT p FROM Partner p WHERE p.createdAt BETWEEN :startDate AND :endDate")
    List<Partner> findByCreatedAtBetween(@Param("startDate") LocalDateTime startDate, 
                                       @Param("endDate") LocalDateTime endDate);
    
    /**
     * Find partners with API usage today
     */
    @Query("SELECT p FROM Partner p WHERE p.lastApiCallDate >= :today AND p.apiCallsToday > 0")
    List<Partner> findPartnersWithApiUsageToday(@Param("today") LocalDateTime today);
    
    /**
     * Find partners that exceeded daily limit
     */
    @Query("SELECT p FROM Partner p WHERE p.apiCallsToday >= p.maxApiCallsPerDay AND p.status = 'ACTIVE'")
    List<Partner> findPartnersExceededDailyLimit();
    
    /**
     * Find partners by business type with pagination
     */
    Page<Partner> findByBusinessType(Partner.BusinessType businessType, Pageable pageable);
    
    /**
     * Find partners by status with pagination
     */
    Page<Partner> findByStatus(Partner.PartnerStatus status, Pageable pageable);
    
    /**
     * Search partners by business name or contact email
     */
    @Query("SELECT p FROM Partner p WHERE " +
           "LOWER(p.businessName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(p.contactEmail) LIKE LOWER(CONCAT('%', :searchTerm, '%'))")
    Page<Partner> searchPartners(@Param("searchTerm") String searchTerm, Pageable pageable);
    
    /**
     * Find partners with pending verification
     */
    @Query("SELECT p FROM Partner p WHERE p.status = 'PENDING_VERIFICATION'")
    List<Partner> findPartnersPendingVerification();
    
    /**
     * Find partners requiring manual review
     */
    @Query("SELECT p FROM Partner p WHERE p.status IN ('PENDING_VERIFICATION', 'SUSPENDED')")
    List<Partner> findPartnersRequiringReview();
    
    /**
     * Get partner statistics
     */
    @Query("SELECT " +
           "COUNT(p) as totalPartners, " +
           "COUNT(CASE WHEN p.status = 'ACTIVE' THEN 1 END) as activePartners, " +
           "COUNT(CASE WHEN p.status = 'PENDING_VERIFICATION' THEN 1 END) as pendingPartners, " +
           "SUM(p.apiCallsToday) as totalApiCallsToday " +
           "FROM Partner p")
    PartnerStatistics getPartnerStatistics();
    
    /**
     * Find partners by subscription tier and status
     */
    @Query("SELECT p FROM Partner p WHERE p.subscriptionTier = :tier AND p.status = :status")
    List<Partner> findBySubscriptionTierAndStatus(@Param("tier") Partner.SubscriptionTier tier, 
                                                 @Param("status") Partner.PartnerStatus status);
    
    /**
     * Find partners with expired API keys
     */
    @Query("SELECT DISTINCT p FROM Partner p " +
           "JOIN p.apiKeys ak " +
           "WHERE ak.expiresAt <= :currentTime AND ak.active = true")
    List<Partner> findPartnersWithExpiredApiKeys(@Param("currentTime") LocalDateTime currentTime);
    
    /**
     * Find partners by allowed IP range
     * Uses JSON string matching since allowedIPs is stored as JSON array
     */
    @Query("SELECT p FROM Partner p WHERE p.allowedIPs IS NOT NULL AND p.allowedIPs LIKE CONCAT('%\"', :ipAddress, '\"%')")
    List<Partner> findPartnersByAllowedIP(@Param("ipAddress") String ipAddress);
    
    /**
     * Check if business name exists
     */
    boolean existsByBusinessNameIgnoreCase(String businessName);
    
    /**
     * Check if contact email exists
     */
    boolean existsByContactEmail(String contactEmail);
    
    /**
     * Find partners by integration configuration
     * Note: This functionality should be handled in Java code since integrationConfig 
     * is stored as JSON and can't be directly queried in JPQL
     */
    // @Query("SELECT p FROM Partner p WHERE p.integrationConfig.autoApproveListings = true")
    // List<Partner> findPartnersWithAutoApproveListings();
    
    /**
     * Get top partners by API usage
     */
    @Query("SELECT p FROM Partner p WHERE p.status = 'ACTIVE' " +
           "ORDER BY p.apiCallsToday DESC")
    List<Partner> findTopPartnersByApiUsage(Pageable pageable);
    
    /**
     * Partner statistics data class
     */
    interface PartnerStatistics {
        Long getTotalPartners();
        Long getActivePartners();
        Long getPendingPartners();
        Long getTotalApiCallsToday();
    }
}