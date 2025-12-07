package com.linka.backend.repository;

import com.linka.backend.entity.VideoEntity;
import com.linka.backend.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Video Repository
 * JPA repository for video entity operations with optimized queries
 */
@Repository
public interface VideoRepository extends JpaRepository<VideoEntity, UUID> {

    // Basic finder methods
    List<VideoEntity> findByStatus(String status);
    
    List<VideoEntity> findByUser(User user);
    
    List<VideoEntity> findByUserAndStatus(User user, String status);
    
    List<VideoEntity> findByVisibilityAndStatus(String visibility, String status);
    
    // Optimized queries with JOIN FETCH to prevent N+1 problems
    @Query("SELECT v FROM VideoEntity v " +
           "JOIN FETCH v.user " +
           "WHERE v.status = :status ORDER BY v.createdAt DESC")
    Page<VideoEntity> findByStatusOrderByCreatedAt(@Param("status") String status, Pageable pageable);
    
    @Query("SELECT v FROM VideoEntity v " +
           "JOIN FETCH v.user " +
           "WHERE v.user.id = :userId AND v.status = :status ORDER BY v.createdAt DESC")
    Page<VideoEntity> findByUserAndStatusOrderByCreatedAt(@Param("userId") Long userId, 
                                                         @Param("status") String status, 
                                                         Pageable pageable);
    
    @Query("SELECT v FROM VideoEntity v " +
           "JOIN FETCH v.user " +
           "WHERE v.visibility = :visibility AND v.status = :status ORDER BY v.createdAt DESC")
    Page<VideoEntity> findByVisibilityAndStatusOrderByCreatedAt(@Param("visibility") String visibility,
                                                               @Param("status") String status, 
                                                               Pageable pageable);
    
    // Search functionality
    @Query("SELECT v FROM VideoEntity v " +
           "JOIN FETCH v.user " +
           "WHERE v.status = :status AND " +
           "(LOWER(v.title) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(v.description) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY v.createdAt DESC")
    Page<VideoEntity> searchVideos(@Param("search") String search, 
                                  @Param("status") String status, 
                                  Pageable pageable);
    
    // Tag-based search
    @Query("SELECT v FROM VideoEntity v " +
           "JOIN FETCH v.user " +
           "JOIN v.tags t " +
           "WHERE t IN :tags AND v.status = :status " +
           "ORDER BY v.createdAt DESC")
    Page<VideoEntity> findByTagsAndStatus(@Param("tags") List<String> tags,
                                        @Param("status") String status,
                                        Pageable pageable);
    
    // Recent videos
    @Query("SELECT v FROM VideoEntity v " +
           "JOIN FETCH v.user " +
           "WHERE v.status = :status ORDER BY v.createdAt DESC")
    List<VideoEntity> findRecentVideos(@Param("status") String status, Pageable pageable);
    
    // Trending videos (by creation date)
    @Query("SELECT v FROM VideoEntity v " +
           "JOIN FETCH v.user " +
           "WHERE v.createdAt >= :since AND v.status = :status " +
           "ORDER BY v.createdAt DESC")
    List<VideoEntity> findTrendingVideos(@Param("since") LocalDateTime since, 
                                       @Param("status") String status);
    
    // Statistics queries
    @Query("SELECT COUNT(v) FROM VideoEntity v WHERE v.user.id = :userId AND v.status = :status")
    Long countByUserAndStatus(@Param("userId") Long userId, @Param("status") String status);
    
    @Query("SELECT COUNT(v) FROM VideoEntity v WHERE v.status = :status")
    Long countByStatus(@Param("status") String status);
    
    // Delete operations
    void deleteByUserAndStatus(User user, String status);
    
    // Complex queries with metadata filtering
    @Query("SELECT v FROM VideoEntity v " +
           "JOIN FETCH v.user " +
           "WHERE v.metadataJson IS NOT NULL AND v.status = :status " +
           "ORDER BY v.createdAt DESC")
    List<VideoEntity> findVideosWithMetadata(@Param("status") String status);
    
    // Public videos only
    @Query("SELECT v FROM VideoEntity v " +
           "JOIN FETCH v.user " +
           "WHERE v.visibility = 'public' AND v.status = :status " +
           "ORDER BY v.createdAt DESC")
    List<VideoEntity> findPublicVideos(@Param("status") String status, Pageable pageable);
    
    // Video details with all information
    @Query("SELECT v FROM VideoEntity v " +
           "JOIN FETCH v.user " +
           "WHERE v.id = :videoId")
    Optional<VideoEntity> findByIdWithUser(@Param("videoId") UUID videoId);
    
    // Clean up old processing videos
    @Query("SELECT v FROM VideoEntity v WHERE v.status = 'PROCESSING' AND v.createdAt < :cutoffDate")
    List<VideoEntity> findStaleProcessingVideos(@Param("cutoffDate") LocalDateTime cutoffDate);
    
    // Batch operations for maintenance
    @Query("SELECT v FROM VideoEntity v WHERE v.status = 'FAILED' AND v.createdAt < :olderThan")
    List<VideoEntity> findFailedVideosOlderThan(@Param("olderThan") LocalDateTime olderThan);
}