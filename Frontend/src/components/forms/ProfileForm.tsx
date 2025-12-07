/**
 * Enhanced Profile Form Component
 * Comprehensive profile editing with real-time validation, optimistic updates, and accessibility
 */

import React, { useState, useCallback, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Save, User, MapPin, Phone, Mail, Globe, AlertCircle, CheckCircle, Camera } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/store';
import { updateProfileField, startEditing, stopEditing, setOptimisticUpdate } from '@/store/slices/profileSlice';
import { addNotification } from '@/store/slices/uiSlice';
import AdvancedInput from '@/components/ui/AdvancedInput';
import FileUpload from '@/components/ui/FileUpload';

// Form validation schema
const profileSchema = z.object({
  firstName: z.string()
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name must be less than 50 characters')
    .regex(/^[a-zA-Z\s]+$/, 'First name can only contain letters and spaces'),
  lastName: z.string()
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name must be less than 50 characters')
    .regex(/^[a-zA-Z\s]+$/, 'Last name can only contain letters and spaces'),
  email: z.string()
    .email('Please enter a valid email address'),
  phoneNumber: z.string()
    .regex(/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number')
    .optional()
    .or(z.literal('')),
  bio: z.string()
    .max(500, 'Bio must be less than 500 characters')
    .optional(),
  profession: z.string()
    .max(100, 'Profession must be less than 100 characters')
    .optional(),
  website: z.string()
    .url('Please enter a valid website URL')
    .optional()
    .or(z.literal('')),
  linkedin: z.string()
    .url('Please enter a valid LinkedIn URL')
    .optional()
    .or(z.literal('')),
  dateOfBirth: z.string()
    .optional(),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say'])
    .optional(),
  location: z.object({
    district: z.string().min(1, 'District is required'),
    city: z.string().min(1, 'City is required'),
    country: z.string().optional(),
  }),
  preferences: z.object({
    language: z.enum(['en', 'sw', 'lg']),
    timezone: z.string(),
  }),
});

type ProfileFormData = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  onSubmit?: (data: ProfileFormData) => Promise<void>;
  onCancel?: () => void;
  className?: string;
  mode?: 'create' | 'edit' | 'view';
  showSaveButton?: boolean;
  showCancelButton?: boolean;
  compact?: boolean;
}

const ProfileForm: React.FC<ProfileFormProps> = ({
  onSubmit,
  onCancel,
  className = '',
  mode = 'edit',
  showSaveButton = true,
  showCancelButton = true,
  compact = false,
}) => {
  const dispatch = useAppDispatch();
  const { data: profileData, isSaving, validationErrors, isEditing } = useAppSelector(state => state.profile) || {
    data: {
      id: '',
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      bio: '',
      avatar: '',
      location: { district: '', city: '', country: 'Uganda' },
      profession: '',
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
    },
    isSaving: false,
    validationErrors: {},
    isEditing: false,
  };
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form setup
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: profileData?.firstName || '',
      lastName: profileData?.lastName || '',
      email: profileData?.email || '',
      phoneNumber: profileData?.phoneNumber || '',
      bio: profileData?.bio || '',
      profession: profileData?.profession || '',
      website: profileData?.website || '',
      linkedin: profileData?.linkedin || '',
      dateOfBirth: profileData?.dateOfBirth || '',
      gender: profileData?.gender || undefined,
      location: {
        district: profileData?.location?.district || '',
        city: profileData?.location?.city || '',
        country: profileData?.location?.country || 'Uganda',
      },
      preferences: {
        language: profileData?.preferredLanguage || 'en',
        timezone: profileData?.timezone || 'Africa/Nairobi',
      },
    },
    mode: 'onChange',
  });

  const watchedValues = watch();

  // Initialize editing mode
  useEffect(() => {
    if (mode === 'edit' && !isEditing) {
      dispatch(startEditing());
    }
  }, [mode, isEditing, dispatch]);

  // Reset form when profile data changes
  useEffect(() => {
    if (profileData) {
      reset({
        firstName: profileData.firstName || '',
        lastName: profileData.lastName || '',
        email: profileData.email || '',
        phoneNumber: profileData.phoneNumber || '',
        bio: profileData.bio || '',
        profession: profileData.profession || '',
        website: profileData.website || '',
        linkedin: profileData.linkedin || '',
        dateOfBirth: profileData.dateOfBirth || '',
        gender: profileData.gender || undefined,
        location: {
          district: profileData.location?.district || '',
          city: profileData.location?.city || '',
          country: profileData.location?.country || 'Uganda',
        },
        preferences: {
          language: profileData.preferredLanguage || 'en',
          timezone: profileData.timezone || 'Africa/Nairobi',
        },
      });
    }
  }, [profileData, reset]);

  // Real-time validation feedback
  const getValidationState = useCallback((fieldName: string) => {
    if (errors[fieldName as keyof ProfileFormData]) {
      return 'invalid';
    }
    if (isDirty && !errors[fieldName as keyof ProfileFormData]) {
      return 'valid';
    }
    return 'idle';
  }, [errors, isDirty]);

  const handleFormSubmit = useCallback(async (data: ProfileFormData) => {
    setIsSubmitting(true);
    try {
      // Create optimistic update
      dispatch(setOptimisticUpdate(true));

      // Update profile in store
      const updateData = {
        ...data,
        id: profileData?.id || '',
        isVerified: profileData?.isVerified || false,
        verificationScore: profileData?.verificationScore || 0,
        createdAt: profileData?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Dispatch update action
      dispatch(updateProfileField({ field: 'firstName', value: data.firstName }));
      dispatch(updateProfileField({ field: 'lastName', value: data.lastName }));

      // Call custom submit handler if provided
      if (onSubmit) {
        await onSubmit(data);
      }

      // Show success notification
      dispatch(addNotification({
        type: 'success',
        title: 'Profile Updated',
        message: 'Your profile has been updated successfully.',
      }));

      // Stop editing mode
      dispatch(stopEditing());

    } catch (error) {
      console.error('Profile update failed:', error);
      dispatch(addNotification({
        type: 'error',
        title: 'Update Failed',
        message: 'Failed to update profile. Please try again.',
      }));
    } finally {
      setIsSubmitting(false);
      dispatch(setOptimisticUpdate(false));
    }
  }, [dispatch, profileData, onSubmit]);

  const handleCancel = useCallback(() => {
    reset();
    dispatch(stopEditing());
    if (onCancel) {
      onCancel();
    }
  }, [reset, dispatch, onCancel]);

  const handleAvatarChange = useCallback((files: File[] | null) => {
    if (files && files.length > 0) {
      setAvatarFile(files[0]);
    }
  }, []);

  if (compact) {
    return (
      <form onSubmit={handleSubmit(handleFormSubmit)} className={className}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Controller
            name="firstName"
            control={control}
            render={({ field }) => (
              <AdvancedInput
                {...field}
                label="First Name"
                required
                disabled={mode === 'view'}
                validationState={getValidationState('firstName')}
                error={errors.firstName?.message}
              />
            )}
          />
          <Controller
            name="lastName"
            control={control}
            render={({ field }) => (
              <AdvancedInput
                {...field}
                label="Last Name"
                required
                disabled={mode === 'view'}
                validationState={getValidationState('lastName')}
                error={errors.lastName?.message}
              />
            )}
          />
        </div>
        
        <div className="mt-4 flex justify-end space-x-3">
          {showCancelButton && mode !== 'view' && (
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
          )}
          {showSaveButton && mode !== 'view' && (
            <button
              type="submit"
              disabled={isSubmitting || isSaving || !isValid}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Save
            </button>
          )}
        </div>
      </form>
    );
  }

  return (
    <div className={className}>
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* Avatar Section */}
        <div className="flex items-center space-x-6">
          <div className="flex-shrink-0">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                {profileData?.avatar ? (
                  <img
                    src={profileData.avatar}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-12 h-12 text-gray-400" />
                )}
              </div>
              {mode !== 'view' && (
                <button
                  type="button"
                  className="absolute bottom-0 right-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700"
                  aria-label="Change avatar"
                >
                  <Camera className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
          
          {mode !== 'view' && (
            <div className="flex-1">
              <FileUpload
                label="Change Avatar"
                description="Upload a new profile picture (max 5MB, JPG/PNG)"
                accept="image/jpeg,image/png,image/webp"
                maxSizePerFile={5 * 1024 * 1024}
                onChange={handleAvatarChange}
                variant="compact"
              />
            </div>
          )}
        </div>

        {/* Basic Information */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
          
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Controller
              name="firstName"
              control={control}
              render={({ field }) => (
                <AdvancedInput
                  {...field}
                  label="First Name"
                  required
                  disabled={mode === 'view'}
                  validationState={getValidationState('firstName')}
                  error={errors.firstName?.message}
                  success={!errors.firstName && isDirty ? 'Looks good!' : undefined}
                  leftIcon={<User className="w-4 h-4" />}
                />
              )}
            />
            
            <Controller
              name="lastName"
              control={control}
              render={({ field }) => (
                <AdvancedInput
                  {...field}
                  label="Last Name"
                  required
                  disabled={mode === 'view'}
                  validationState={getValidationState('lastName')}
                  error={errors.lastName?.message}
                  success={!errors.lastName && isDirty ? 'Looks good!' : undefined}
                />
              )}
            />
            
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <AdvancedInput
                  {...field}
                  type="email"
                  label="Email Address"
                  required
                  disabled={mode === 'view'}
                  validationState={getValidationState('email')}
                  error={errors.email?.message}
                  leftIcon={<Mail className="w-4 h-4" />}
                />
              )}
            />
            
            <Controller
              name="phoneNumber"
              control={control}
              render={({ field }) => (
                <AdvancedInput
                  {...field}
                  type="tel"
                  label="Phone Number"
                  placeholder="+256 700 000 000"
                  disabled={mode === 'view'}
                  validationState={getValidationState('phoneNumber')}
                  error={errors.phoneNumber?.message}
                  leftIcon={<Phone className="w-4 h-4" />}
                />
              )}
            />
            
            <div className="sm:col-span-2">
              <Controller
                name="bio"
                control={control}
                render={({ field }) => (
                  <AdvancedInput
                    {...field}
                    label="Bio"
                    placeholder="Tell us about yourself..."
                    disabled={mode === 'view'}
                    validationState={getValidationState('bio')}
                    error={errors.bio?.message}
                    helperText={`${field.value?.length || 0}/500 characters`}
                  />
                )}
              />
            </div>
          </div>
        </div>

        {/* Location Information */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Location</h3>
          
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Controller
              name="location.district"
              control={control}
              render={({ field }) => (
                <AdvancedInput
                  {...field}
                  label="District"
                  required
                  disabled={mode === 'view'}
                  validationState={getValidationState('location.district')}
                  error={errors.location?.district?.message as string}
                  leftIcon={<MapPin className="w-4 h-4" />}
                />
              )}
            />
            
            <Controller
              name="location.city"
              control={control}
              render={({ field }) => (
                <AdvancedInput
                  {...field}
                  label="City"
                  required
                  disabled={mode === 'view'}
                  validationState={getValidationState('location.city')}
                  error={errors.location?.city?.message as string}
                />
              )}
            />
          </div>
        </div>

        {/* Professional Information */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Professional Information</h3>
          
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Controller
              name="profession"
              control={control}
              render={({ field }) => (
                <AdvancedInput
                  {...field}
                  label="Profession"
                  placeholder="e.g., Software Engineer, Teacher"
                  disabled={mode === 'view'}
                  validationState={getValidationState('profession')}
                  error={errors.profession?.message}
                />
              )}
            />
            
            <Controller
              name="website"
              control={control}
              render={({ field }) => (
                <AdvancedInput
                  {...field}
                  type="url"
                  label="Website"
                  placeholder="https://example.com"
                  disabled={mode === 'view'}
                  validationState={getValidationState('website')}
                  error={errors.website?.message}
                  leftIcon={<Globe className="w-4 h-4" />}
                />
              )}
            />
            
            <Controller
              name="linkedin"
              control={control}
              render={({ field }) => (
                <AdvancedInput
                  {...field}
                  type="url"
                  label="LinkedIn Profile"
                  placeholder="https://linkedin.com/in/username"
                  disabled={mode === 'view'}
                  validationState={getValidationState('linkedin')}
                  error={errors.linkedin?.message}
                />
              )}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
          {showCancelButton && mode !== 'view' && (
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              disabled={isSubmitting}
            >
              Cancel
            </button>
          )}
          
          {showSaveButton && mode !== 'view' && (
            <button
              type="submit"
              disabled={isSubmitting || isSaving || !isValid}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {isSubmitting || isSaving ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Save Changes
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default ProfileForm;