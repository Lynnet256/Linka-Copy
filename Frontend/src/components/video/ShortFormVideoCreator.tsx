import React, { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { videoService, VideoUploadRequest } from '../../services/videoService';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { 
  Upload, 
  Play, 
  Pause, 
  Camera, 
  X, 
  Image as ImageIcon,
  Hash,
  Globe,
  Lock,
  Users,
  MessageCircle,
  Copy,
  Scissors,
  Volume2,
  VolumeX,
  RotateCcw,
  Loader2
} from 'lucide-react';

interface ShortFormVideoCreatorProps {
  onClose: () => void;
  onSuccess: (videoId: string) => void;
}

const VIDEO_CATEGORIES = [
  { value: 'ENTERTAINMENT', label: 'Entertainment', emoji: '🎭' },
  { value: 'EDUCATION', label: 'Education', emoji: '📚' },
  { value: 'BUSINESS', label: 'Business', emoji: '💼' },
  { value: 'LIFESTYLE', label: 'Lifestyle', emoji: '✨' },
  { value: 'SPORTS', label: 'Sports', emoji: '⚽' },
  { value: 'MUSIC', label: 'Music', emoji: '🎵' },
  { value: 'NEWS', label: 'News', emoji: '📰' },
  { value: 'OTHER', label: 'Other', emoji: '🔖' }
];

const VISIBILITY_OPTIONS = [
  { value: 'PUBLIC', label: 'Public', icon: Globe, description: 'Anyone can view' },
  { value: 'FOLLOWERS', label: 'Followers only', icon: Users, description: 'Only your followers' },
  { value: 'PRIVATE', label: 'Private', icon: Lock, description: 'Only you can view' }
];

const ShortFormVideoCreator: React.FC<ShortFormVideoCreatorProps> = ({ onClose, onSuccess }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [step, setStep] = useState<'upload' | 'edit' | 'details' | 'upload-progress'>('upload');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string>('');

  // Form data
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [category, setCategory] = useState('ENTERTAINMENT');
  const [visibility, setVisibility] = useState('PUBLIC');
  const [allowComments, setAllowComments] = useState(true);
  const [allowDuet, setAllowDuet] = useState(true);
  const [allowStitch, setAllowStitch] = useState(true);

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Handle file upload
  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file
    const validation = videoService.validateVideoFile(file);
    if (!validation.valid) {
      setError(validation.error || 'Invalid video file');
      return;
    }

    setVideoFile(file);
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setStep('edit');
    setError(null);
  }, []);

  // Video playback controls
  const togglePlay = useCallback(() => {
    if (!videoRef.current) return;

    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  const handleTimeUpdate = useCallback(() => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
  }, []);

  const handleLoadedMetadata = useCallback(() => {
    if (!videoRef.current) return;
    setDuration(videoRef.current.duration);
    setTrimEnd(videoRef.current.duration);
  }, []);

  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
    }
    setIsMuted(newVolume === 0);
  }, []);

  const toggleMute = useCallback(() => {
    if (!videoRef.current) return;

    if (isMuted) {
      videoRef.current.volume = volume;
      setIsMuted(false);
    } else {
      videoRef.current.volume = 0;
      setIsMuted(true);
    }
  }, [isMuted, volume]);

  // Trim controls
  const setTrimStartTime = useCallback((time: number) => {
    setTrimStart(Math.max(0, Math.min(time, trimEnd - 1)));
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(0, Math.min(time, trimEnd - 1));
    }
  }, [trimEnd]);

  const setTrimEndTime = useCallback((time: number) => {
    setTrimEnd(Math.min(duration, Math.max(time, trimStart + 1)));
    if (videoRef.current) {
      videoRef.current.currentTime = Math.min(duration, Math.max(time, trimStart + 1));
    }
  }, [duration, trimStart]);

  const resetTrim = useCallback(() => {
    setTrimStart(0);
    setTrimEnd(duration);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
    }
  }, [duration]);

  // Generate thumbnail
  const generateThumbnail = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    video.currentTime = Math.min(duration * 0.1, 5); // 10% into video or 5 seconds
    video.pause();

    video.addEventListener('seeked', () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);

      canvas.toBlob((blob) => {
        if (blob) {
          const thumbnailFile = new File([blob], 'thumbnail.jpg', { type: 'image/jpeg' });
          setThumbnail(thumbnailFile);
          setThumbnailPreview(URL.createObjectURL(thumbnailFile));
        }
      }, 'image/jpeg', 0.8);
    }, { once: true });
  }, [duration]);

  // Tag management
  const addTag = useCallback(() => {
    if (tagInput.trim() && !tags.includes(tagInput.trim()) && tags.length < 10) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  }, [tagInput, tags]);

  const removeTag = useCallback((tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  }, [tags]);

  const handleTagKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  }, [addTag]);

  // Upload video
  const handleUpload = useCallback(async () => {
    if (!videoFile || !user) return;

    setUploading(true);
    setStep('upload-progress');
    setError(null);

    try {
      const metadata: VideoUploadRequest = {
        title: title.trim(),
        description: description.trim(),
        tags,
        category: category as any,
        visibility: visibility as any,
        allowComments,
        allowDuet,
        allowStitch,
        thumbnail: thumbnail || undefined
      };

      // In a real implementation, you would track upload progress
      const uploadedVideo = await videoService.uploadVideo(videoFile, metadata);
      
      setUploadProgress(100);
      onSuccess(uploadedVideo.id);
    } catch (error: any) {
      setError(error.message || 'Failed to upload video');
      setStep('details');
    } finally {
      setUploading(false);
    }
  }, [videoFile, user, title, description, tags, category, visibility, allowComments, allowDuet, allowStitch, thumbnail, onSuccess]);

  // Format time display
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!user) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <h3 className="text-lg font-semibold mb-2">Login Required</h3>
            <p className="text-gray-600 mb-4">You need to be logged in to upload videos.</p>
            <Button onClick={() => navigate('/login')}>Login</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
              <Camera className="w-5 h-5 mr-2" />
              Create Short Video
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex space-x-2 mt-2">
            {['upload', 'edit', 'details'].map((stepName) => (
              <div
                key={stepName}
                className={`flex-1 h-1 rounded ${
                  step === stepName ? 'bg-blue-500' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* Upload Step */}
          {step === 'upload' && (
            <div className="text-center py-12">
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Upload your video</h3>
              <p className="text-gray-600 mb-6">
                Select a video file to get started. Max size: 100MB
              </p>
              <Button onClick={() => fileInputRef.current?.click()}>
                Choose Video
              </Button>
              <p className="text-xs text-gray-500 mt-2">
                Supported formats: MP4, AVI, MOV, WMV, WebM
              </p>
            </div>
          )}

          {/* Edit Step */}
          {step === 'edit' && videoUrl && (
            <div className="space-y-6">
              <div className="relative bg-black rounded-lg overflow-hidden">
                <video
                  ref={videoRef}
                  src={videoUrl}
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  className="w-full max-h-96"
                />
                
                {/* Play overlay */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  {!isPlaying && (
                    <Button
                      size="lg"
                      variant="ghost"
                      onClick={togglePlay}
                      className="bg-black bg-opacity-50 text-white hover:bg-opacity-70"
                    >
                      <Play className="w-8 h-8 ml-1" />
                    </Button>
                  )}
                </div>

                {/* Controls overlay */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
                  <div className="flex items-center space-x-4">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={togglePlay}
                      className="text-white hover:bg-white hover:bg-opacity-20"
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </Button>
                    
                    <div className="flex items-center space-x-2 text-white text-sm">
                      <span>{formatTime(currentTime)}</span>
                      <span>/</span>
                      <span>{formatTime(duration)}</span>
                    </div>

                    <div className="flex items-center space-x-2 ml-auto">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={toggleMute}
                        className="text-white hover:bg-white hover:bg-opacity-20"
                      >
                        {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </Button>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={isMuted ? 0 : volume}
                        onChange={handleVolumeChange}
                        className="w-20"
                      />
                    </div>
                  </div>

                  {/* Trim controls */}
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center space-x-4">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={resetTrim}
                        className="text-white hover:bg-white hover:bg-opacity-20"
                      >
                        <RotateCcw className="w-4 h-4 mr-1" />
                        Reset
                      </Button>
                      <span className="text-white text-sm">
                        {formatTime(trimStart)} - {formatTime(trimEnd)}
                      </span>
                    </div>
                    
                    <div className="relative">
                      <input
                        type="range"
                        min="0"
                        max={duration}
                        value={trimStart}
                        onChange={(e) => setTrimStartTime(parseFloat(e.target.value))}
                        className="absolute w-full h-1 bg-gray-600 rounded appearance-none cursor-pointer"
                        style={{ zIndex: 2 }}
                      />
                      <input
                        type="range"
                        min="0"
                        max={duration}
                        value={trimEnd}
                        onChange={(e) => setTrimEndTime(parseFloat(e.target.value))}
                        className="absolute w-full h-1 bg-gray-600 rounded appearance-none cursor-pointer"
                        style={{ zIndex: 1 }}
                      />
                      <div className="h-1 bg-blue-500 rounded mt-1"
                           style={{ marginLeft: `${(trimStart / duration) * 100}%`, marginRight: `${100 - (trimEnd / duration) * 100}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Thumbnail generation */}
              <div className="space-y-4">
                <h4 className="font-medium">Thumbnail</h4>
                <div className="flex items-center space-x-4">
                  {thumbnailPreview ? (
                    <div className="relative">
                      <img
                        src={thumbnailPreview}
                        alt="Thumbnail"
                        className="w-32 h-20 object-cover rounded"
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setThumbnail(null);
                          setThumbnailPreview('');
                        }}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="outline"
                      onClick={generateThumbnail}
                      className="flex items-center"
                    >
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Auto Generate
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Upload Custom
                  </Button>
                </div>
              </div>

              <div className="flex justify-end space-x-4">
                <Button variant="outline" onClick={() => setStep('upload')}>
                  Back
                </Button>
                <Button onClick={() => setStep('details')}>
                  Next: Add Details
                </Button>
              </div>
            </div>
          )}

          {/* Details Step */}
          {step === 'details' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <Input
                    label="Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Give your video a catchy title"
                    maxLength={100}
                  />
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Description</label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Tell viewers about your video..."
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      maxLength={500}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {description.length}/500 characters
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Tags</label>
                    <div className="flex items-center space-x-2 mb-2">
                      <Hash className="w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyPress={handleTagKeyPress}
                        placeholder="Add tags..."
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <Button size="sm" onClick={addTag} disabled={!tagInput.trim() || tags.length >= 10}>
                        Add
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                        >
                          #{tag}
                          <button
                            onClick={() => removeTag(tag)}
                            className="ml-1 text-blue-600 hover:text-blue-800"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {tags.length}/10 tags
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {VIDEO_CATEGORIES.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.emoji} {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Visibility</label>
                    <div className="space-y-2">
                      {VISIBILITY_OPTIONS.map((option) => (
                        <label key={option.value} className="flex items-center space-x-3 cursor-pointer">
                          <input
                            type="radio"
                            value={option.value}
                            checked={visibility === option.value}
                            onChange={(e) => setVisibility(e.target.value)}
                            className="text-blue-500 focus:ring-blue-500"
                          />
                          <option.icon className="w-4 h-4 text-gray-600" />
                          <div>
                            <div className="font-medium">{option.label}</div>
                            <div className="text-sm text-gray-500">{option.description}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-medium">Interaction Settings</h4>
                    
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={allowComments}
                        onChange={(e) => setAllowComments(e.target.checked)}
                        className="text-blue-500 focus:ring-blue-500"
                      />
                      <MessageCircle className="w-4 h-4 text-gray-600" />
                      <span>Allow comments</span>
                    </label>

                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={allowDuet}
                        onChange={(e) => setAllowDuet(e.target.checked)}
                        className="text-blue-500 focus:ring-blue-500"
                      />
                      <Copy className="w-4 h-4 text-gray-600" />
                      <span>Allow duets</span>
                    </label>

                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={allowStitch}
                        onChange={(e) => setAllowStitch(e.target.checked)}
                        className="text-blue-500 focus:ring-blue-500"
                      />
                      <Scissors className="w-4 h-4 text-gray-600" />
                      <span>Allow stitches</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-4">
                <Button variant="outline" onClick={() => setStep('edit')}>
                  Back
                </Button>
                <Button 
                  onClick={handleUpload}
                  disabled={!title.trim() || uploading}
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    'Upload Video'
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Upload Progress Step */}
          {step === 'upload-progress' && (
            <div className="text-center py-12">
              <Loader2 className="w-16 h-16 text-blue-500 mx-auto mb-4 animate-spin" />
              <h3 className="text-xl font-semibold mb-2">Uploading your video...</h3>
              <p className="text-gray-600 mb-6">Please don't close this window</p>
              
              <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              
              <p className="text-sm text-gray-500">{uploadProgress}% complete</p>
            </div>
          )}

          {/* Hidden canvas for thumbnail generation */}
          <canvas ref={canvasRef} className="hidden" />
        </CardContent>
      </Card>
    </div>
  );
};

export default ShortFormVideoCreator;