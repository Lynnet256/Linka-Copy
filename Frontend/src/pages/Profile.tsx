import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  User, 
  Edit, 
  Save, 
  X, 
  Plus, 
  Eye, 
  MessageCircle, 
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
  Download
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ProtectedRoute } from '../contexts/AuthContext';
import { listingService, Listing } from '../services/listingService';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Loading } from '../components/ui/Loading';
import ListingGrid from '../components/ListingGrid';

// Validation schema for profile update
const profileSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  phoneNumber: z.string().optional(),
  location: z.string().optional(),
  city: z.string().optional(),
  district: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

function ProfileContent() {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'listings'>('profile');

  // Fetch user's listings
  const { data: userListings, isLoading: listingsLoading } = useQuery(
    ['userListings', user?.id],
    () => listingService.getListingsByUser(user!.id),
    {
      enabled: !!user?.id,
    }
  );

  // Profile form
  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phoneNumber: user?.phoneNumber || '',
      location: user?.location || '',
      city: user?.city || '',
      district: user?.district || '',
    },
  });

  // Update profile mutation
  const updateProfileMutation = useMutation(
    (data: ProfileFormData) => updateProfile(data),
    {
      onSuccess: () => {
        setIsEditing(false);
        queryClient.invalidateQueries(['auth']);
      },
      onError: (error: any) => {
        console.error('Profile update failed:', error);
      },
    }
  );

  const onSubmit = (data: ProfileFormData) => {
    updateProfileMutation.mutate(data);
  };

  const handleCancel = () => {
    form.reset({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phoneNumber: user?.phoneNumber || '',
      location: user?.location || '',
      city: user?.city || '',
      district: user?.district || '',
    });
    setIsEditing(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-UG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Please login to view your profile</h1>
        <Button onClick={() => navigate('/login')}>
          Login
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Profile</h1>
        <p className="text-gray-600">
          Manage your account information and view your listings
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200 mb-8">
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-6 py-3 font-medium border-b-2 ${
            activeTab === 'profile'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Profile Information
        </button>
        <button
          onClick={() => setActiveTab('listings')}
          className={`px-6 py-3 font-medium border-b-2 ${
            activeTab === 'listings'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          My Listings ({userListings?.totalElements || 0})
        </button>
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Summary */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <User size={40} className="text-gray-500" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-1">
                  {user.firstName} {user.lastName}
                </h2>
                <p className="text-gray-600 text-sm mb-3">{user.email}</p>
                <div className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                  {user.userType}
                </div>
                <div className="mt-4 text-sm text-gray-500">
                  <p>Member since {formatDate(user.createdAt)}</p>
                  {user.lastLogin && (
                    <p>Last login {formatDate(user.lastLogin)}</p>
                  )}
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
                    <CardTitle>Account Information</CardTitle>
                    <CardDescription>
                      Update your personal information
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
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label="First Name"
                        {...form.register('firstName')}
                        error={form.formState.errors.firstName?.message}
                      />
                      <Input
                        label="Last Name"
                        {...form.register('lastName')}
                        error={form.formState.errors.lastName?.message}
                      />
                    </div>

                    <Input
                      label="Phone Number"
                      placeholder="+256700000000"
                      {...form.register('phoneNumber')}
                      error={form.formState.errors.phoneNumber?.message}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label="City"
                        placeholder="Kampala"
                        {...form.register('city')}
                        error={form.formState.errors.city?.message}
                      />
                      <Input
                        label="District"
                        placeholder="Kampala Central"
                        {...form.register('district')}
                        error={form.formState.errors.district?.message}
                      />
                    </div>

                    <Input
                      label="Location"
                      placeholder="Enter specific location"
                      {...form.register('location')}
                      error={form.formState.errors.location?.message}
                    />

                    <div className="flex gap-4">
                      <Button
                        type="submit"
                        disabled={updateProfileMutation.isLoading}
                        className="flex items-center gap-2"
                      >
                        <Save size={16} />
                        {updateProfileMutation.isLoading ? 'Saving...' : 'Save Changes'}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleCancel}
                        className="flex items-center gap-2"
                      >
                        <X size={16} />
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                      <p className="text-gray-900">{user.email}</p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-600">Phone Number</label>
                      <p className="text-gray-900">{user.phoneNumber || 'Not provided'}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-600">City</label>
                        <p className="text-gray-900">{user.city || 'Not provided'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">District</label>
                        <p className="text-gray-900">{user.district || 'Not provided'}</p>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-600">Location</label>
                      <p className="text-gray-900">{user.location || 'Not provided'}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

      {/* Listings Tab */}
      {activeTab === 'listings' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">
              My Listings ({userListings?.totalElements || 0})
            </h2>
            <Button
              onClick={() => navigate('/post-ad')}
              className="flex items-center gap-2"
            >
              <Plus size={16} />
              Post New Listing
            </Button>
          </div>

          {userListings?.content && userListings.content.length > 0 ? (
            <>
              <ListingGrid
                listings={userListings.content}
                loading={listingsLoading}
                emptyMessage="You haven't posted any listings yet"
                emptyDescription="Create your first listing to start selling!"
              />
              
              {/* Pagination */}
              {userListings.totalPages > 1 && (
                <div className="flex justify-center mt-8">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      disabled={userListings.currentPage === 0}
                    >
                      Previous
                    </Button>
                    <span className="px-4 py-2 text-sm text-gray-600">
                      Page {userListings.currentPage + 1} of {userListings.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      disabled={userListings.currentPage >= userListings.totalPages - 1}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Plus size={24} className="text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No listings yet
                </h3>
                <p className="text-gray-600 mb-6">
                  Start selling by creating your first listing
                </p>
                <Button onClick={() => navigate('/post-ad')}>
                  Post Your First Ad
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

export default function Profile() {
  return (
    <ProtectedRoute requiredAuth={true}>
      <ProfileContent />
    </ProtectedRoute>
  );
}