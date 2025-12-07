/**
 * Enhanced Profile Page Component
 * Comprehensive user profile interface with analytics, subscription management, and real-time features
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  User, 
  Settings, 
  Bell, 
  Shield, 
  CreditCard, 
  TrendingUp, 
  Eye, 
  MessageCircle, 
  Heart,
  Calendar,
  MapPin,
  Globe,
  Phone,
  Mail,
  Camera,
  Edit3,
  Save,
  X,
  BarChart3,
  PieChart
} from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/store/store';
import { 
  selectProfileData, 
  selectProfileStatistics, 
  selectProfileEditing,
  selectProfileOptimisticUpdate,
  startEditing,
  stopEditing
} from '@/store/slices/profileSlice';
import { 
  selectIsActive, 
  selectCurrentSubscription,
  selectUsage,
  selectLimits
} from '@/store/slices/subscriptionSlice';
import { 
  selectUnreadCount 
} from '@/store/slices/notificationSlice';
import ProfileForm from '@/components/forms/ProfileForm';
import AdvancedInput from '@/components/ui/AdvancedInput';
import { cn } from '@/lib/utils';

interface ProfilePageProps {
  className?: string;
  showAnalytics?: boolean;
  showSubscription?: boolean;
  showNotifications?: boolean;
  compact?: boolean;
}

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, change, trend, color = 'blue' }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200',
    red: 'bg-red-50 text-red-600 border-red-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
  };

  return (
    <div className={cn(
      'p-4 rounded-lg border transition-all duration-200 hover:shadow-md',
      colorClasses[color]
    )}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {change && (
            <p className={cn(
              'text-xs font-medium mt-1',
              trend === 'up' ? 'text-green-600' : 
              trend === 'down' ? 'text-red-600' : 'text-gray-500'
            )}>
              {change}
            </p>
          )}
        </div>
        <div className="ml-4 p-2 rounded-full bg-white">
          {icon}
        </div>
      </div>
    </div>
  );
};

const EnhancedProfilePage: React.FC<ProfilePageProps> = ({
  className = '',
  showAnalytics = true,
  showSubscription = true,
  showNotifications = true,
  compact = false,
}) => {
  const dispatch = useAppDispatch();
  const profileData = useAppSelector(selectProfileData) || {
    id: '',
    firstName: 'User',
    lastName: 'Profile',
    email: '',
    phoneNumber: '',
    bio: '',
    avatar: '',
    location: { district: '', city: '', country: 'Uganda' },
    profession: 'Professional',
    website: '',
    linkedin: '',
    preferredLanguage: 'en',
    timezone: 'Africa/Nairobi',
    dateOfBirth: '',
    gender: undefined,
    isVerified: false,
    verificationScore: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const statistics = useAppSelector(selectProfileStatistics) || {
    totalViews: 0,
    totalLikes: 0,
    totalMessages: 0,
    listingCount: 0,
    responseRate: 0,
    avgResponseTime: '0h',
    profileCompleteness: 0,
    trustScore: 0,
    joinDate: '',
    lastActive: '',
  };
  const isEditing = useAppSelector(selectProfileEditing);
  const isOptimisticUpdate = useAppSelector(selectProfileOptimisticUpdate);
  const isActive = useAppSelector(selectIsActive);
  const currentSubscription = useAppSelector(selectCurrentSubscription);
  const usage = useAppSelector(selectUsage);
  const limits = useAppSelector(selectLimits);
  const unreadCount = useAppSelector(selectUnreadCount);
  
  const [activeTab, setActiveTab] = useState<'profile' | 'analytics' | 'subscription' | 'settings'>('profile');
  const [searchQuery, setSearchQuery] = useState('');
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);

  // Initialize profile data if null
  useEffect(() => {
    if (!profileData || !profileData.id) {
      // Initialize with default data for better UX
      console.log('Profile data not loaded, using defaults');
      setHasError(true);
    } else {
      setHasError(false);
    }
  }, [profileData]);

  // Retry mechanism for loading profile data
  const handleRetry = useCallback(async () => {
    setIsRetrying(true);
    setRetryCount(prev => prev + 1);
    
    try {
      // Add a small delay to avoid rapid retries
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Force a re-render by clearing and re-initializing
      setHasError(false);
      
      // In a real app, you might want to refetch from API here
      console.log('Retrying profile data load...', retryCount + 1);
      
    } catch (error) {
      console.error('Retry failed:', error);
      setHasError(true);
    } finally {
      setIsRetrying(false);
    }
  }, [retryCount]);

  // Loading state for mobile compatibility
  const isProfileDataAvailable = profileData && profileData.id && profileData.id !== '';

  // Handle editing mode
  const handleEditToggle = useCallback(() => {
    if (isEditing) {
      dispatch(stopEditing());
    } else {
      dispatch(startEditing());
    }
  }, [isEditing, dispatch]);

  // Helper function to safely convert trend strings to literal types
  const getTrendType = (value: string): 'up' | 'down' | 'neutral' => {
    const trendMap: Record<string, 'up' | 'down' | 'neutral'> = {
      'up': 'up',
      'down': 'down', 
      'neutral': 'neutral'
    };
    return trendMap[value] || 'neutral';
  };

  // Quick stats for dashboard
  const quickStats = [
    {
      title: 'Profile Views',
      value: statistics.totalViews.toLocaleString(),
      icon: <Eye className="w-5 h-5" />,
      change: '+12% this week',
      trend: 'up' as const,
      color: 'blue' as const,
    },
    {
      title: 'Total Likes',
      value: statistics.totalLikes.toLocaleString(),
      icon: <Heart className="w-5 h-5" />,
      change: '+8% this month',
      trend: 'up' as const,
      color: 'red' as const,
    },
    {
      title: 'Messages',
      value: statistics.totalMessages.toLocaleString(),
      icon: <MessageCircle className="w-5 h-5" />,
      change: '2.5h avg response',
      trend: 'neutral' as const,
      color: 'green' as const,
    },
    {
      title: 'Profile Score',
      value: `${statistics.profileCompleteness}%`,
      icon: <TrendingUp className="w-5 h-5" />,
      change: statistics.profileCompleteness >= 80 ? 'Excellent!' : 'Keep improving',
      trend: (statistics.profileCompleteness >= 80 ? 'up' : 'neutral') as 'up' | 'neutral',
      color: statistics.profileCompleteness >= 80 ? 'green' as const : 'yellow' as const,
    },
  ];

  // Usage percentage calculation
  const getUsagePercentage = (used: number, limit: number) => {
    return Math.min((used / limit) * 100, 100);
  };

  const usageCards = [
    {
      title: 'Listings',
      used: usage.listingsCreated,
      limit: limits.maxListings,
      unit: 'items',
      color: 'blue' as const,
    },
    {
      title: 'Messages',
      used: usage.messagesSent,
      limit: limits.maxMessages,
      unit: 'messages',
      color: 'green' as const,
    },
    {
      title: 'Storage',
      used: Math.round(usage.storageUsed),
      limit: limits.maxStorage,
      unit: 'MB',
      color: 'yellow' as const,
    },
    {
      title: 'API Requests',
      used: usage.apiRequests,
      limit: limits.maxApiRequests,
      unit: 'requests',
      color: 'purple' as const,
    },
  ];

  if (compact) {
    return (
      <div className={cn('p-4 bg-white rounded-lg shadow-sm', className)}>
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
            {profileData?.avatar ? (
              <img
                src={profileData.avatar}
                alt="Profile"
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <User className="w-8 h-8 text-gray-500" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold text-gray-900 truncate">
              {profileData?.firstName && profileData?.lastName 
                ? `${profileData.firstName} ${profileData.lastName}` 
                : 'User Profile'}
            </h2>
            <p className="text-sm text-gray-600 truncate">{profileData?.profession || 'Professional'}</p>
            <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
              <span>{statistics?.totalViews || 0} views</span>
              <span>{statistics?.totalLikes || 0} likes</span>
              {isActive && <span className="text-green-600">Pro Member</span>}
            </div>
          </div>
          <button
            onClick={handleEditToggle}
            className="p-2 text-gray-500 hover:text-gray-700 flex-shrink-0"
            aria-label="Edit profile"
          >
            <Edit3 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Show loading or error state for better mobile experience
  if (!isProfileDataAvailable) {
    if (hasError) {
      return (
        <div className={cn('max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8', className)}>
          <div className="text-center py-12">
            <div className="w-16 h-16 text-red-400 mx-auto mb-4 flex items-center justify-center">
              <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Unable to Load Profile</h2>
            <p className="text-gray-600 mb-6">There was an issue loading your profile information.</p>
            
            <div className="space-y-3">
              {retryCount < 3 ? (
                <button
                  onClick={handleRetry}
                  disabled={isRetrying}
                  className={cn(
                    'inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
                    isRetrying && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  {isRetrying ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Retrying...
                    </>
                  ) : (
                    'Try Again'
                  )}
                </button>
              ) : (
                <div className="text-sm text-gray-500">
                  <p>Maximum retry attempts reached.</p>
                  <p>Please refresh the page or contact support if the problem persists.</p>
                </div>
              )}
              
              <button
                onClick={() => window.location.reload()}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Refresh Page
              </button>
            </div>
            
            {retryCount > 0 && (
              <p className="text-xs text-gray-400 mt-4">
                Retry attempts: {retryCount}/3
              </p>
            )}
          </div>
        </div>
      );
    }
    
    return (
      <div className={cn('max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8', className)}>
        <div className="text-center py-12">
          <div className="w-16 h-16 text-gray-400 mx-auto mb-4 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Profile...</h2>
          <p className="text-gray-600">Please wait while we load your profile information.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8', className)}>
      {/* Header Section */}
      <div className="mb-8">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              {/* Avatar */}
              <div className="relative">
                <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                  {profileData?.avatar ? (
                    <img
                      src={profileData.avatar}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-12 h-12 text-gray-500" />
                  )}
                </div>
                <button
                  className="absolute bottom-0 right-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700 transition-colors"
                  aria-label="Change avatar"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              {/* Basic Info */}
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {profileData ? `${profileData.firstName} ${profileData.lastName}` : 'User Profile'}
                </h1>
                <p className="text-gray-600">{profileData?.profession || 'Professional'}</p>
                <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-500">
                  {profileData?.location?.city && profileData?.location?.district && (
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
                      <span className="truncate">{profileData.location.city}, {profileData.location.district}</span>
                    </div>
                  )}
                  {profileData?.website && (
                    <div className="flex items-center">
                      <Globe className="w-4 h-4 mr-1 flex-shrink-0" />
                      <span className="truncate">Website</span>
                    </div>
                  )}
                  {profileData?.isVerified && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 flex-shrink-0">
                      <Shield className="w-3 h-3 mr-1" />
                      Verified
                    </span>
                  )}
                  {isActive && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 flex-shrink-0">
                      <CreditCard className="w-3 h-3 mr-1" />
                      Pro
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-3">
              <button
                onClick={handleEditToggle}
                className={cn(
                  'flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors',
                  isEditing
                    ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                )}
              >
                {isEditing ? (
                  <>
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </>
                ) : (
                  <>
                    <Edit3 className="w-4 h-4 mr-2" />
                    Edit Profile
                  </>
                )}
              </button>
              
              {showNotifications && unreadCount > 0 && (
                <button className="relative p-2 text-gray-500 hover:text-gray-700">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      {showAnalytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {quickStats.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tab Navigation */}
          <div className="bg-white rounded-lg shadow-sm">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8 px-6">
                {[
                  { key: 'profile', label: 'Profile', icon: User },
                  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
                  ...(showSubscription ? [{ key: 'subscription', label: 'Subscription', icon: CreditCard }] : []),
                  { key: 'settings', label: 'Settings', icon: Settings },
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key as any)}
                    className={cn(
                      'py-4 px-1 border-b-2 font-medium text-sm flex items-center transition-colors',
                      activeTab === key
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    )}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {label}
                  </button>
                ))}
              </nav>
            </div>

            <div className="p-6">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div>
                  {isEditing ? (
                    <ProfileForm
                      mode="edit"
                      showSaveButton={true}
                      showCancelButton={true}
                      onCancel={handleEditToggle}
                    />
                  ) : (
                    <div className="space-y-6">
                      {/* Contact Information */}
                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {profileData?.email && (
                            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                              <Mail className="w-5 h-5 text-gray-400 mr-3" />
                              <div>
                                <p className="text-sm font-medium text-gray-900">Email</p>
                                <p className="text-sm text-gray-600">{profileData.email}</p>
                              </div>
                            </div>
                          )}
                          {profileData?.phoneNumber && (
                            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                              <Phone className="w-5 h-5 text-gray-400 mr-3" />
                              <div>
                                <p className="text-sm font-medium text-gray-900">Phone</p>
                                <p className="text-sm text-gray-600">{profileData.phoneNumber}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Bio */}
                      {profileData?.bio && (
                        <div>
                          <h3 className="text-lg font-medium text-gray-900 mb-2">About</h3>
                          <p className="text-gray-600">{profileData.bio}</p>
                        </div>
                      )}

                      {/* Linked Accounts */}
                      {(profileData?.website || profileData?.linkedin) && (
                        <div>
                          <h3 className="text-lg font-medium text-gray-900 mb-4">Professional Links</h3>
                          <div className="space-y-3">
                            {profileData.website && (
                              <div className="flex items-center">
                                <Globe className="w-5 h-5 text-gray-400 mr-3" />
                                <a 
                                  href={profileData.website} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:text-blue-800"
                                >
                                  {profileData.website}
                                </a>
                              </div>
                            )}
                            {profileData.linkedin && (
                              <div className="flex items-center">
                                <svg className="w-5 h-5 text-gray-400 mr-3" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                                </svg>
                                <a 
                                  href={profileData.linkedin} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:text-blue-800"
                                >
                                  LinkedIn Profile
                                </a>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Analytics Tab */}
              {activeTab === 'analytics' && showAnalytics && (
                <div className="space-y-6">
                  <h3 className="text-lg font-medium text-gray-900">Profile Analytics</h3>
                  
                  {/* Performance Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-3">Engagement</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Profile Views</span>
                          <span className="text-sm font-medium">{statistics.totalViews}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Total Likes</span>
                          <span className="text-sm font-medium">{statistics.totalLikes}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Messages</span>
                          <span className="text-sm font-medium">{statistics.totalMessages}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-3">Performance</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Response Rate</span>
                          <span className="text-sm font-medium">{statistics.responseRate}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Avg Response Time</span>
                          <span className="text-sm font-medium">{statistics.avgResponseTime}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Trust Score</span>
                          <span className="text-sm font-medium">{statistics.trustScore}/100</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Subscription Tab */}
              {activeTab === 'subscription' && showSubscription && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900">Subscription</h3>
                    {isActive && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                        Active
                      </span>
                    )}
                  </div>
                  
                  {/* Current Plan */}
                  {currentSubscription && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h4 className="font-medium text-blue-900">{currentSubscription.planId}</h4>
                      <p className="text-sm text-blue-700 mt-1">
                        {currentSubscription.status === 'active' && 'Your subscription is active'}
                      </p>
                    </div>
                  )}

                  {/* Usage */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-4">Usage This Month</h4>
                    <div className="space-y-4">
                      {usageCards.map((card) => {
                        const percentage = getUsagePercentage(card.used, card.limit);
                        return (
                          <div key={card.title}>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-gray-600">{card.title}</span>
                              <span className="font-medium">
                                {card.used.toLocaleString()} / {card.limit.toLocaleString()} {card.unit}
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className={cn(
                                  'h-2 rounded-full transition-all duration-300',
                                  percentage >= 90 ? 'bg-red-500' :
                                  percentage >= 75 ? 'bg-yellow-500' : 'bg-green-500'
                                )}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Settings Tab */}
              {activeTab === 'settings' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-medium text-gray-900">Settings</h3>
                  
                  <div className="space-y-4">
                    <button className="w-full text-left p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex items-center">
                        <Shield className="w-5 h-5 text-gray-400 mr-3" />
                        <div>
                          <h4 className="font-medium text-gray-900">Security Settings</h4>
                          <p className="text-sm text-gray-600">Manage password and authentication</p>
                        </div>
                      </div>
                    </button>
                    
                    <button className="w-full text-left p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex items-center">
                        <Bell className="w-5 h-5 text-gray-400 mr-3" />
                        <div>
                          <h4 className="font-medium text-gray-900">Notification Preferences</h4>
                          <p className="text-sm text-gray-600">Control how you receive notifications</p>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Profile Completion */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Profile Strength</h3>
            <div className="flex items-center mb-4">
              <div className="flex-1">
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={cn(
                      'h-3 rounded-full transition-all duration-500',
                      statistics.profileCompleteness >= 80 ? 'bg-green-500' :
                      statistics.profileCompleteness >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                    )}
                    style={{ width: `${statistics.profileCompleteness}%` }}
                  />
                </div>
              </div>
              <span className="ml-3 text-lg font-semibold text-gray-900">
                {statistics.profileCompleteness}%
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              {statistics.profileCompleteness >= 80 ? 'Excellent profile!' :
               statistics.profileCompleteness >= 50 ? 'Good profile, add more details' :
               'Complete your profile to get started'}
            </p>
            
            {/* Improvement Suggestions */}
            <div className="space-y-2">
              {!profileData?.bio && (
                <div className="text-sm text-gray-600">• Add a bio description</div>
              )}
              {!profileData?.profession && (
                <div className="text-sm text-gray-600">• Add your profession</div>
              )}
              {!profileData?.avatar && (
                <div className="text-sm text-gray-600">• Upload a profile picture</div>
              )}
              {!profileData?.location && (
                <div className="text-sm text-gray-600">• Add your location</div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center">
                  <Eye className="w-4 h-4 text-gray-400 mr-3" />
                  <span className="text-sm font-medium">View Public Profile</span>
                </div>
              </button>
              
              <button className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center">
                  <BarChart3 className="w-4 h-4 text-gray-400 mr-3" />
                  <span className="text-sm font-medium">Download Analytics</span>
                </div>
              </button>
              
              {showSubscription && !isActive && (
                <button className="w-full text-left p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors">
                  <div className="flex items-center">
                    <CreditCard className="w-4 h-4 text-blue-600 mr-3" />
                    <span className="text-sm font-medium text-blue-900">Upgrade to Pro</span>
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Optimistic Update Indicator */}
      {isOptimisticUpdate && (
        <div className="fixed bottom-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg flex items-center">
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
          <span className="text-sm">Updating...</span>
        </div>
      )}
    </div>
  );
};

export default EnhancedProfilePage;