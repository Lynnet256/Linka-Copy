package com.linka.backend.service;

import com.linka.backend.config.InputValidationService;
import com.linka.backend.config.InputValidationService.FileValidationResult;
import com.linka.backend.entity.VideoEntity;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Video Processing Service
 * Handles video upload, validation, processing, and metadata management
 * Supports multiple video formats and generates thumbnails
 */
@Service
public class VideoProcessingService {

    private static final Logger logger = LoggerFactory.getLogger(VideoProcessingService.class);

    @Autowired
    private InputValidationService validationService;

    @Value("${linka.video.upload.directory:${user.home}/linka/uploads/videos}")
    private String videoUploadDirectory;

    @Value("${linka.video.thumbnail.directory:${user.home}/linka/uploads/thumbnails}")
    private String thumbnailDirectory;

    @Value("${linka.video.max.duration:300}") // 5 minutes in seconds
    private int maxDurationSeconds;

    private final ExecutorService executorService = Executors.newFixedThreadPool(4);

    /**
     * Process video upload with comprehensive validation and processing
     */
    public CompletableFuture<ResponseEntity<VideoProcessingResult>> processVideoUpload(
            MultipartFile videoFile,
            String title,
            String description,
            String tagsString,
            String visibility,
            String userId) {

        return CompletableFuture.supplyAsync(() -> {
            try {
                logger.info("Starting video processing for user: {}", userId);
                
                // Validate video file
                InputValidationService.ValidationResult<FileValidationResult> fileValidation = 
                    validationService.validateVideoFileUpload(
                        videoFile.getOriginalFilename(), 
                        videoFile.getSize()
                    );
                
                if (!fileValidation.isValid()) {
                    return ResponseEntity.badRequest().body(
                        VideoProcessingResult.error(fileValidation.getErrorMessage())
                    );
                }

                // Validate metadata
                InputValidationService.ValidationResult<String> titleValidation = 
                    validationService.validateVideoTitle(title);
                if (!titleValidation.isValid()) {
                    return ResponseEntity.badRequest().body(
                        VideoProcessingResult.error(titleValidation.getErrorMessage())
                    );
                }

                InputValidationService.ValidationResult<String> descriptionValidation = 
                    validationService.validateVideoDescription(description);
                if (!descriptionValidation.isValid()) {
                    return ResponseEntity.badRequest().body(
                        VideoProcessingResult.error(descriptionValidation.getErrorMessage())
                    );
                }

                InputValidationService.ValidationResult<Set<String>> tagsValidation = 
                    validationService.validateVideoTags(tagsString);
                if (!tagsValidation.isValid()) {
                    return ResponseEntity.badRequest().body(
                        VideoProcessingResult.error(tagsValidation.getErrorMessage())
                    );
                }

                InputValidationService.ValidationResult<String> visibilityValidation = 
                    validationService.validateVideoVisibility(visibility);
                if (!visibilityValidation.isValid()) {
                    return ResponseEntity.badRequest().body(
                        VideoProcessingResult.error(visibilityValidation.getErrorMessage())
                    );
                }

                // Create directories if they don't exist
                createDirectories();

                // Generate unique video ID
                String videoId = UUID.randomUUID().toString();
                String sanitizedFilename = fileValidation.getValue().getSanitizedFilename();
                String extension = fileValidation.getValue().getExtension();

                // Save original video file
                Path videoPath = saveVideoFile(videoFile, videoId, extension);
                if (videoPath == null) {
                    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                        VideoProcessingResult.error("Failed to save video file")
                    );
                }

                // Process video asynchronously
                return processVideoAsync(videoId, videoPath, titleValidation.getValue(), 
                    descriptionValidation.getValue(), tagsValidation.getValue(), 
                    visibilityValidation.getValue(), userId).join();

            } catch (Exception e) {
                logger.error("Error processing video upload for user {}: {}", userId, e.getMessage(), e);
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                    VideoProcessingResult.error("Video processing failed: " + e.getMessage())
                );
            }
        }, executorService);
    }

    /**
     * Process video asynchronously - extract metadata, generate thumbnails, etc.
     */
    private CompletableFuture<ResponseEntity<VideoProcessingResult>> processVideoAsync(
            String videoId,
            Path videoPath,
            String title,
            String description,
            Set<String> tags,
            String visibility,
            String userId) {

        return CompletableFuture.supplyAsync(() -> {
            try {
                logger.info("Starting async processing for video: {}", videoId);

                // Extract video metadata (duration, resolution, etc.)
                VideoMetadata metadata = extractVideoMetadata(videoPath);
                if (metadata == null) {
                    return ResponseEntity.badRequest().body(
                        VideoProcessingResult.error("Failed to extract video metadata")
                    );
                }

                // Validate duration
                InputValidationService.ValidationResult<Integer> durationValidation = 
                    validationService.validateVideoDuration(metadata.getDuration());
                if (!durationValidation.isValid()) {
                    return ResponseEntity.badRequest().body(
                        VideoProcessingResult.error(durationValidation.getErrorMessage())
                    );
                }

                // Generate thumbnail
                String thumbnailPath = generateThumbnail(videoId, videoPath);
                if (thumbnailPath == null) {
                    logger.warn("Failed to generate thumbnail for video: {}", videoId);
                }

                // Save metadata to database (implementation depends on your data layer)
                VideoEntity videoEntity = saveVideoMetadata(
                    videoId, title, description, tags, visibility, metadata, thumbnailPath, userId
                );

                // Create result object
                VideoProcessingResult result = new VideoProcessingResult();
                result.setVideoId(videoId);
                result.setTitle(title);
                result.setDescription(description);
                result.setTags(new ArrayList<>(tags));
                result.setVisibility(visibility);
                result.setMetadata(metadata);
                result.setThumbnailUrl(thumbnailPath);
                result.setVideoUrl("/api/v1/videos/" + videoId + "/stream");
                result.setStatus("PROCESSED");
                result.setProcessingTimeMs(System.currentTimeMillis() - metadata.getProcessingStartTime());

                logger.info("Video processing completed successfully for video: {}", videoId);
                return ResponseEntity.ok(result);

            } catch (Exception e) {
                logger.error("Error in async video processing for video {}: {}", videoId, e.getMessage(), e);
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                    VideoProcessingResult.error("Async processing failed: " + e.getMessage())
                );
            }
        }, executorService);
    }

    /**
     * Save video file to disk
     */
    private Path saveVideoFile(MultipartFile videoFile, String videoId, String extension) {
        try {
            String filename = videoId + "." + extension;
            Path destinationPath = Paths.get(videoUploadDirectory, filename);
            
            // Create parent directories if needed
            Path parentDir = destinationPath.getParent();
            if (parentDir != null && !Files.exists(parentDir)) {
                Files.createDirectories(parentDir);
            }
            
            // Copy file with proper error handling
            try (var inputStream = videoFile.getInputStream()) {
                Files.copy(inputStream, destinationPath, StandardCopyOption.REPLACE_EXISTING);
            }
            
            logger.info("Video file saved successfully: {}", destinationPath);
            return destinationPath;
            
        } catch (IOException e) {
            logger.error("Failed to save video file: {}", e.getMessage(), e);
            return null;
        } catch (Exception e) {
            logger.error("Unexpected error saving video file: {}", e.getMessage(), e);
            return null;
        }
    }

    /**
     * Extract video metadata using ffprobe (placeholder implementation)
     */
    private VideoMetadata extractVideoMetadata(Path videoPath) {
        try {
            VideoMetadata metadata = new VideoMetadata();
            metadata.setVideoId(videoPath.getFileName().toString());
            metadata.setProcessingStartTime(System.currentTimeMillis());
            
            // In a real implementation, you would use ffprobe or similar tool
            // to extract actual video metadata
            // For now, we'll simulate some metadata extraction
            metadata.setDuration(180); // 3 minutes (simulated)
            metadata.setWidth(1920);
            metadata.setHeight(1080);
            metadata.setBitrate(2000000); // 2 Mbps (simulated)
            metadata.setFrameRate(30.0);
            metadata.setCodec("h264");
            metadata.setFormat("mp4");
            
            return metadata;
            
        } catch (Exception e) {
            logger.error("Failed to extract video metadata: {}", e.getMessage(), e);
            return null;
        }
    }

    /**
     * Generate thumbnail for video (placeholder implementation)
     */
    private String generateThumbnail(String videoId, Path videoPath) {
        try {
            // Create thumbnail filename
            String thumbnailFilename = videoId + "_thumb.jpg";
            Path thumbnailPath = Paths.get(thumbnailDirectory, thumbnailFilename);
            
            // Create parent directories if needed
            Files.createDirectories(thumbnailPath.getParent());
            
            // In a real implementation, you would use ffmpeg to generate thumbnail
            // For now, we'll create a placeholder thumbnail
            createPlaceholderThumbnail(thumbnailPath);
            
            logger.info("Thumbnail generated successfully: {}", thumbnailPath);
            return "/api/v1/videos/" + videoId + "/thumbnail";
            
        } catch (Exception e) {
            logger.error("Failed to generate thumbnail for video {}: {}", videoId, e.getMessage(), e);
            return null;
        }
    }

    /**
     * Create placeholder thumbnail (for development)
     */
    private void createPlaceholderThumbnail(Path thumbnailPath) throws IOException {
        // In a real implementation, this would generate an actual video thumbnail
        // For now, create a simple text file as placeholder
        Files.writeString(thumbnailPath, "Placeholder thumbnail for " + thumbnailPath.getFileName());
    }

    /**
     * Save video metadata to database (placeholder implementation)
     */
    private VideoEntity saveVideoMetadata(String videoId, String title, String description, 
                                        Set<String> tags, String visibility, VideoMetadata metadata,
                                        String thumbnailPath, String userId) {
        // This is a placeholder implementation
        // In a real application, you would save this to your database
        VideoEntity entity = new VideoEntity();
        entity.setId(videoId);
        entity.setTitle(title);
        entity.setDescription(description);
        entity.setTags(tags);
        entity.setVisibility(visibility);
        entity.setMetadata(metadata);
        entity.setThumbnailUrl(thumbnailPath);
        entity.setUserId(userId);
        entity.setCreatedAt(LocalDateTime.now());
        entity.setStatus("PROCESSED");
        
        // Save to database here...
        
        return entity;
    }

    /**
     * Create necessary directories
     */
    private void createDirectories() {
        try {
            Files.createDirectories(Paths.get(videoUploadDirectory));
            Files.createDirectories(Paths.get(thumbnailDirectory));
        } catch (IOException e) {
            logger.error("Failed to create upload directories: {}", e.getMessage(), e);
        }
    }

    /**
     * Cleanup method to shut down executor service
     */
    public void shutdown() {
        executorService.shutdown();
    }
}