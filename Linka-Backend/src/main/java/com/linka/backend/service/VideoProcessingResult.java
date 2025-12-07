package com.linka.backend.service;

import java.util.List;

/**
 * Video Processing Result
 * Contains the results of video processing operations
 */
public class VideoProcessingResult {
    private String videoId;
    private String title;
    private String description;
    private List<String> tags;
    private String visibility;
    private VideoMetadata metadata;
    private String thumbnailUrl;
    private String videoUrl;
    private String status; // PROCESSING, PROCESSED, FAILED
    private String errorMessage;
    private long processingTimeMs;
    private String createdAt;

    // Constructors
    public VideoProcessingResult() {}

    public static VideoProcessingResult error(String errorMessage) {
        VideoProcessingResult result = new VideoProcessingResult();
        result.setStatus("FAILED");
        result.setErrorMessage(errorMessage);
        return result;
    }

    public static VideoProcessingResult success() {
        VideoProcessingResult result = new VideoProcessingResult();
        result.setStatus("PROCESSED");
        return result;
    }

    // Getters and Setters
    public String getVideoId() { return videoId; }
    public void setVideoId(String videoId) { this.videoId = videoId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public List<String> getTags() { return tags; }
    public void setTags(List<String> tags) { this.tags = tags; }

    public String getVisibility() { return visibility; }
    public void setVisibility(String visibility) { this.visibility = visibility; }

    public VideoMetadata getMetadata() { return metadata; }
    public void setMetadata(VideoMetadata metadata) { this.metadata = metadata; }

    public String getThumbnailUrl() { return thumbnailUrl; }
    public void setThumbnailUrl(String thumbnailUrl) { this.thumbnailUrl = thumbnailUrl; }

    public String getVideoUrl() { return videoUrl; }
    public void setVideoUrl(String videoUrl) { this.videoUrl = videoUrl; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }

    public long getProcessingTimeMs() { return processingTimeMs; }
    public void setProcessingTimeMs(long processingTimeMs) { this.processingTimeMs = processingTimeMs; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}