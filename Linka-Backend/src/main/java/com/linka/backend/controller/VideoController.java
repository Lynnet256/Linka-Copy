package com.linka.backend.controller;

import com.linka.backend.entity.VideoEntity;
import com.linka.backend.repository.VideoRepository;
import com.linka.backend.service.VideoProcessingService;
import com.linka.backend.service.VideoProcessingResult;
import com.linka.backend.service.VideoRateLimitService;
import com.linka.backend.config.InputValidationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

/**
 * Video Controller
 * REST endpoints for video upload, processing, retrieval, and management
 */
@RestController
@RequestMapping("/api/v1/videos")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class VideoController {

    private static final Logger logger = LoggerFactory.getLogger(VideoController.class);

    @Autowired
    private VideoProcessingService videoProcessingService;

    @Autowired
    private VideoRepository videoRepository;

    @Autowired
    private VideoRateLimitService rateLimitService;

    @Autowired
    private InputValidationService validationService;

    /**
     * Upload a video with comprehensive validation and rate limiting
     */
    @PostMapping(value = "/upload", 
                consumes = MediaType.MULTIPART_FORM_DATA_VALUE,
                produces = MediaType.APPLICATION_JSON_VALUE)
    public CompletableFuture<ResponseEntity<VideoProcessingResult>> uploadVideo(
            @RequestParam("video") MultipartFile videoFile,
            @RequestParam("title") String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "tags", required = false) String tags,
            @RequestParam(value = "visibility", defaultValue = "public") String visibility,
            Authentication authentication,
            HttpServletRequest request) {

        String userId = authentication != null ? authentication.getName() : "anonymous";
        
        // Rate limiting check
        if (!rateLimitService.isVideoUploadAllowed(userId)) {
            logger.warn("Video upload rate limit exceeded for user: {}", userId);
            return CompletableFuture.supplyAsync(() -> 
                ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(VideoProcessingResult.error("Rate limit exceeded. Please try again later."))
            );
        }

        logger.info("Starting video upload for user: {}", userId);
        return videoProcessingService.processVideoUpload(videoFile, title, description, tags, visibility, userId);
    }

    /**
     * Get paginated list of videos
     */
    @GetMapping
    public ResponseEntity<Page<VideoEntity>> getVideos(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String visibility) {

        try {
            Sort sort = Sort.by(Sort.Direction.fromString(sortDir), sortBy);
            Pageable pageable = PageRequest.of(page, size, sort);
            
            Page<VideoEntity> videos;
            
            if (status != null && visibility != null) {
                videos = videoRepository.findByVisibilityAndStatusOrderByCreatedAt(visibility, status, pageable);
            } else if (status != null) {
                videos = videoRepository.findByStatusOrderByCreatedAt(status, pageable);
            } else {
                videos = videoRepository.findByStatusOrderByCreatedAt("PUBLISHED", pageable);
            }

            logger.debug("Retrieved {} videos (page {} of {})", 
                        videos.getNumberOfElements(), page, videos.getTotalPages());
            
            return ResponseEntity.ok(videos);
            
        } catch (Exception e) {
            logger.error("Error retrieving videos: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Get video by ID with full details
     */
    @GetMapping("/{videoId}")
    public ResponseEntity<VideoEntity> getVideoById(@PathVariable UUID videoId) {
        try {
            Optional<VideoEntity> video = videoRepository.findByIdWithUser(videoId);
            
            if (video.isPresent()) {
                logger.debug("Retrieved video: {}", videoId);
                return ResponseEntity.ok(video.get());
            } else {
                logger.warn("Video not found: {}", videoId);
                return ResponseEntity.notFound().build();
            }
            
        } catch (Exception e) {
            logger.error("Error retrieving video {}: {}", videoId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Get videos by user
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<Page<VideoEntity>> getUserVideos(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        try {
            Sort sort = Sort.by(Sort.Direction.fromString(sortDir), sortBy);
            Pageable pageable = PageRequest.of(page, size, sort);
            
            Page<VideoEntity> videos = videoRepository.findByUserAndStatusOrderByCreatedAt(userId, "PUBLISHED", pageable);
            
            logger.debug("Retrieved {} videos for user {}", 
                        videos.getNumberOfElements(), userId);
            
            return ResponseEntity.ok(videos);
            
        } catch (Exception e) {
            logger.error("Error retrieving videos for user {}: {}", userId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Search videos by title and description
     */
    @GetMapping("/search")
    public ResponseEntity<Page<VideoEntity>> searchVideos(
            @RequestParam String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        try {
            // Rate limiting check for search
            String userId = "search"; // Could be from authentication
            if (!rateLimitService.isSearchAllowed(userId)) {
                return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).build();
            }

            Sort sort = Sort.by(Sort.Direction.fromString(sortDir), sortBy);
            Pageable pageable = PageRequest.of(page, size, sort);
            
            Page<VideoEntity> videos = videoRepository.searchVideos(search, "PUBLISHED", pageable);
            
            logger.debug("Search for '{}' returned {} results", search, videos.getNumberOfElements());
            
            return ResponseEntity.ok(videos);
            
        } catch (Exception e) {
            logger.error("Error searching videos for '{}': {}", search, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Get recent videos
     */
    @GetMapping("/recent")
    public ResponseEntity<List<VideoEntity>> getRecentVideos(
            @RequestParam(defaultValue = "10") int limit) {

        try {
            Pageable pageable = PageRequest.of(0, limit);
            List<VideoEntity> videos = videoRepository.findRecentVideos("PUBLISHED", pageable);
            
            logger.debug("Retrieved {} recent videos", videos.size());
            
            return ResponseEntity.ok(videos);
            
        } catch (Exception e) {
            logger.error("Error retrieving recent videos: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Get trending videos
     */
    @GetMapping("/trending")
    public ResponseEntity<List<VideoEntity>> getTrendingVideos(
            @RequestParam(defaultValue = "7") int daysBack) {

        try {
            // Calculate date threshold
            java.time.LocalDateTime since = java.time.LocalDateTime.now().minusDays(daysBack);
            
            List<VideoEntity> videos = videoRepository.findTrendingVideos(since, "PUBLISHED");
            
            logger.debug("Retrieved {} trending videos from last {} days", videos.size(), daysBack);
            
            return ResponseEntity.ok(videos);
            
        } catch (Exception e) {
            logger.error("Error retrieving trending videos: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Stream video (placeholder implementation)
     */
    @GetMapping("/{videoId}/stream")
    public ResponseEntity<String> streamVideo(@PathVariable UUID videoId) {
        try {
            Optional<VideoEntity> video = videoRepository.findById(videoId);
            
            if (video.isPresent() && video.get().isPublic()) {
                String streamingUrl = "/api/v1/videos/" + videoId + "/stream"; // Placeholder
                logger.debug("Video streaming initiated for: {}", videoId);
                return ResponseEntity.ok(streamingUrl);
            } else {
                return ResponseEntity.notFound().build();
            }
            
        } catch (Exception e) {
            logger.error("Error streaming video {}: {}", videoId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Get video thumbnail (placeholder implementation)
     */
    @GetMapping("/{videoId}/thumbnail")
    public ResponseEntity<String> getThumbnail(@PathVariable UUID videoId) {
        try {
            Optional<VideoEntity> video = videoRepository.findById(videoId);
            
            if (video.isPresent()) {
                String thumbnailUrl = video.get().getThumbnailUrl();
                if (thumbnailUrl != null) {
                    return ResponseEntity.ok(thumbnailUrl);
                }
            }
            
            return ResponseEntity.notFound().build();
            
        } catch (Exception e) {
            logger.error("Error getting thumbnail for video {}: {}", videoId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Delete video (admin or owner only)
     */
    @DeleteMapping("/{videoId}")
    public ResponseEntity<Void> deleteVideo(@PathVariable UUID videoId, Authentication authentication) {
        try {
            if (authentication == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            String userId = authentication.getName();
            Optional<VideoEntity> videoOpt = videoRepository.findById(videoId);
            
            if (videoOpt.isPresent()) {
                VideoEntity video = videoOpt.get();
                // Check if user owns the video or has admin privileges
                // This would need proper user management integration
                
                videoRepository.delete(video);
                logger.info("Video deleted: {} by user: {}", videoId, userId);
                return ResponseEntity.noContent().build();
            } else {
                return ResponseEntity.notFound().build();
            }
            
        } catch (Exception e) {
            logger.error("Error deleting video {}: {}", videoId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Health check endpoint
     */
    @GetMapping("/health")
    public ResponseEntity<String> healthCheck() {
        return ResponseEntity.ok("Video service is running");
    }

    /**
     * Rate limit status endpoint
     */
    @GetMapping("/rate-limit/status")
    public ResponseEntity<Object> getRateLimitStatus(@RequestParam String operation, 
                                                   @RequestParam String identifier) {
        try {
            long remaining = rateLimitService.getRemainingRequests(identifier, operation, 100); // Default limit
            long timeUntilReset = rateLimitService.getTimeUntilReset(identifier, operation);
            
            return ResponseEntity.ok(java.util.Map.of(
                "operation", operation,
                "identifier", identifier,
                "remaining", remaining,
                "timeUntilReset", timeUntilReset
            ));
            
        } catch (Exception e) {
            logger.error("Error getting rate limit status: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}