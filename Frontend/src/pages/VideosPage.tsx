/**
 * Videos Page - TikTok-style Video Feed
 * Full-screen vertical video feed with infinite scroll and interactive overlays
 */

import React, { useEffect, useRef, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  Music2, 
  Plus, 
  Volume2, 
  VolumeX,
  Play,
  Pause,
  ChevronUp,
  ChevronDown,
  Bookmark,
  MoreHorizontal,
  X
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/store';
import {
  fetchVideos,
  fetchMoreVideos,
  fetchComments,
  likeVideo,
  followAuthor,
  selectVideos,
  selectCurrentVideo,
  selectCurrentVideoIndex,
  selectIsPlaying,
  selectIsMuted,
  selectIsLoading,
  selectIsLoadingMore,
  selectCursor,
  selectComments,
  selectShowComments,
  selectIsLoadingComments,
  selectError,
  setCurrentVideoIndex,
  togglePlay,
  toggleMute,
  toggleComments,
  optimisticLike,
  optimisticFollow,
  nextVideo,
  previousVideo,
  Video,
} from '../store/slices/videoSlice';
import { useAuth } from '../contexts/AuthContext';

// Video Player Component
interface VideoPlayerProps {
  video: Video;
  isActive: boolean;
  isMuted: boolean;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onToggleMute: () => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  video,
  isActive,
  isMuted,
  isPlaying,
  onTogglePlay,
  onToggleMute,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    if (isActive && isPlaying) {
      videoElement.play().catch(() => {
        // Autoplay was prevented, user needs to interact
      });
    } else {
      videoElement.pause();
    }
  }, [isActive, isPlaying]);

  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    videoElement.muted = isMuted;
  }, [isMuted]);

  const handleTimeUpdate = () => {
    const videoElement = videoRef.current;
    if (videoElement) {
      setProgress((videoElement.currentTime / videoElement.duration) * 100);
    }
  };

  const handleLoadedData = () => {
    setIsLoaded(true);
  };

  return (
    <div className="relative w-full h-full bg-black" onClick={onTogglePlay}>
      {/* Video Element */}
      <video
        ref={videoRef}
        src={video.url}
        poster={video.thumbnailUrl}
        loop
        playsInline
        muted={isMuted}
        onTimeUpdate={handleTimeUpdate}
        onLoadedData={handleLoadedData}
        className="w-full h-full object-cover"
      />

      {/* Loading Overlay */}
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Play/Pause Indicator */}
      {!isPlaying && isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-20 h-20 bg-black/50 rounded-full flex items-center justify-center">
            <Play className="w-10 h-10 text-white ml-1" />
          </div>
        </div>
      )}

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/30">
        <div 
          className="h-full bg-white transition-all duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Mute Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleMute();
        }}
        className="absolute top-4 right-4 p-2 bg-black/50 rounded-full"
      >
        {isMuted ? (
          <VolumeX className="w-5 h-5 text-white" />
        ) : (
          <Volume2 className="w-5 h-5 text-white" />
        )}
      </button>
    </div>
  );
};

// Video Overlay Component
interface VideoOverlayProps {
  video: Video;
  onLike: () => void;
  onComment: () => void;
  onShare: () => void;
  onFollow: () => void;
  onSave: () => void;
}

const VideoOverlay: React.FC<VideoOverlayProps> = ({
  video,
  onLike,
  onComment,
  onShare,
  onFollow,
  onSave,
}) => {
  const formatCount = (count: number): string => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    }
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Right Side Actions */}
      <div className="absolute right-3 bottom-32 flex flex-col items-center space-y-5 pointer-events-auto">
        {/* Author Avatar */}
        <div className="relative">
          <img
            src={video.author.avatarUrl}
            alt={video.author.displayName}
            className="w-12 h-12 rounded-full border-2 border-white"
          />
          {!video.author.isFollowing && (
            <button
              onClick={onFollow}
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center"
            >
              <Plus className="w-4 h-4 text-white" />
            </button>
          )}
        </div>

        {/* Like Button */}
        <button onClick={onLike} className="flex flex-col items-center">
          <div className={`p-2 rounded-full ${video.isLiked ? 'bg-red-500' : 'bg-black/30'}`}>
            <Heart 
              className={`w-7 h-7 ${video.isLiked ? 'text-white fill-white' : 'text-white'}`} 
            />
          </div>
          <span className="text-white text-xs mt-1 font-semibold">
            {formatCount(video.stats.likes)}
          </span>
        </button>

        {/* Comment Button */}
        <button onClick={onComment} className="flex flex-col items-center">
          <div className="p-2 rounded-full bg-black/30">
            <MessageCircle className="w-7 h-7 text-white" />
          </div>
          <span className="text-white text-xs mt-1 font-semibold">
            {formatCount(video.stats.comments)}
          </span>
        </button>

        {/* Save Button */}
        <button onClick={onSave} className="flex flex-col items-center">
          <div className={`p-2 rounded-full ${video.isSaved ? 'bg-yellow-500' : 'bg-black/30'}`}>
            <Bookmark 
              className={`w-7 h-7 ${video.isSaved ? 'text-white fill-white' : 'text-white'}`} 
            />
          </div>
          <span className="text-white text-xs mt-1 font-semibold">Save</span>
        </button>

        {/* Share Button */}
        <button onClick={onShare} className="flex flex-col items-center">
          <div className="p-2 rounded-full bg-black/30">
            <Share2 className="w-7 h-7 text-white" />
          </div>
          <span className="text-white text-xs mt-1 font-semibold">
            {formatCount(video.stats.shares)}
          </span>
        </button>

        {/* More Options */}
        <button className="flex flex-col items-center">
          <div className="p-2 rounded-full bg-black/30">
            <MoreHorizontal className="w-7 h-7 text-white" />
          </div>
        </button>
      </div>

      {/* Bottom Info */}
      <div className="absolute left-3 right-20 bottom-20 pointer-events-auto">
        {/* Author Info */}
        <div className="flex items-center mb-2">
          <span className="text-white font-bold text-base">@{video.author.username}</span>
          {video.author.isFollowing && (
            <span className="ml-2 px-2 py-0.5 bg-white/20 rounded text-white text-xs">
              Following
            </span>
          )}
        </div>

        {/* Description */}
        <p className="text-white text-sm mb-2 line-clamp-2">
          {video.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-2">
          {video.tags.slice(0, 3).map((tag, index) => (
            <span key={index} className="text-white/80 text-xs">
              #{tag}
            </span>
          ))}
        </div>

        {/* Music/Sound */}
        <div className="flex items-center">
          <Music2 className="w-4 h-4 text-white mr-2" />
          <div className="overflow-hidden">
            <span className="text-white text-xs whitespace-nowrap animate-marquee">
              Original Sound - {video.author.displayName}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Comments Sheet Component
interface CommentsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  videoId: string;
}

const CommentsSheet: React.FC<CommentsSheetProps> = ({ isOpen, onClose, videoId }) => {
  const dispatch = useAppDispatch();
  const comments = useAppSelector(selectComments);
  const isLoading = useAppSelector(selectIsLoadingComments);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (isOpen && videoId) {
      dispatch(fetchComments(videoId));
    }
  }, [isOpen, videoId, dispatch]);

  const handleSubmitComment = () => {
    if (newComment.trim()) {
      // TODO: Implement comment submission
      setNewComment('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="relative w-full max-h-[70vh] bg-white rounded-t-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold">
            {comments.length} Comments
          </h3>
          <button onClick={onClose}>
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Comments List */}
        <div className="overflow-y-auto max-h-[50vh] p-4">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No comments yet. Be the first to comment!
            </div>
          ) : (
            <div className="space-y-4">
              {comments.map((comment) => (
                <div key={comment.id} className="flex space-x-3">
                  <img
                    src={comment.avatarUrl}
                    alt={comment.username}
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-sm">{comment.username}</span>
                      <span className="text-xs text-gray-400">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mt-1">{comment.content}</p>
                    <div className="flex items-center space-x-4 mt-2">
                      <button className="flex items-center space-x-1 text-gray-500 text-xs">
                        <Heart className={`w-4 h-4 ${comment.isLiked ? 'fill-red-500 text-red-500' : ''}`} />
                        <span>{comment.likes}</span>
                      </button>
                      <button className="text-gray-500 text-xs">Reply</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Comment Input */}
        <div className="p-4 border-t bg-white">
          <div className="flex items-center space-x-3">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 px-4 py-2 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleSubmitComment}
              disabled={!newComment.trim()}
              className="px-4 py-2 bg-blue-500 text-white rounded-full text-sm font-semibold disabled:opacity-50"
            >
              Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Videos Page Component
const VideosPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const videos = useAppSelector(selectVideos);
  const currentVideo = useAppSelector(selectCurrentVideo);
  const currentIndex = useAppSelector(selectCurrentVideoIndex);
  const isPlaying = useAppSelector(selectIsPlaying);
  const isMuted = useAppSelector(selectIsMuted);
  const isLoading = useAppSelector(selectIsLoading);
  const isLoadingMore = useAppSelector(selectIsLoadingMore);
  const cursor = useAppSelector(selectCursor);
  const showComments = useAppSelector(selectShowComments);
  const error = useAppSelector(selectError);

  const containerRef = useRef<HTMLDivElement>(null);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  // Fetch initial videos
  useEffect(() => {
    if (videos.length === 0) {
      dispatch(fetchVideos(null));
    }
  }, [dispatch, videos.length]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    if (!cursor.hasMore || isLoadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && cursor.nextCursor) {
          dispatch(fetchMoreVideos(cursor.nextCursor));
        }
      },
      { threshold: 0.5 }
    );

    // Observe the last video
    const lastVideo = containerRef.current?.lastElementChild;
    if (lastVideo) {
      observer.observe(lastVideo);
    }

    return () => observer.disconnect();
  }, [cursor, isLoadingMore, dispatch]);

  // Handle swipe navigation
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientY);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;

    const touchEnd = e.changedTouches[0].clientY;
    const diff = touchStart - touchEnd;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        // Swipe up - next video
        dispatch(nextVideo());
      } else {
        // Swipe down - previous video
        dispatch(previousVideo());
      }
    }

    setTouchStart(null);
  };

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          dispatch(previousVideo());
          break;
        case 'ArrowDown':
          dispatch(nextVideo());
          break;
        case ' ':
          e.preventDefault();
          dispatch(togglePlay());
          break;
        case 'm':
          dispatch(toggleMute());
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch]);

  // Handle like
  const handleLike = useCallback((videoId: string) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    dispatch(optimisticLike(videoId));
    dispatch(likeVideo(videoId));
  }, [dispatch, isAuthenticated, navigate]);

  // Handle follow
  const handleFollow = useCallback((authorId: string) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    dispatch(optimisticFollow(authorId));
    dispatch(followAuthor(authorId));
  }, [dispatch, isAuthenticated, navigate]);

  // Handle share
  const handleShare = useCallback(async (video: Video) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: video.title,
          text: video.description,
          url: window.location.href,
        });
      } catch (err) {
        // User cancelled or error
      }
    } else {
      // Fallback - copy to clipboard
      navigator.clipboard.writeText(window.location.href);
    }
  }, []);

  if (isLoading && videos.length === 0) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error && videos.length === 0) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center text-white">
        <p className="text-lg mb-4">Failed to load videos</p>
        <button
          onClick={() => dispatch(fetchVideos(null))}
          className="px-6 py-2 bg-blue-500 rounded-full"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 bg-black overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Video Feed */}
      <div 
        className="h-full transition-transform duration-300"
        style={{ transform: `translateY(-${currentIndex * 100}%)` }}
      >
        {videos.map((video, index) => (
          <div key={video.id} className="h-full w-full relative">
            <VideoPlayer
              video={video}
              isActive={index === currentIndex}
              isMuted={isMuted}
              isPlaying={isPlaying && index === currentIndex}
              onTogglePlay={() => dispatch(togglePlay())}
              onToggleMute={() => dispatch(toggleMute())}
            />
            
            {index === currentIndex && (
              <VideoOverlay
                video={video}
                onLike={() => handleLike(video.id)}
                onComment={() => dispatch(toggleComments())}
                onShare={() => handleShare(video)}
                onFollow={() => handleFollow(video.author.id)}
                onSave={() => {/* TODO: Implement save */}}
              />
            )}
          </div>
        ))}
      </div>

      {/* Navigation Hints */}
      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex flex-col items-center space-y-2 pointer-events-none">
        {currentIndex > 0 && (
          <ChevronUp className="w-6 h-6 text-white/50 animate-bounce" />
        )}
        {currentIndex < videos.length - 1 && (
          <ChevronDown className="w-6 h-6 text-white/50 animate-bounce" />
        )}
      </div>

      {/* Loading More Indicator */}
      {isLoadingMore && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2">
          <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Comments Sheet */}
      {currentVideo && (
        <CommentsSheet
          isOpen={showComments}
          onClose={() => dispatch(toggleComments())}
          videoId={currentVideo.id}
        />
      )}
    </div>
  );
};

export default VideosPage;
