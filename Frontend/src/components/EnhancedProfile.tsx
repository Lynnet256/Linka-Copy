import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  User, 
  Edit, 
  Save, 
  X, 
  Plus, 
  Shield, 
  AlertTriangle,
  CheckCircle,
  Clock,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Activity,
  Settings,
  Lock,
  Key,
  Bell,
  Camera,
  Upload,
  Download,
  TrendingUp,
  Eye,
  Heart,
  MessageCircle,
  Star
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

interface SecurityEvent {
  id: string;
  type: 'login' | 'logout' | 'password_change' | 'profile_update';
  location?: string;
  timestamp: Date;
  ipAddress?: string;
  deviceInfo?: string;
}

interface ActivityStats {
  totalViews: number;
  totalLikes: number;
  totalMessages: number;
  listingCount: number;
  responseRate: number;
  avgResponseTime: string;
}

const EnhancedProfile: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'activity' | 'settings'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phoneNumber: user?.phoneNumber || '',
    location: user?.location || '',
    city: user?.city || '',
    district: user?.district || '',
    bio: '',
    profession: '',
    website: '',
    linkedin: ''
  });

  // Mock security events
  const securityEvents: SecurityEvent[] = [
    {
      id: '1',
      type: 'login',
      location: 'Kampala, Uganda',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      ipAddress: '192.168.1.100',
      deviceInfo: 'Chrome on Android'
    },
    {
      id: '2',
      type: 'logout',
      location: 'Kampala, Uganda',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
      ipAddress: '192.168.1.100',
      deviceInfo: 'Chrome on Android'
    },
    {
      id: '3',
      type: 'profile_update',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      location: 'Kampala, Uganda'
    }
  ];

  // Mock activity stats
  const activityStats: ActivityStats = {
    totalViews: 245,
    totalLikes: 89,
    totalMessages: 34,
    listingCount: 12,
    responseRate: 94,
    avgResponseTime: '2h 15m'
  };

  const handleSaveProfile = () => {
    // Save profile logic would go here
    setIsEditing(false);
    // Show success message
  };

  const getSecurityEventIcon = (type: SecurityEvent['type']) => {
    switch (type) {
      case 'login': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'logout': return <X className="w-4 h-4 text-gray-500" />;
      case 'password_change': return <Key className="w-4 h-4 text-blue-500" />;
      case 'profile_update': return <Edit className="w-4 h-4 text-orange-500" />;
      default: return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const getSecurityEventDescription = (event: SecurityEvent) => {
    switch (event.type) {
      case 'login': return 'Successful login';
      case 'logout': return 'User logged out';
      case 'password_change': return 'Password changed';
      case 'profile_update': return 'Profile information updated';
      default: return 'Security event';
    }
  };

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
      return `${diffInMinutes} minutes ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours} hours ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} days ago`;
    }
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Please login to view your profile</h1>
        <Button onClick={() => window.location.href = '/app/login'}>
          Login
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Profile & Settings</h1>
        <p className="text-gray-600">
          Manage your account, security settings, and view your activity
        </p>
      </div>

      {/* Enhanced Tab Navigation */}
      <div className="flex border-b border-gray-200 mb-8 overflow-x-auto">
        {[
          { id: 'profile', label: 'Profile Info', icon: User },
          { id: 'security', label: 'Security', icon: Shield },
          { id: 'activity', label: 'Activity', icon: Activity },
          { id: 'settings', label: 'Settings', icon: Settings }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-6 py-3 font-medium border-b-2 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon size={18} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Summary */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="relative inline-block">
                  <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-3xl font-bold text-white">
                      {user.firstName?.charAt(0) || 'U'}
                    </span>
                  </div>
                  <button className="absolute bottom-0 right-0 bg-blue-500 hover:bg-blue-600 text-white rounded-full p-2 transition-colors">
                    <Camera size={16} />
                  </button>
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-1">
                  {user.firstName} {user.lastName}
                </h2>
                <p className="text-gray-600 text-sm mb-3">{user.email}</p>
                <div className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full mb-3">
                  <CheckCircle size={14} className="mr-1" />
                  Verified Account
                </div>
                
                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{activityStats.listingCount}</div>
                    <div className="text-xs text-gray-500">Listings</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{activityStats.responseRate}%</div>
                    <div className="text-xs text-gray-500">Response Rate</div>
                  </div>
                </div>

                <div className="mt-6 space-y-2">
                  <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
                    <Calendar size={14} />
                    <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
                    <Clock size={14} />
                    <span>Last login {new Date(user.lastLogin || Date.now()).toLocaleDateString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Profile Details */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Personal Information</CardTitle>
                    <CardDescription>
                      Update your personal details and contact information
                    </CardDescription>
                  </div>
                  {!isEditing && (
                    <Button
                      variant="outline"
                      onClick={() => setIsEditing(true)}
                      className="flex items-center gap-2"
                    >
                      <Edit size={16} />
                      Edit
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <form onSubmit={(e) => { e.preventDefault(); handleSaveProfile(); }} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label="First Name"
                        value={profileData.firstName}
                        onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                      />
                      <Input
                        label="Last Name"
                        value={profileData.lastName}
                        onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                      />
                    </div>

                    <Input
                      label="Phone Number"
                      placeholder="+256700000000"
                      value={profileData.phoneNumber}
                      onChange={(e) => setProfileData({...profileData, phoneNumber: e.target.value})}
                    />

                    <Input
                      label="Bio"
                      placeholder="Tell us about yourself..."
                      value={profileData.bio}
                      onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                    />

                    <Input
                      label="Profession"
                      placeholder="Your profession"
                      value={profileData.profession}
                      onChange={(e) => setProfileData({...profileData, profession: e.target.value})}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label="City"
                        placeholder="Kampala"
                        value={profileData.city}
                        onChange={(e) => setProfileData({...profileData, city: e.target.value})}
                      />
                      <Input
                        label="District"
                        placeholder="Kampala Central"
                        value={profileData.district}
                        onChange={(e) => setProfileData({...profileData, district: e.target.value})}
                      />
                    </div>

                    <div className="flex gap-4">
                      <Button
                        type="submit"
                        className="flex items-center gap-2"
                      >
                        <Save size={16} />
                        Save Changes
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsEditing(false)}
                        className="flex items-center gap-2"
                      >
                        <X size={16} />
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="text-sm font-medium text-gray-600">First Name</label>
                        <p className="text-gray-900">{user.firstName || 'Not provided'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Last Name</label>
                        <p className="text-gray-900">{user.lastName || 'Not provided'}</p>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-600">Email</label>
                      <p className="text-gray-900 flex items-center">
                        {user.email}
                        <CheckCircle size={16} className="ml-2 text-green-500" />
                      </p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-600">Phone Number</label>
                      <p className="text-gray-900">{profileData.phoneNumber || 'Not provided'}</p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-600">Bio</label>
                      <p className="text-gray-900">{profileData.bio || 'No bio provided'}</p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-600">Profession</label>
                      <p className="text-gray-900">{profileData.profession || 'Not specified'}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="text-sm font-medium text-gray-600">City</label>
                        <p className="text-gray-900">{user.city || 'Not provided'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">District</label>
                        <p className="text-gray-900">{user.district || 'Not provided'}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="text-sm font-medium text-gray-600">User Type</label>
                        <p className="text-gray-900">{user.userType}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Status</label>
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          user.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {user.status}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Account Security
              </CardTitle>
              <CardDescription>
                Monitor your account security and recent activity
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Security Status */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium text-green-800">Email Verified</span>
                    </div>
                    <p className="text-sm text-green-600 mt-1">Your email is verified</p>
                  </div>
                  
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center gap-2">
                      <Lock className="w-5 h-5 text-blue-600" />
                      <span className="font-medium text-blue-800">Password Protected</span>
                    </div>
                    <p className="text-sm text-blue-600 mt-1">Strong password enabled</p>
                  </div>
                  
                  <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <div className="flex items-center gap-2">
                      <Key className="w-5 h-5 text-purple-600" />
                      <span className="font-medium text-purple-800">2FA Available</span>
                    </div>
                    <p className="text-sm text-purple-600 mt-1">Enable two-factor auth</p>
                  </div>
                </div>

                {/* Recent Security Events */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Recent Security Events</h3>
                  <div className="space-y-3">
                    {securityEvents.map((event) => (
                      <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          {getSecurityEventIcon(event.type)}
                          <div>
                            <p className="font-medium">{getSecurityEventDescription(event)}</p>
                            <p className="text-sm text-gray-600">
                              {event.location && `${event.location} • `}
                              {formatTimestamp(event.timestamp)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-500">{event.deviceInfo}</p>
                          <p className="text-xs text-gray-400">{event.ipAddress}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Security Actions */}
                <div className="pt-6 border-t">
                  <h3 className="text-lg font-semibold mb-4">Security Actions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button variant="outline" className="justify-start">
                      <Key className="w-4 h-4 mr-2" />
                      Change Password
                    </Button>
                    <Button variant="outline" className="justify-start">
                      <Shield className="w-4 h-4 mr-2" />
                      Enable 2FA
                    </Button>
                    <Button variant="outline" className="justify-start">
                      <Download className="w-4 h-4 mr-2" />
                      Download Data
                    </Button>
                    <Button variant="outline" className="justify-start text-red-600 border-red-200 hover:bg-red-50">
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      Deactivate Account
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Activity Tab */}
      {activeTab === 'activity' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <Eye className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                <div className="text-2xl font-bold text-gray-900">{activityStats.totalViews}</div>
                <div className="text-sm text-gray-600">Profile Views</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <Heart className="w-8 h-8 mx-auto mb-2 text-red-500" />
                <div className="text-2xl font-bold text-gray-900">{activityStats.totalLikes}</div>
                <div className="text-sm text-gray-600">Total Likes</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <MessageCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
                <div className="text-2xl font-bold text-gray-900">{activityStats.totalMessages}</div>
                <div className="text-sm text-gray-600">Messages</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="w-8 h-8 mx-auto mb-2 text-purple-500" />
                <div className="text-2xl font-bold text-gray-900">{activityStats.responseRate}%</div>
                <div className="text-sm text-gray-600">Response Rate</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Performance Metrics</CardTitle>
              <CardDescription>
                Track your profile performance and engagement
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-600">Average Response Time</label>
                  <p className="text-2xl font-bold text-gray-900">{activityStats.avgResponseTime}</p>
                  <p className="text-sm text-green-600">↑ 15% faster this month</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-600">Profile Completion</label>
                  <p className="text-2xl font-bold text-gray-900">85%</p>
                  <p className="text-sm text-blue-600">Complete your profile for better visibility</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Account Settings
              </CardTitle>
              <CardDescription>
                Manage your preferences and account settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Notification Settings */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Notifications</h3>
                  <div className="space-y-4">
                    {[
                      { label: 'Email notifications', desc: 'Receive updates via email' },
                      { label: 'Push notifications', desc: 'Get real-time notifications' },
                      { label: 'Marketing emails', desc: 'Receive promotional content' },
                      { label: 'Security alerts', desc: 'Important security notifications' }
                    ].map((setting, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <p className="font-medium">{setting.label}</p>
                          <p className="text-sm text-gray-600">{setting.desc}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" className="sr-only peer" defaultChecked={index < 2} />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Privacy Settings */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Privacy</h3>
                  <div className="space-y-4">
                    {[
                      { label: 'Show online status', desc: 'Let others see when you are online' },
                      { label: 'Profile visibility', desc: 'Who can view your profile' },
                      { label: 'Contact permissions', desc: 'Who can contact you' }
                    ].map((setting, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <p className="font-medium">{setting.label}</p>
                          <p className="text-sm text-gray-600">{setting.desc}</p>
                        </div>
                        <Button variant="outline" size="sm">
                          Manage
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default EnhancedProfile;