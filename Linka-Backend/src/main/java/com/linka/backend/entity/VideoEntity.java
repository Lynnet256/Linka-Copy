package com.linka.backend.entity;

import com.linka.backend.service.VideoMetadata;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.Date;
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;

/**
 * Video Entity
 * JPA entity for storing video metadata and information
 */
@Entity
@Table(name = "videos")
public class VideoEntity {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 2000)
    private String description;

    @ElementCollection
    @CollectionTable(name = "video_tags", joinColumns = @JoinColumn(name = "video_id"))
    @Column(name = "tag", length = 50)
    private Set<String> tags = new HashSet<>();

    @Column(nullable = false, length = 20)
    private String visibility = "public"; // public, private, unlisted

    @Column(length = 500)
    private String thumbnailUrl;

    @Column(length = 500)
    private String videoUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false, length = 20)
    private String status = "PROCESSING"; // PROCESSING, PROCESSED, FAILED, PUBLISHED

    @Lob
    @Column(name = "metadata")
    private String metadataJson;

    @Transient
    private VideoMetadata metadata;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (status == null) {
            status = "PROCESSING";
        }
        if (visibility == null) {
            visibility = "public";
        }
    }

    @PreUpdate
    protected void onUpdate() {
        // Update timestamp on modification
    }

    // Constructors
    public VideoEntity() {
        this.tags = new HashSet<>();
    }

    public VideoEntity(String title, String description, User user) {
        this();
        this.title = title;
        this.description = description;
        this.user = user;
    }

    // Helper methods
    public void addTag(String tag) {
        if (tag != null && !tag.trim().isEmpty()) {
            this.tags.add(tag.trim().toLowerCase());
        }
    }

    public void removeTag(String tag) {
        if (tag != null) {
            this.tags.remove(tag.trim().toLowerCase());
        }
    }

    public boolean isPublic() {
        return "public".equals(this.visibility);
    }

    public boolean isPrivate() {
        return "private".equals(this.visibility);
    }

    public boolean isUnlisted() {
        return "unlisted".equals(this.visibility);
    }

    public boolean isProcessed() {
        return "PROCESSED".equals(this.status) || "PUBLISHED".equals(this.status);
    }

    public boolean isFailed() {
        return "FAILED".equals(this.status);
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Set<String> getTags() {
        return tags;
    }

    public void setTags(Set<String> tags) {
        this.tags = tags != null ? tags : new HashSet<>();
    }

    public String getVisibility() {
        return visibility;
    }

    public void setVisibility(String visibility) {
        this.visibility = visibility;
    }

    public String getThumbnailUrl() {
        return thumbnailUrl;
    }

    public void setThumbnailUrl(String thumbnailUrl) {
        this.thumbnailUrl = thumbnailUrl;
    }

    public String getVideoUrl() {
        return videoUrl;
    }

    public void setVideoUrl(String videoUrl) {
        this.videoUrl = videoUrl;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getMetadataJson() {
        return metadataJson;
    }

    public void setMetadataJson(String metadataJson) {
        this.metadataJson = metadataJson;
    }

    public VideoMetadata getMetadata() {
        return metadata;
    }

    public void setMetadata(VideoMetadata metadata) {
        this.metadata = metadata;
        // Also set JSON representation for database storage
        if (metadata != null) {
            this.metadataJson = convertMetadataToJson(metadata);
        }
    }

    // For backward compatibility with VideoProcessingService
    public void setId(String id) {
        this.id = UUID.fromString(id);
    }

    public void setUserId(String userId) {
        // This method is for backward compatibility
        // In a real implementation, you would set the User entity properly
        // For now, we'll create a placeholder User or handle differently
        if (this.user == null) {
            this.user = new User();
        }
        try {
            // Try to parse as Long first (for existing users)
            this.user.setId(Long.parseLong(userId));
        } catch (NumberFormatException e) {
            // If it fails, create a dummy ID (this is just for compatibility)
            this.user.setId(1L);
        }
    }

    private String convertMetadataToJson(VideoMetadata metadata) {
        // Simple JSON conversion - in a real app, use Jackson ObjectMapper
        return String.format(
            "{\"duration\":%d,\"width\":%d,\"height\":%d,\"bitrate\":%d,\"frameRate\":%.1f,\"codec\":\"%s\",\"format\":\"%s\"}",
            metadata.getDuration(),
            metadata.getWidth(),
            metadata.getHeight(),
            metadata.getBitrate(),
            metadata.getFrameRate(),
            metadata.getCodec(),
            metadata.getFormat()
        );
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        VideoEntity that = (VideoEntity) o;
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        return "VideoEntity{" +
                "id=" + id +
                ", title='" + title + '\'' +
                ", visibility='" + visibility + '\'' +
                ", status='" + status + '\'' +
                ", createdAt=" + createdAt +
                '}';
    }
}