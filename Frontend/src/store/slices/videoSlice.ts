/**
 * Video Slice for TikTok-style Video Feed
 * Handles video data, playback state, interactions, and infinite scroll pagination
 */

import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';

// Video data interface
export interface Video {
  id: string;
  url: string;
  thumbnailUrl: string;
  title: string;
  description: string;
  duration: number; // in seconds
  author: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
    isFollowing: boolean;
    followerCount: number;
  };
  stats: {
    views: number;
    likes: number;
    comments: number;
    shares: number;
  };
  isLiked: boolean;
  isSaved: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

// Comment interface
export interface VideoComment {
  id: string;
  videoId: string;
  userId: string;
  username: string;
  avatarUrl: string;
  content: string;
  likes: number;
  isLiked: boolean;
  replies: VideoComment[];
  createdAt: string;
}

// Pagination cursor
export interface VideoCursor {
  nextCursor: string | null;
  hasMore: boolean;
  totalCount: number;
}

// Video state interface
interface VideoState {
  // Feed data
  videos: Video[];
  currentVideoIndex: number;
  cursor: VideoCursor;
  
  // Loading states
  isLoading: boolean;
  isLoadingMore: boolean;
  isRefreshing: boolean;
  
  // Playback state
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  
  // Comments
  comments: VideoComment[];
  isLoadingComments: boolean;
  showComments: boolean;
  
  // Upload state
  uploadProgress: number;
  isUploading: boolean;
  uploadError: string | null;
  
  // Error handling
  error: string | null;
  retryCount: number;
  
  // Offline support
  isOffline: boolean;
  cachedVideos: Video[];
  
  // Performance
  prefetchedVideos: string[]; // Video IDs that are prefetched
  loadedVideoUrls: Set<string>;
}

const initialState: VideoState = {
  videos: [],
  currentVideoIndex: 0,
  cursor: {
    nextCursor: null,
    hasMore: true,
    totalCount: 0,
  },
  
  isLoading: false,
  isLoadingMore: false,
  isRefreshing: false,
  
  isPlaying: true,
  isMuted: true, // Start muted for autoplay
  volume: 1,
  
  comments: [],
  isLoadingComments: false,
  showComments: false,
  
  uploadProgress: 0,
  isUploading: false,
  uploadError: null,
  
  error: null,
  retryCount: 0,
  
  isOffline: false,
  cachedVideos: [],
  
  prefetchedVideos: [],
  loadedVideoUrls: new Set(),
};

// Mock video data for development
const MOCK_VIDEOS: Video[] = [
  {
    id: '1',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1611162616475-46b635cb6868?w=400&h=600&fit=crop',
    title: 'Amazing Product Demo',
    description: 'Check out this amazing product! #linka #marketplace #uganda',
    duration: 60,
    author: {
      id: 'user1',
      username: 'seller_john',
      displayName: 'John Seller',
      avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
      isFollowing: false,
      followerCount: 1250,
    },
    stats: {
      views: 15420,
      likes: 892,
      comments: 45,
      shares: 23,
    },
    isLiked: false,
    isSaved: false,
    tags: ['electronics', 'gadgets', 'tech'],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=600&fit=crop',
    title: 'Fashion Collection 2024',
    description: 'New arrivals in our fashion store! 🛍️ #fashion #style #uganda',
    duration: 45,
    author: {
      id: 'user2',
      username: 'fashion_jane',
      displayName: 'Jane Fashion',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
      isFollowing: true,
      followerCount: 5680,
    },
    stats: {
      views: 28900,
      likes: 2341,
      comments: 156,
      shares: 89,
    },
    isLiked: true,
    isSaved: false,
    tags: ['fashion', 'clothing', 'style'],
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '3',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=600&fit=crop',
    title: 'Home Decor Ideas',
    description: 'Transform your space with these amazing decor items! 🏠✨',
    duration: 30,
    author: {
      id: 'user3',
      username: 'home_decor_ug',
      displayName: 'Home Decor Uganda',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
      isFollowing: false,
      followerCount: 890,
    },
    stats: {
      views: 8750,
      likes: 567,
      comments: 34,
      shares: 12,
    },
    isLiked: false,
    isSaved: true,
    tags: ['home', 'decor', 'furniture'],
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// Async thunks
export const fetchVideos = createAsyncThunk(
  'video/fetchVideos',
  async (cursor: string | null, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Return mock data
      return {
        videos: MOCK_VIDEOS,
        cursor: {
          nextCursor: 'cursor_2',
          hasMore: true,
          totalCount: 100,
        },
      };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch videos');
    }
  }
);

export const fetchMoreVideos = createAsyncThunk(
  'video/fetchMoreVideos',
  async (cursor: string, { rejectWithValue }) => {
    try {
      // Simulate API call with delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Return more mock videos with modified IDs
      const moreVideos = MOCK_VIDEOS.map((video, index) => ({
        ...video,
        id: `${video.id}_${cursor}_${index}`,
        stats: {
          ...video.stats,
          views: video.stats.views + Math.floor(Math.random() * 1000),
        },
      }));
      
      return {
        videos: moreVideos,
        cursor: {
          nextCursor: cursor === 'cursor_5' ? null : `cursor_${parseInt(cursor.split('_')[1]) + 1}`,
          hasMore: cursor !== 'cursor_5',
          totalCount: 100,
        },
      };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to load more videos');
    }
  }
);

export const likeVideo = createAsyncThunk(
  'video/likeVideo',
  async (videoId: string, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 300));
      return videoId;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to like video');
    }
  }
);

export const followAuthor = createAsyncThunk(
  'video/followAuthor',
  async (authorId: string, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 300));
      return authorId;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to follow author');
    }
  }
);

export const fetchComments = createAsyncThunk(
  'video/fetchComments',
  async (videoId: string, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Return mock comments
      const mockComments: VideoComment[] = [
        {
          id: 'c1',
          videoId,
          userId: 'user4',
          username: 'buyer_mike',
          avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=50&h=50&fit=crop',
          content: 'This looks amazing! Where can I buy this?',
          likes: 12,
          isLiked: false,
          replies: [],
          createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        },
        {
          id: 'c2',
          videoId,
          userId: 'user5',
          username: 'shopper_sarah',
          avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&h=50&fit=crop',
          content: 'Great quality! I ordered one last week 👍',
          likes: 8,
          isLiked: true,
          replies: [],
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        },
      ];
      
      return mockComments;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch comments');
    }
  }
);

const videoSlice = createSlice({
  name: 'video',
  initialState,
  reducers: {
    // Playback controls
    setPlaying: (state, action: PayloadAction<boolean>) => {
      state.isPlaying = action.payload;
    },
    togglePlay: (state) => {
      state.isPlaying = !state.isPlaying;
    },
    setMuted: (state, action: PayloadAction<boolean>) => {
      state.isMuted = action.payload;
    },
    toggleMute: (state) => {
      state.isMuted = !state.isMuted;
    },
    setVolume: (state, action: PayloadAction<number>) => {
      state.volume = Math.max(0, Math.min(1, action.payload));
    },
    
    // Navigation
    setCurrentVideoIndex: (state, action: PayloadAction<number>) => {
      state.currentVideoIndex = action.payload;
      state.isPlaying = true; // Auto-play when navigating
    },
    nextVideo: (state) => {
      if (state.currentVideoIndex < state.videos.length - 1) {
        state.currentVideoIndex += 1;
        state.isPlaying = true;
      }
    },
    previousVideo: (state) => {
      if (state.currentVideoIndex > 0) {
        state.currentVideoIndex -= 1;
        state.isPlaying = true;
      }
    },
    
    // Comments
    toggleComments: (state) => {
      state.showComments = !state.showComments;
    },
    setShowComments: (state, action: PayloadAction<boolean>) => {
      state.showComments = action.payload;
    },
    
    // Optimistic updates
    optimisticLike: (state, action: PayloadAction<string>) => {
      const video = state.videos.find(v => v.id === action.payload);
      if (video) {
        video.isLiked = !video.isLiked;
        video.stats.likes += video.isLiked ? 1 : -1;
      }
    },
    optimisticFollow: (state, action: PayloadAction<string>) => {
      state.videos.forEach(video => {
        if (video.author.id === action.payload) {
          video.author.isFollowing = !video.author.isFollowing;
          video.author.followerCount += video.author.isFollowing ? 1 : -1;
        }
      });
    },
    
    // Upload
    setUploadProgress: (state, action: PayloadAction<number>) => {
      state.uploadProgress = action.payload;
    },
    setUploading: (state, action: PayloadAction<boolean>) => {
      state.isUploading = action.payload;
      if (!action.payload) {
        state.uploadProgress = 0;
      }
    },
    setUploadError: (state, action: PayloadAction<string | null>) => {
      state.uploadError = action.payload;
    },
    
    // Offline support
    setOffline: (state, action: PayloadAction<boolean>) => {
      state.isOffline = action.payload;
    },
    cacheVideo: (state, action: PayloadAction<Video>) => {
      const exists = state.cachedVideos.find(v => v.id === action.payload.id);
      if (!exists) {
        state.cachedVideos.push(action.payload);
      }
    },
    
    // Prefetching
    addPrefetchedVideo: (state, action: PayloadAction<string>) => {
      if (!state.prefetchedVideos.includes(action.payload)) {
        state.prefetchedVideos.push(action.payload);
      }
    },
    
    // Error handling
    clearError: (state) => {
      state.error = null;
      state.retryCount = 0;
    },
    incrementRetry: (state) => {
      state.retryCount += 1;
    },
    
    // Reset
    resetVideoState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // Fetch videos
      .addCase(fetchVideos.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchVideos.fulfilled, (state, action) => {
        state.isLoading = false;
        state.videos = action.payload.videos;
        state.cursor = action.payload.cursor;
        state.currentVideoIndex = 0;
        state.retryCount = 0;
      })
      .addCase(fetchVideos.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Fetch more videos
      .addCase(fetchMoreVideos.pending, (state) => {
        state.isLoadingMore = true;
      })
      .addCase(fetchMoreVideos.fulfilled, (state, action) => {
        state.isLoadingMore = false;
        state.videos = [...state.videos, ...action.payload.videos];
        state.cursor = action.payload.cursor;
      })
      .addCase(fetchMoreVideos.rejected, (state, action) => {
        state.isLoadingMore = false;
        state.error = action.payload as string;
      })
      
      // Like video
      .addCase(likeVideo.rejected, (state, action) => {
        // Revert optimistic update on failure
        const videoId = action.meta.arg;
        const video = state.videos.find(v => v.id === videoId);
        if (video) {
          video.isLiked = !video.isLiked;
          video.stats.likes += video.isLiked ? 1 : -1;
        }
      })
      
      // Follow author
      .addCase(followAuthor.rejected, (state, action) => {
        // Revert optimistic update on failure
        const authorId = action.meta.arg;
        state.videos.forEach(video => {
          if (video.author.id === authorId) {
            video.author.isFollowing = !video.author.isFollowing;
            video.author.followerCount += video.author.isFollowing ? 1 : -1;
          }
        });
      })
      
      // Fetch comments
      .addCase(fetchComments.pending, (state) => {
        state.isLoadingComments = true;
      })
      .addCase(fetchComments.fulfilled, (state, action) => {
        state.isLoadingComments = false;
        state.comments = action.payload;
      })
      .addCase(fetchComments.rejected, (state) => {
        state.isLoadingComments = false;
      });
  },
});

export const {
  setPlaying,
  togglePlay,
  setMuted,
  toggleMute,
  setVolume,
  setCurrentVideoIndex,
  nextVideo,
  previousVideo,
  toggleComments,
  setShowComments,
  optimisticLike,
  optimisticFollow,
  setUploadProgress,
  setUploading,
  setUploadError,
  setOffline,
  cacheVideo,
  addPrefetchedVideo,
  clearError,
  incrementRetry,
  resetVideoState,
} = videoSlice.actions;

export default videoSlice.reducer;

// Selectors
export const selectVideos = (state: { video: VideoState }) => state.video.videos;
export const selectCurrentVideo = (state: { video: VideoState }) => 
  state.video.videos[state.video.currentVideoIndex];
export const selectCurrentVideoIndex = (state: { video: VideoState }) => state.video.currentVideoIndex;
export const selectIsPlaying = (state: { video: VideoState }) => state.video.isPlaying;
export const selectIsMuted = (state: { video: VideoState }) => state.video.isMuted;
export const selectVolume = (state: { video: VideoState }) => state.video.volume;
export const selectIsLoading = (state: { video: VideoState }) => state.video.isLoading;
export const selectIsLoadingMore = (state: { video: VideoState }) => state.video.isLoadingMore;
export const selectCursor = (state: { video: VideoState }) => state.video.cursor;
export const selectComments = (state: { video: VideoState }) => state.video.comments;
export const selectShowComments = (state: { video: VideoState }) => state.video.showComments;
export const selectIsLoadingComments = (state: { video: VideoState }) => state.video.isLoadingComments;
export const selectUploadProgress = (state: { video: VideoState }) => state.video.uploadProgress;
export const selectIsUploading = (state: { video: VideoState }) => state.video.isUploading;
export const selectUploadError = (state: { video: VideoState }) => state.video.uploadError;
export const selectError = (state: { video: VideoState }) => state.video.error;
export const selectIsOffline = (state: { video: VideoState }) => state.video.isOffline;
