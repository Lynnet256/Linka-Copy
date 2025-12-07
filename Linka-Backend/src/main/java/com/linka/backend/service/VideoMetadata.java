package com.linka.backend.service;

import java.util.Date;

/**
 * Video Metadata
 * Contains technical information about a video file
 */
public class VideoMetadata {
    private String videoId;
    private int duration; // Duration in seconds
    private int width; // Video width in pixels
    private int height; // Video height in pixels
    private long bitrate; // Bitrate in bits per second
    private double frameRate; // Frames per second
    private String codec; // Video codec (h264, h265, etc.)
    private String format; // Container format (mp4, avi, etc.)
    private long fileSize; // File size in bytes
    private String audioCodec; // Audio codec
    private int audioChannels; // Number of audio channels
    private int audioSampleRate; // Audio sample rate
    private String colorSpace; // Color space (RGB, YUV, etc.)
    private Date createdAt;
    private long processingStartTime; // When processing started

    // Constructors
    public VideoMetadata() {
        this.createdAt = new Date();
    }

    // Getters and Setters
    public String getVideoId() { return videoId; }
    public void setVideoId(String videoId) { this.videoId = videoId; }

    public int getDuration() { return duration; }
    public void setDuration(int duration) { this.duration = duration; }

    public int getWidth() { return width; }
    public void setWidth(int width) { this.width = width; }

    public int getHeight() { return height; }
    public void setHeight(int height) { this.height = height; }

    public long getBitrate() { return bitrate; }
    public void setBitrate(long bitrate) { this.bitrate = bitrate; }

    public double getFrameRate() { return frameRate; }
    public void setFrameRate(double frameRate) { this.frameRate = frameRate; }

    public String getCodec() { return codec; }
    public void setCodec(String codec) { this.codec = codec; }

    public String getFormat() { return format; }
    public void setFormat(String format) { this.format = format; }

    public long getFileSize() { return fileSize; }
    public void setFileSize(long fileSize) { this.fileSize = fileSize; }

    public String getAudioCodec() { return audioCodec; }
    public void setAudioCodec(String audioCodec) { this.audioCodec = audioCodec; }

    public int getAudioChannels() { return audioChannels; }
    public void setAudioChannels(int audioChannels) { this.audioChannels = audioChannels; }

    public int getAudioSampleRate() { return audioSampleRate; }
    public void setAudioSampleRate(int audioSampleRate) { this.audioSampleRate = audioSampleRate; }

    public String getColorSpace() { return colorSpace; }
    public void setColorSpace(String colorSpace) { this.colorSpace = colorSpace; }

    public Date getCreatedAt() { return createdAt; }
    public void setCreatedAt(Date createdAt) { this.createdAt = createdAt; }

    public long getProcessingStartTime() { return processingStartTime; }
    public void setProcessingStartTime(long processingStartTime) { this.processingStartTime = processingStartTime; }
}