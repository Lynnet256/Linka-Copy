import apiClient from './api';

export interface VideoUploadRequest {
  title: string;
  description: string;
  tags: string[];
  category: 'ENTERTAINMENT' | 'EDUCATION' | 'BUSINESS' | 'LIFESTYLE' | 'SPORTS' | 'MUSIC' | 'NEWS' | 'OTHER';
  visibility: 'PUBLIC' | 'PRIVATE' | 'FOLLOWERS';
  allowComments: boolean;
  allowDuet: boolean;
  allowStitch: boolean;
  thumbnail?: File;
}

export interface LiveStreamRequest {
  title: string;
  description: string;
  category: string;
  isPublic: boolean;
  enableChat: boolean;
  enableRecording: boolean;
  scheduledStart?: Date;
}

export interface VideoResponse {
  id: string;
  title: string;
  description: string;
  url: string;
  thumbnailUrl: string;
  duration: number;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  tags: string[];
  category: string;
  visibility: string;
  allowComments: boolean;
  allowDuet: boolean;
  allowStitch: boolean;
  createdAt: string;
  author: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
  };
}

export interface LiveStreamResponse {
  id: string;
  title: string;
  description: string;
  streamKey: string;
  streamUrl: string;
  playbackUrl: string;
  status: 'SCHEDULED' | 'LIVE' | 'ENDED' | 'CANCELLED';
  viewerCount: number;
  category: string;
  isPublic: boolean;
  enableChat: boolean;
  enableRecording: boolean;
  scheduledStart?: string;
  startedAt?: string;
  endedAt?: string;
  author: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
  };
}

class VideoService {
  // Upload short-form video
  async uploadVideo(videoFile: File, metadata: VideoUploadRequest): Promise<VideoResponse> {
    const formData = new FormData();
    formData.append('video', videoFile);
    
    if (metadata.thumbnail) {
      formData.append('thumbnail', metadata.thumbnail);
    }
    
    formData.append('title', metadata.title);
    formData.append('description', metadata.description);
    formData.append('tags', JSON.stringify(metadata.tags));
    formData.append('category', metadata.category);
    formData.append('visibility', metadata.visibility);
    formData.append('allowComments', metadata.allowComments.toString());
    formData.append('allowDuet', metadata.allowDuet.toString());
    formData.append('allowStitch', metadata.allowStitch.toString());

    const response = await apiClient.post('/videos/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  }

  // Get user's videos
  async getUserVideos(userId: string, page = 0, size = 20): Promise<VideoResponse[]> {
    const response = await apiClient.get(`/videos/user/${userId}`, {
      params: { page, size }
    });
    return response.data.content || response.data;
  }

  // Get video by ID
  async getVideo(videoId: string): Promise<VideoResponse> {
    const response = await apiClient.get(`/videos/${videoId}`);
    return response.data;
  }

  // Update video
  async updateVideo(videoId: string, metadata: Partial<VideoUploadRequest>): Promise<VideoResponse> {
    const response = await apiClient.put(`/videos/${videoId}`, metadata);
    return response.data;
  }

  // Delete video
  async deleteVideo(videoId: string): Promise<void> {
    await apiClient.delete(`/videos/${videoId}`);
  }

  // Like/unlike video
  async toggleLike(videoId: string): Promise<void> {
    await apiClient.post(`/videos/${videoId}/like`);
  }

  // Add comment to video
  async addComment(videoId: string, content: string): Promise<any> {
    const response = await apiClient.post(`/videos/${videoId}/comments`, {
      content
    });
    return response.data;
  }

  // Live Streaming Methods
  async createLiveStream(request: LiveStreamRequest): Promise<LiveStreamResponse> {
    const response = await apiClient.post('/live-streams', {
      ...request,
      scheduledStart: request.scheduledStart?.toISOString()
    });
    return response.data;
  }

  async startLiveStream(streamId: string): Promise<LiveStreamResponse> {
    const response = await apiClient.post(`/live-streams/${streamId}/start`);
    return response.data;
  }

  async endLiveStream(streamId: string): Promise<LiveStreamResponse> {
    const response = await apiClient.post(`/live-streams/${streamId}/end`);
    return response.data;
  }

  async getLiveStream(streamId: string): Promise<LiveStreamResponse> {
    const response = await apiClient.get(`/live-streams/${streamId}`);
    return response.data;
  }

  async getUserLiveStreams(userId: string): Promise<LiveStreamResponse[]> {
    const response = await apiClient.get(`/live-streams/user/${userId}`);
    return response.data;
  }

  async getActiveLiveStreams(page = 0, size = 20): Promise<LiveStreamResponse[]> {
    const response = await apiClient.get('/live-streams/active', {
      params: { page, size }
    });
    return response.data.content || response.data;
  }

  // Upload progress tracking
  async getUploadProgress(uploadId: string): Promise<{ progress: number; status: string }> {
    const response = await apiClient.get(`/uploads/${uploadId}/progress`);
    return response.data;
  }

  // Background processing for large files
  async startBackgroundUpload(videoFile: File, metadata: VideoUploadRequest): Promise<{ uploadId: string; estimatedTime: number }> {
    const formData = new FormData();
    formData.append('video', videoFile);
    formData.append('metadata', JSON.stringify(metadata));
    
    const response = await apiClient.post('/videos/upload/background', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  }

  // Check background upload status
  async getBackgroundUploadStatus(uploadId: string): Promise<{ status: 'processing' | 'completed' | 'failed'; progress: number; videoId?: string; error?: string }> {
    const response = await apiClient.get(`/uploads/background/${uploadId}/status`);
    return response.data;
  }

  // Enterprise-grade analytics
  async getVideoAnalytics(videoId: string): Promise<{
    views: number;
    engagement: number;
    demographics: any;
    performance: any;
    retention: number[];
  }> {
    const response = await apiClient.get(`/analytics/video/${videoId}`);
    return response.data;
  }

  // Bulk upload for enterprise users
  async bulkUploadVideos(videos: Array<{ file: File; metadata: VideoUploadRequest }>): Promise<{ uploadIds: string[]; estimatedCompletionTime: number }> {
    const requests = videos.map(({ file, metadata }) => this.startBackgroundUpload(file, metadata));
    const uploadIds = await Promise.all(requests);
    const maxEstimatedTime = Math.max(...uploadIds.map(upload => upload.estimatedTime));
    
    return {
      uploadIds: uploadIds.map(upload => upload.uploadId),
      estimatedCompletionTime: maxEstimatedTime
    };
  }

  // Content Delivery Network integration
  async optimizeForCDN(videoId: string, regions: string[]): Promise<{ optimized: boolean; cdnUrls: Record<string, string> }> {
    const response = await apiClient.post(`/videos/${videoId}/cdn-optimize`, { regions });
    return response.data;
  }

  // Advanced privacy controls
  async updatePrivacySettings(videoId: string, settings: {
    visibility: 'PUBLIC' | 'PRIVATE' | 'FOLLOWERS' | 'CUSTOM';
    allowedUsers?: string[];
    blockedUsers?: string[];
    geographicRestrictions?: string[];
    deviceRestrictions?: string[];
  }): Promise<void> {
    await apiClient.put(`/videos/${videoId}/privacy`, settings);
  }

  // Enterprise content management
  async getContentManagementDashboard(): Promise<{
    totalVideos: number;
    totalViews: number;
    engagementRate: number;
    recentUploads: VideoResponse[];
    performance: any;
  }> {
    const response = await apiClient.get('/analytics/dashboard');
    return response.data;
  }

  // Auto-transcription and subtitles
  async generateSubtitles(videoId: string, language: string = 'en'): Promise<{ subtitlesId: string; status: 'processing' | 'completed' }> {
    const response = await apiClient.post(`/videos/${videoId}/subtitles`, { language });
    return response.data;
  }

  // AI-powered content optimization
  async optimizeContent(videoId: string): Promise<{
    suggestedTitle: string;
    suggestedTags: string[];
    optimalPostingTime: string;
    contentScore: number;
  }> {
    const response = await apiClient.post(`/videos/${videoId}/optimize`);
    return response.data;
  }

  // Validate video file
  validateVideoFile(file: File): { valid: boolean; error?: string } {
    const allowedTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/webm'];
    const maxSize = 100 * 1024 * 1024; // 100MB
    
    if (!allowedTypes.includes(file.type)) {
      return { valid: false, error: 'Invalid file type. Please upload MP4, AVI, MOV, WMV, or WebM files.' };
    }
    
    if (file.size > maxSize) {
      return { valid: false, error: 'File size too large. Maximum size is 100MB.' };
    }
    
    return { valid: true };
  }

  // Generate video thumbnail
  async generateThumbnail(videoFile: File, timeInSeconds = 1): Promise<File> {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      video.addEventListener('loadedmetadata', () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        video.currentTime = timeInSeconds;
      });
      
      video.addEventListener('seeked', () => {
        if (ctx) {
          ctx.drawImage(video, 0, 0);
          canvas.toBlob((blob) => {
            if (blob) {
              const thumbnailFile = new File([blob], 'thumbnail.jpg', { type: 'image/jpeg' });
              resolve(thumbnailFile);
            } else {
              reject(new Error('Failed to generate thumbnail'));
            }
          }, 'image/jpeg', 0.8);
        }
      });
      
      video.addEventListener('error', () => {
        reject(new Error('Failed to load video'));
      });
      
      video.src = URL.createObjectURL(videoFile);
    });
  }
}

export const videoService = new VideoService();