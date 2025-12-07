import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import ShortFormVideoCreator from './ShortFormVideoCreator';
import LiveStreamCreator from './LiveStreamCreator';
import { 
  Camera, 
  Radio, 
  X,
  Video,
  Users,
  Clock,
  Share,
  TrendingUp
} from 'lucide-react';

interface VideoPostCreatorProps {
  onClose: () => void;
  onSuccess: (videoId: string) => void;
}

type ContentType = 'select' | 'short-form' | 'live-stream';

const VideoPostCreator: React.FC<VideoPostCreatorProps> = ({ onClose, onSuccess }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [contentType, setContentType] = useState<ContentType>('select');

  const handleSuccess = (videoId: string) => {
    onSuccess(videoId);
    onClose();
  };

  if (!user) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <h3 className="text-lg font-semibold mb-2">Login Required</h3>
            <p className="text-gray-600 mb-4">You need to be logged in to create video content.</p>
            <Button onClick={() => navigate('/app/login')}>Login</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If selecting content type, show selection screen
  if (contentType === 'select') {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center">
                <Video className="w-5 h-5 mr-2" />
                Create Video Content
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-gray-600">Choose what type of video content you want to create</p>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Short-form Video Option */}
            <div 
              className="border-2 border-dashed border-gray-300 rounded-lg p-6 cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all duration-200"
              onClick={() => setContentType('short-form')}
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Camera className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Short-form Video</h3>
                <p className="text-gray-600 mb-4">
                  Create engaging short videos with editing tools, filters, and effects
                </p>
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-500">
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-2" />
                    <span>Up to 60 seconds</span>
                  </div>
                  <div className="flex items-center">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    <span>Trending format</span>
                  </div>
                  <div className="flex items-center">
                    <Share className="w-4 h-4 mr-2" />
                    <span>Duets & stitches</span>
                  </div>
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-2" />
                    <span>Global reach</span>
                  </div>
                </div>
                <Button className="mt-4 w-full" size="lg">
                  Create Short Video
                </Button>
              </div>
            </div>

            {/* Live Stream Option */}
            <div 
              className="border-2 border-dashed border-gray-300 rounded-lg p-6 cursor-pointer hover:border-red-500 hover:bg-red-50 transition-all duration-200"
              onClick={() => setContentType('live-stream')}
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Radio className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Live Stream</h3>
                <p className="text-gray-600 mb-4">
                  Connect with your audience in real-time through live broadcasting
                </p>
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-500">
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-2" />
                    <span>Real-time interaction</span>
                  </div>
                  <div className="flex items-center">
                    <Radio className="w-4 h-4 mr-2" />
                    <span>Instant broadcasting</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-2" />
                    <span>Schedule or go live</span>
                  </div>
                  <div className="flex items-center">
                    <Video className="w-4 h-4 mr-2" />
                    <span>Auto recording</span>
                  </div>
                </div>
                <Button className="mt-4 w-full bg-red-500 hover:bg-red-600" size="lg">
                  Start Live Stream
                </Button>
              </div>
            </div>

            {/* Features Comparison */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold mb-3">Quick Comparison</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Feature</th>
                      <th className="text-center py-2">Short Video</th>
                      <th className="text-center py-2">Live Stream</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-600">
                    <tr className="border-b">
                      <td className="py-2">Duration</td>
                      <td className="text-center py-2">15-60 seconds</td>
                      <td className="text-center py-2">Unlimited</td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2">Editing Tools</td>
                      <td className="text-center py-2">✅ Full editing suite</td>
                      <td className="text-center py-2">❌ Live only</td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2">Real-time Chat</td>
                      <td className="text-center py-2">❌ Post-upload only</td>
                      <td className="text-center py-2">✅ Live chat</td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2">Audience Interaction</td>
                      <td className="text-center py-2">📱 Comments & likes</td>
                      <td className="text-center py-2">💬 Live comments & reactions</td>
                    </tr>
                    <tr>
                      <td className="py-2">Viral Potential</td>
                      <td className="text-center py-2">🚀 High (algorithm boost)</td>
                      <td className="text-center py-2">🔥 Medium (real-time engagement)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Render appropriate creator based on content type
  if (contentType === 'short-form') {
    return (
      <ShortFormVideoCreator
        onClose={() => setContentType('select')}
        onSuccess={handleSuccess}
      />
    );
  }

  if (contentType === 'live-stream') {
    return (
      <LiveStreamCreator
        onClose={() => setContentType('select')}
        onSuccess={handleSuccess}
      />
    );
  }

  return null;
};

export default VideoPostCreator;