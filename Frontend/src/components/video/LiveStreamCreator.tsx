import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { videoService, LiveStreamRequest } from '../../services/videoService';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { 
  Radio, 
  X, 
  Calendar, 
  Clock, 
  Users, 
  MessageCircle, 
  Video,
  Settings,
  Wifi,
  WifiOff,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

interface LiveStreamCreatorProps {
  onClose: () => void;
  onSuccess: (streamId: string) => void;
}

const STREAM_CATEGORIES = [
  { value: 'GAMING', label: 'Gaming', emoji: '🎮' },
  { value: 'EDUCATION', label: 'Education', emoji: '📚' },
  { value: 'ENTERTAINMENT', label: 'Entertainment', emoji: '🎭' },
  { value: 'MUSIC', label: 'Music', emoji: '🎵' },
  { value: 'TALK_SHOW', label: 'Talk Show', emoji: '🎤' },
  { value: 'BUSINESS', label: 'Business', emoji: '💼' },
  { value: 'FITNESS', label: 'Fitness', emoji: '💪' },
  { value: 'COOKING', label: 'Cooking', emoji: '👨‍🍳' },
  { value: 'TECH', label: 'Technology', emoji: '💻' },
  { value: 'OTHER', label: 'Other', emoji: '🔖' }
];

type StreamStep = 'setup' | 'schedule' | 'go-live' | 'ended';

const LiveStreamCreator: React.FC<LiveStreamCreatorProps> = ({ onClose, onSuccess }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'setup' | 'schedule' | 'go-live' | 'ended'>('setup');
  const [streamData, setStreamData] = useState<LiveStreamRequest>({
    title: '',
    description: '',
    category: 'ENTERTAINMENT',
    isPublic: true,
    enableChat: true,
    enableRecording: true,
  });

  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [isScheduled, setIsScheduled] = useState(false);

  const [isCreating, setIsCreating] = useState(false);
  const [streamInfo, setStreamInfo] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Stream status
  const [isLive, setIsLive] = useState(false);
  const [viewerCount, setViewerCount] = useState(0);
  const [chatEnabled, setChatEnabled] = useState(true);
  const [streamKey, setStreamKey] = useState('');
  const [streamUrl, setStreamUrl] = useState('');

  const handleInputChange = useCallback((field: keyof LiveStreamRequest, value: any) => {
    setStreamData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleScheduleToggle = useCallback(() => {
    setIsScheduled(!isScheduled);
    if (!isScheduled) {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(20, 0, 0, 0);
      
      setScheduledDate(tomorrow.toISOString().split('T')[0]);
      setScheduledTime('20:00');
    }
  }, [isScheduled]);

  const createLiveStream = useCallback(async () => {
    if (!user || !streamData.title.trim()) return;

    setIsCreating(true);
    setError(null);

    try {
      const request: LiveStreamRequest = {
        ...streamData,
        scheduledStart: isScheduled && scheduledDate && scheduledTime 
          ? new Date(`${scheduledDate}T${scheduledTime}:00`)
          : undefined
      };

      const stream = await videoService.createLiveStream(request);
      setStreamInfo(stream);
      setStreamKey(stream.streamKey);
      setStreamUrl(stream.streamUrl);

      if (isScheduled) {
        setStep('schedule');
      } else {
        setStep('go-live');
      }

    } catch (error: any) {
      setError(error.message || 'Failed to create live stream');
    } finally {
      setIsCreating(false);
    }
  }, [user, streamData, isScheduled, scheduledDate, scheduledTime]);

  const startLiveStream = useCallback(async () => {
    if (!streamInfo) return;

    try {
      const stream = await videoService.startLiveStream(streamInfo.id);
      setStreamInfo(stream);
      setIsLive(true);
    } catch (error: any) {
      setError(error.message || 'Failed to start live stream');
    }
  }, [streamInfo]);

  const endLiveStream = useCallback(async () => {
    if (!streamInfo) return;

    try {
      const stream = await videoService.endLiveStream(streamInfo.id);
      setStreamInfo(stream);
      setIsLive(false);
      setStep('ended');
    } catch (error: any) {
      setError(error.message || 'Failed to end live stream');
    }
  }, [streamInfo]);

  const copyStreamKey = useCallback(() => {
    navigator.clipboard.writeText(streamKey);
  }, [streamKey]);

  const copyStreamUrl = useCallback(() => {
    navigator.clipboard.writeText(streamUrl);
  }, [streamUrl]);

  if (!user) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <h3 className="text-lg font-semibold mb-2">Login Required</h3>
            <p className="text-gray-600 mb-4">You need to be logged in to create live streams.</p>
            <Button onClick={() => navigate('/login')}>Login</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
              <Radio className="w-5 h-5 mr-2" />
              Go Live
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex">
                <AlertCircle className="w-5 h-5 text-red-400 mr-2" />
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            </div>
          )}

          {/* Setup Step */}
          {step === 'setup' && (
            <div className="space-y-6">
              <div className="text-center py-6">
                <Radio className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Start a Live Stream</h3>
                <p className="text-gray-600">
                  Connect with your audience in real-time
                </p>
              </div>

              <div className="space-y-4">
                <Input
                  label="Stream Title"
                  value={streamData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="What are you streaming today?"
                  maxLength={100}
                />

                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <textarea
                    value={streamData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Tell viewers what to expect..."
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                    maxLength={300}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {streamData.description.length}/300 characters
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <select
                    value={streamData.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    {STREAM_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.emoji} {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium">Stream Settings</h4>
                  
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={streamData.isPublic}
                      onChange={(e) => handleInputChange('isPublic', e.target.checked)}
                      className="text-red-500 focus:ring-red-500"
                    />
                    <Users className="w-4 h-4 text-gray-600" />
                    <span>Public stream (anyone can find and watch)</span>
                  </label>

                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={streamData.enableChat}
                      onChange={(e) => handleInputChange('enableChat', e.target.checked)}
                      className="text-red-500 focus:ring-red-500"
                    />
                    <MessageCircle className="w-4 h-4 text-gray-600" />
                    <span>Enable chat</span>
                  </label>

                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={streamData.enableRecording}
                      onChange={(e) => handleInputChange('enableRecording', e.target.checked)}
                      className="text-red-500 focus:ring-red-500"
                    />
                    <Video className="w-4 h-4 text-gray-600" />
                    <span>Record stream for later viewing</span>
                  </label>

                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isScheduled}
                      onChange={handleScheduleToggle}
                      className="text-red-500 focus:ring-red-500"
                    />
                    <Calendar className="w-4 h-4 text-gray-600" />
                    <span>Schedule for later</span>
                  </label>
                </div>

                {isScheduled && (
                  <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                    <h5 className="font-medium">Schedule Stream</h5>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Date</label>
                        <Input
                          type="date"
                          value={scheduledDate}
                          onChange={(e) => setScheduledDate(e.target.value)}
                          min={new Date().toISOString().split('T')[0]}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Time</label>
                        <Input
                          type="time"
                          value={scheduledTime}
                          onChange={(e) => setScheduledTime(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="w-4 h-4 mr-2" />
                      <span>
                        {scheduledDate && scheduledTime && (
                          `Will start on ${new Date(`${scheduledDate}T${scheduledTime}`).toLocaleString()}`
                        )}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-4">
                <Button variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button 
                  onClick={createLiveStream}
                  disabled={!streamData.title.trim() || isCreating}
                  className="bg-red-500 hover:bg-red-600 text-white"
                >
                  {isCreating ? 'Creating...' : (isScheduled ? 'Schedule Stream' : 'Go Live Now')}
                </Button>
              </div>
            </div>
          )}

          {/* Schedule Step */}
          {step === 'schedule' && streamInfo && (
            <div className="text-center space-y-6">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
              <div>
                <h3 className="text-xl font-semibold mb-2">Stream Scheduled!</h3>
                <p className="text-gray-600">
                  Your live stream has been scheduled and will go live at the specified time.
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Title:</span>
                  <span>{streamInfo.title}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Category:</span>
                  <span>{streamInfo.category}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Scheduled:</span>
                  <span>{new Date(streamInfo.scheduledStart).toLocaleString()}</span>
                </div>
              </div>

              <div className="flex justify-center space-x-4">
                <Button variant="outline" onClick={() => setStep('setup')}>
                  Edit
                </Button>
                <Button onClick={onClose} className="bg-green-500 hover:bg-green-600 text-white">
                  Done
                </Button>
              </div>
            </div>
          )}

          {/* Go Live Step */}
          {step === 'go-live' && streamInfo && (
            <div className="space-y-6">
              <div className="text-center py-6">
                <div className="relative inline-block">
                  {isLive ? (
                    <div className="flex items-center space-x-2 text-red-500">
                      <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                      <span className="font-semibold">LIVE</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2 text-gray-500">
                      <WifiOff className="w-5 h-5" />
                      <span className="font-semibold">OFFLINE</span>
                    </div>
                  )}
                </div>
                <h3 className="text-xl font-semibold mt-2 mb-2">{streamInfo.title}</h3>
                <p className="text-gray-600">{streamInfo.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Users className="w-5 h-5 text-gray-600 mr-2" />
                    <span className="font-semibold">{viewerCount}</span>
                  </div>
                  <span className="text-sm text-gray-600">Viewers</span>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="flex items-center justify-center mb-2">
                    <MessageCircle className="w-5 h-5 text-gray-600 mr-2" />
                    <span className="font-semibold">{chatEnabled ? 'ON' : 'OFF'}</span>
                  </div>
                  <span className="text-sm text-gray-600">Chat</span>
                </div>
              </div>

              {!isLive && (
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-medium mb-2">Stream Configuration</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium mb-1">Stream Key</label>
                        <div className="flex items-center space-x-2">
                          <Input
                            value={streamKey}
                            readOnly
                            className="font-mono text-sm"
                          />
                          <Button size="sm" onClick={copyStreamKey}>
                            Copy
                          </Button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Stream URL</label>
                        <div className="flex items-center space-x-2">
                          <Input
                            value={streamUrl}
                            readOnly
                            className="font-mono text-sm"
                          />
                          <Button size="sm" onClick={copyStreamUrl}>
                            Copy
                          </Button>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-blue-600 mt-2">
                      Configure your streaming software (OBS, Streamlabs, etc.) with the above settings.
                    </p>
                  </div>

                  <div className="flex justify-center">
                    <Button
                      onClick={startLiveStream}
                      size="lg"
                      className="bg-red-500 hover:bg-red-600 text-white px-8"
                    >
                      <Radio className="w-5 h-5 mr-2" />
                      Start Live Stream
                    </Button>
                  </div>
                </div>
              )}

              {isLive && (
                <div className="space-y-4">
                  <div className="flex justify-center space-x-4">
                    <Button
                      onClick={() => setChatEnabled(!chatEnabled)}
                      variant={chatEnabled ? "default" : "outline"}
                      size="sm"
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      {chatEnabled ? 'Disable Chat' : 'Enable Chat'}
                    </Button>
                  </div>

                  <div className="flex justify-center">
                    <Button
                      onClick={endLiveStream}
                      size="lg"
                      variant="destructive"
                      className="px-8"
                    >
                      End Stream
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex justify-center">
                <Button variant="outline" onClick={onClose}>
                  Close
                </Button>
              </div>
            </div>
          )}

          {/* Ended Step */}
          {step === 'ended' && (
            <div className="text-center space-y-6">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
              <div>
                <h3 className="text-xl font-semibold mb-2">Stream Ended</h3>
                <p className="text-gray-600">
                  Your live stream has ended successfully.
                </p>
              </div>

              {streamData.enableRecording && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">
                    Your stream is being processed and will be available for viewing shortly.
                  </p>
                </div>
              )}

              <div className="flex justify-center space-x-4">
                <Button variant="outline" onClick={() => setStep('setup')}>
                  Stream Again
                </Button>
                <Button onClick={onClose} className="bg-green-500 hover:bg-green-600 text-white">
                  Done
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default LiveStreamCreator;