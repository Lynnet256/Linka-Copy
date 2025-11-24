import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Loading, ButtonLoading } from '../components/ui/Loading';
import { AlertCircle } from 'lucide-react';
import { isValidUgandaPhone } from '../lib/utils';

// Validation schema
const registerSchema = z.object({
  firstName: z
    .string()
    .min(1, 'First name is required')
    .min(2, 'First name must be at least 2 characters'),
  lastName: z
    .string()
    .min(1, 'Last name is required')
    .min(2, 'Last name must be at least 2 characters'),
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
  confirmPassword: z
    .string()
    .min(1, 'Please confirm your password'),
  phoneNumber: z
    .string()
    .min(1, 'Phone number is required')
    .refine(isValidUgandaPhone, 'Please enter a valid Uganda phone number (e.g., +256700000000 or 0700000000)'),
  userType: z.enum(['BUYER', 'SELLER', 'BOTH'], {
    errorMap: () => ({ message: 'Please select a user type' }),
  }),
  country: z
    .string()
    .min(1, 'Country is required'),
  preferredLanguage: z
    .string()
    .min(1, 'Preferred language is required'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type RegisterFormData = z.infer<typeof registerSchema>;

const Register: React.FC = () => {
  const { register: registerUser, isAuthenticated, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    watch,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      country: 'Uganda',
      preferredLanguage: 'en',
    },
  });

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  // Clear errors when component mounts
  useEffect(() => {
    clearError();
  }, [clearError]);

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const { confirmPassword, ...registerData } = data;
      await registerUser(registerData);
      navigate('/'); // Redirect to home page after successful registration
    } catch (error: any) {
      // Handle different types of errors
      if (error.response?.status === 400) {
        if (error.response.data.error.includes('email')) {
          setError('email', { message: 'Email already exists' });
        } else {
          setError('root', { message: error.response.data.error });
        }
      } else if (error.response?.data?.error) {
        setError('root', { message: error.response.data.error });
      } else {
        setError('root', { message: 'Registration failed. Please try again.' });
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loading size="lg" text="Loading..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link to="/" className="flex justify-center">
          <h1 className="text-3xl font-bold text-blue-600">LinkA</h1>
        </Link>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Create your account
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Or{' '}
          <Link
            to="/login"
            className="font-medium text-blue-600 hover:text-blue-500"
          >
            sign in to your existing account
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>Join LinkA</CardTitle>
            <CardDescription>
              Create your account to start buying and selling on Uganda's leading marketplace
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Error message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <div className="flex">
                    <AlertCircle className="h-5 w-5 text-red-400" />
                    <div className="ml-3">
                      <p className="text-sm text-red-800">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Root form error */}
              {errors.root && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <div className="flex">
                    <AlertCircle className="h-5 w-5 text-red-400" />
                    <div className="ml-3">
                      <p className="text-sm text-red-800">{errors.root.message}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Name fields */}
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  type="text"
                  placeholder="John"
                  error={errors.firstName?.message}
                  {...register('firstName')}
                />
                <Input
                  label="Last Name"
                  type="text"
                  placeholder="Doe"
                  error={errors.lastName?.message}
                  {...register('lastName')}
                />
              </div>

              {/* Email field */}
              <Input
                label="Email Address"
                type="email"
                autoComplete="email"
                placeholder="john@example.com"
                error={errors.email?.message}
                {...register('email')}
              />

              {/* Phone field */}
              <Input
                label="Phone Number"
                type="tel"
                placeholder="+256700000000 or 0700000000"
                helperText="Enter a valid Uganda phone number"
                error={errors.phoneNumber?.message}
                {...register('phoneNumber')}
              />

              {/* Password fields */}
              <Input
                label="Password"
                type="password"
                autoComplete="new-password"
                placeholder="Enter a secure password"
                error={errors.password?.message}
                {...register('password')}
              />
              
              <Input
                label="Confirm Password"
                type="password"
                autoComplete="new-password"
                placeholder="Confirm your password"
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />

              {/* User type field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  I want to
                </label>
                <select
                  className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  {...register('userType')}
                >
                  <option value="">Select user type</option>
                  <option value="BUYER">Buy items</option>
                  <option value="SELLER">Sell items</option>
                  <option value="BOTH">Buy and sell</option>
                </select>
                {errors.userType && (
                  <p className="mt-1 text-sm text-red-600">{errors.userType.message}</p>
                )}
              </div>

              {/* Country field */}
              <Input
                label="Country"
                type="text"
                placeholder="Uganda"
                error={errors.country?.message}
                {...register('country')}
              />

              {/* Preferred language field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Preferred Language
                </label>
                <select
                  className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  {...register('preferredLanguage')}
                >
                  <option value="en">English</option>
                  <option value="lg">Luganda</option>
                </select>
                {errors.preferredLanguage && (
                  <p className="mt-1 text-sm text-red-600">{errors.preferredLanguage.message}</p>
                )}
              </div>

              {/* Submit button */}
              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting}
                loading={isSubmitting}
              >
                {isSubmitting ? 'Creating account...' : 'Create account'}
              </Button>
            </form>

            {/* Terms and conditions */}
            <p className="mt-6 text-center text-xs text-gray-600">
              By creating an account, you agree to our{' '}
              <Link to="/terms" className="text-blue-600 hover:text-blue-500">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link to="/privacy" className="text-blue-600 hover:text-blue-500">
                Privacy Policy
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Register;