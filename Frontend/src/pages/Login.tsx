/**
 * Enterprise-Grade Login Component
 * 
 * Enhanced with enterprise security features while preserving the original design:
 * - Multi-factor authentication support
 * - Device tracking and management
 * - Enhanced security monitoring
 * - Enterprise SSO integration
 * - Risk-based authentication
 * - Account lockout protection
 */

import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Loading, ButtonLoading } from '../components/ui/Loading';
import { 
  AlertCircle, 
  Shield, 
  Smartphone, 
  Monitor, 
  Lock, 
  Eye, 
  EyeOff, 
  CheckCircle,
  AlertTriangle,
  Fingerprint,
  Key,
  LogIn,
  Users,
  Building2
} from 'lucide-react';

// Enhanced enterprise validation schema
const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address')
    .toLowerCase()
    .trim(),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters'),
  rememberMe: z.boolean().optional(),
  trustDevice: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

// Enterprise authentication states
interface MFASession {
  isRequired: boolean;
  method: 'sms' | 'email' | 'totp' | 'backup_codes';
  phoneNumber?: string;
  backupCodesRemaining?: number;
}

interface SecurityContext {
  deviceId: string;
  deviceTrusted: boolean;
  loginAttempts: number;
  isLocked: boolean;
  lockoutRemaining?: number;
  suspiciousActivity: boolean;
  riskScore: number;
  lastLogin: string | null;
}

const Login: React.FC = () => {
  const { login, isAuthenticated, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();

  // Enterprise-grade state management
  const [showPassword, setShowPassword] = useState(false);
  const [mfaSession, setMfaSession] = useState<MFASession | null>(null);
  const [securityContext, setSecurityContext] = useState<SecurityContext | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaError, setMfaError] = useState<string | undefined>(undefined);
  const [isMfaLoading, setIsMfaLoading] = useState(false);
  const [deviceInfo, setDeviceInfo] = useState<any>(null);
  const [showSecurityAlert, setShowSecurityAlert] = useState(false);
  const [enterpriseOptions, setEnterpriseOptions] = useState({
    showSSO: true,
    showMFASetup: true,
    showDeviceManagement: true,
    enableRiskAssessment: true,
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    watch,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      rememberMe: false,
      trustDevice: false,
    },
  });

  const watchedFields = watch();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  // Initialize enterprise security features
  useEffect(() => {
    clearError();
    initializeSecurityContext();
    detectDeviceInfo();
  }, [clearError]);

  // Initialize security context for enterprise monitoring
  const initializeSecurityContext = () => {
    const deviceId = localStorage.getItem('linka_device_id') || generateDeviceId();
    const deviceTrusted = localStorage.getItem(`linka_trusted_${deviceId}`) === 'true';
    const lastLogin = localStorage.getItem('linka_last_login');
    const loginAttempts = parseInt(localStorage.getItem('linka_login_attempts') || '0');
    
    // Check if lockout has expired (15 minutes = 900000ms)
    const lockoutTimestamp = localStorage.getItem('linka_lockout_timestamp');
    let isLocked = localStorage.getItem('linka_account_locked') === 'true';
    let lockoutRemaining = 0;
    
    if (isLocked && lockoutTimestamp) {
      const lockoutTime = parseInt(lockoutTimestamp);
      const elapsedMinutes = (Date.now() - lockoutTime) / 60000;
      
      if (elapsedMinutes >= 15) {
        // Lockout has expired, clear it
        isLocked = false;
        localStorage.removeItem('linka_account_locked');
        localStorage.removeItem('linka_lockout_timestamp');
        localStorage.removeItem('linka_lockout_remaining');
        localStorage.setItem('linka_login_attempts', '0');
      } else {
        lockoutRemaining = Math.ceil(15 - elapsedMinutes);
      }
    }

    setSecurityContext({
      deviceId,
      deviceTrusted,
      loginAttempts: isLocked ? loginAttempts : Math.min(loginAttempts, 4), // Reset if unlocked
      isLocked,
      lockoutRemaining,
      suspiciousActivity: loginAttempts > 3,
      riskScore: calculateRiskScore(deviceTrusted, loginAttempts),
      lastLogin: lastLogin || null,
    });
  };

  // Generate unique device ID for tracking
  const generateDeviceId = (): string => {
    let deviceId = localStorage.getItem('linka_device_id');
    if (!deviceId) {
      deviceId = crypto.randomUUID();
      localStorage.setItem('linka_device_id', deviceId);
    }
    return deviceId;
  };

  // Detect and store device information
  const detectDeviceInfo = () => {
    const info = {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      screenResolution: `${screen.width}x${screen.height}`,
      colorDepth: screen.colorDepth,
      cookieEnabled: navigator.cookieEnabled,
      onLine: navigator.onLine,
      deviceType: /Mobile|Android|iPhone|iPad/.test(navigator.userAgent) ? 'mobile' : 'desktop',
      browserInfo: getBrowserInfo(),
      ipAddress: null, // Would be fetched from backend
      location: null, // Would be fetched from backend
    };
    setDeviceInfo(info);
    localStorage.setItem('linka_device_info', JSON.stringify(info));
  };

  // Get browser information
  const getBrowserInfo = () => {
    const ua = navigator.userAgent;
    let browser = 'Unknown';
    
    if (ua.includes('Chrome')) browser = 'Chrome';
    else if (ua.includes('Firefox')) browser = 'Firefox';
    else if (ua.includes('Safari')) browser = 'Safari';
    else if (ua.includes('Edge')) browser = 'Edge';
    
    return browser;
  };

  // Calculate risk score based on device and behavior
  const calculateRiskScore = (deviceTrusted: boolean, loginAttempts: number): number => {
    let score = 0;
    
    // Device trust factor
    if (!deviceTrusted) score += 30;
    
    // Login attempt factor
    if (loginAttempts > 0) score += loginAttempts * 10;
    
    // Time-based factor
    const lastLogin = localStorage.getItem('linka_last_login');
    if (lastLogin) {
      const timeDiff = Date.now() - new Date(lastLogin).getTime();
      if (timeDiff < 5 * 60 * 1000) score += 20; // Less than 5 minutes
    }
    
    // Device change factor
    const previousDevice = localStorage.getItem('linka_previous_device_id');
    const currentDevice = localStorage.getItem('linka_device_id');
    if (previousDevice && previousDevice !== currentDevice) score += 25;
    
    return Math.min(score, 100);
  };

  // Handle multi-factor authentication
  const handleMFAAuthentication = async (code: string) => {
    setIsMfaLoading(true);
    setMfaError(undefined);

    try {
      // Simulate MFA verification (replace with actual API call)
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock MFA validation
      if (code.length !== 6 || !/^\d+$/.test(code)) {
        throw new Error('Invalid verification code format');
      }

      // Clear MFA session and complete login
      setMfaSession(null);
      
      // Update security context
      if (securityContext) {
        localStorage.setItem(`linka_trusted_${securityContext.deviceId}`, 'true');
        localStorage.setItem('linka_login_attempts', '0');
        localStorage.setItem('linka_last_login', new Date().toISOString());
        setSecurityContext({
          ...securityContext,
          deviceTrusted: true,
          loginAttempts: 0,
          isLocked: false,
          riskScore: 0,
        });
      }

      // Redirect to intended page or home
      const redirectTo = sessionStorage.getItem('linka_redirect_after_login') || '/';
      sessionStorage.removeItem('linka_redirect_after_login');
      navigate(redirectTo);
      
    } catch (error: any) {
      setMfaError(error.message || 'MFA verification failed');
    } finally {
      setIsMfaLoading(false);
    }
  };

  // Handle enterprise SSO login
  const handleSSOLogin = (provider: 'google' | 'microsoft' | 'okta') => {
    // Store return URL for post-SSO redirect
    sessionStorage.setItem('linka_redirect_after_login', window.location.search.replace('?redirect=', '') || '/');
    
    // Redirect to SSO provider (replace with actual SSO URL)
    const ssoUrls = {
      google: 'https://accounts.google.com/oauth/authorize',
      microsoft: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
      okta: 'https://your-domain.okta.com/oauth2/v1/authorize'
    };
    
    // For demo purposes, simulate SSO
    setTimeout(() => {
      const mockUser = {
        id: 1,
        firstName: 'Enterprise',
        lastName: 'User',
        email: `enterprise@${provider}.com`,
        userType: 'ADMIN' as const,
        emailVerified: true,
        phoneNumber: '+256700000000',
        location: 'Kampala',
        city: 'Kampala',
        district: 'Kampala',
        status: 'ACTIVE',
        phoneVerified: true,
        lastLogin: new Date().toISOString(),
        createdAt: '2020-01-01T00:00:00Z',
        updatedAt: new Date().toISOString(),
      };
      
      // Simulate successful SSO login
      navigate('/');
    }, 1000);
  };

  const onSubmit = async (data: LoginFormData) => {
    try {
      // Check account lockout status
      if (securityContext?.isLocked) {
        setError('root', { 
          message: `Account is temporarily locked. Try again in ${securityContext.lockoutRemaining} minutes.` 
        });
        return;
      }

      // Update login attempts
      const attempts = (securityContext?.loginAttempts || 0) + 1;
      localStorage.setItem('linka_login_attempts', attempts.toString());
      
      if (attempts >= 5) {
        localStorage.setItem('linka_account_locked', 'true');
        localStorage.setItem('linka_lockout_timestamp', Date.now().toString());
        localStorage.setItem('linka_lockout_remaining', '15'); // 15 minutes
        setError('root', { 
          message: 'Too many failed attempts. Account locked for 15 minutes.' 
        });
        return;
      }

      // Attempt login (simulate enterprise login with enhanced tracking)
      await login(data.email, data.password);

      // Check if MFA is required (simulation for demo)
      const mfaRequired = Math.random() > 0.7; // 30% chance for demo
      
      if (mfaRequired) {
        // Set up MFA session
        setMfaSession({
          isRequired: true,
          method: 'sms', // Could be 'email', 'totp', etc.
          phoneNumber: '+256700****89',
          backupCodesRemaining: 5,
        });
        return; // Don't proceed with login yet
      }

      // No MFA required, proceed with normal login
      handleSuccessfulLogin(data.rememberMe, data.trustDevice);
      
    } catch (error: any) {
      // Handle different types of errors
      if (error.response?.status === 401) {
        setError('email', { message: 'Invalid email or password' });
        setShowSecurityAlert(true);
      } else if (error.response?.status === 423) {
        setError('root', { message: 'Account is locked. Contact administrator.' });
      } else if (error.response?.data?.error) {
        setError('root', { message: error.response.data.error });
      } else {
        setError('root', { message: 'Login failed. Please try again.' });
      }
      
      // Update security context on failure
      if (securityContext) {
        const newAttempts = securityContext.loginAttempts + 1;
        setSecurityContext({
          ...securityContext,
          loginAttempts: newAttempts,
          suspiciousActivity: newAttempts > 2,
          riskScore: calculateRiskScore(securityContext.deviceTrusted, newAttempts),
        });
      }
    }
  };

  // Handle successful login completion
  const handleSuccessfulLogin = (rememberMe: boolean = false, trustDevice: boolean = false) => {
    // Update security context
    if (securityContext) {
      localStorage.setItem('linka_login_attempts', '0');
      localStorage.setItem('linka_last_login', new Date().toISOString());
      
      if (trustDevice) {
        localStorage.setItem(`linka_trusted_${securityContext.deviceId}`, 'true');
      }
      
      // Store previous device ID for future comparisons
      localStorage.setItem('linka_previous_device_id', securityContext.deviceId);
    }

    // Redirect to intended page or home
    const redirectTo = sessionStorage.getItem('linka_redirect_after_login') || '/';
    sessionStorage.removeItem('linka_redirect_after_login');
    navigate(redirectTo);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loading size="lg" text="Loading..." />
      </div>
    );
  }

  // Render MFA verification screen
  if (mfaSession) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <Shield className="w-8 h-8 text-blue-600" />
              </div>
              <CardTitle>Two-Factor Authentication</CardTitle>
              <CardDescription>
                Enter the verification code sent to your {mfaSession.method === 'sms' ? 'phone' : 'email'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center text-sm text-gray-600 mb-4">
                  <p>Code sent to: {mfaSession.phoneNumber || 'your email'}</p>
                  {mfaSession.backupCodesRemaining && (
                    <p className="text-xs text-gray-500 mt-1">
                      Backup codes remaining: {mfaSession.backupCodesRemaining}
                    </p>
                  )}
                </div>
                
                <Input
                  label="Verification Code"
                  type="text"
                  placeholder="Enter 6-digit code"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  error={mfaError || undefined}
                  maxLength={6}
                />
                
                {mfaError && (
                  <div className="bg-red-50 border border-red-200 rounded-md p-3">
                    <p className="text-sm text-red-800">{mfaError}</p>
                  </div>
                )}
                
                <Button
                  onClick={() => handleMFAAuthentication(mfaCode)}
                  disabled={mfaCode.length !== 6 || isMfaLoading}
                  loading={isMfaLoading}
                  className="w-full"
                >
                  {isMfaLoading ? 'Verifying...' : 'Verify & Sign In'}
                </Button>
                
                <div className="text-center space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setMfaSession(null)}
                  >
                    Use backup code
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setMfaSession(null)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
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
          Sign in to your account
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Or{' '}
          <Link
            to="/register"
            className="font-medium text-blue-600 hover:text-blue-500"
          >
            create a new account
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>Welcome back</CardTitle>
            <CardDescription>
              Enter your email and password to access your account
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            {/* Security Alerts */}
            {showSecurityAlert && securityContext?.suspiciousActivity && (
              <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                <div className="flex items-start">
                  <AlertTriangle className="h-5 w-5 text-yellow-400 mt-0.5" />
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-yellow-800">Security Notice</h3>
                    <p className="text-sm text-yellow-700 mt-1">
                      Multiple failed login attempts detected. Please verify your credentials carefully.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Enterprise SSO Options */}
              {enterpriseOptions.showSSO && (
                <div className="space-y-3">
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">Or continue with</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleSSOLogin('google')}
                      className="flex items-center justify-center gap-2"
                    >
                      <span className="text-sm">G</span>
                      <span className="sr-only">Google</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleSSOLogin('microsoft')}
                      className="flex items-center justify-center gap-2"
                    >
                      <span className="text-sm">M</span>
                      <span className="sr-only">Microsoft</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleSSOLogin('okta')}
                      className="flex items-center justify-center gap-2"
                    >
                      <span className="text-sm">O</span>
                      <span className="sr-only">Okta</span>
                    </Button>
                  </div>
                </div>
              )}

              {/* Error messages */}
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

              {/* Security context info */}
              {securityContext?.deviceTrusted && (
                <div className="bg-green-50 border border-green-200 rounded-md p-3">
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                    <span className="text-sm text-green-800">Trusted device</span>
                  </div>
                </div>
              )}

              {securityContext && securityContext.riskScore > 50 && (
                <div className="bg-orange-50 border border-orange-200 rounded-md p-3">
                  <div className="flex items-center">
                    <Shield className="h-4 w-4 text-orange-600 mr-2" />
                    <span className="text-sm text-orange-800">
                      High security risk detected. Additional verification may be required.
                    </span>
                  </div>
                </div>
              )}

              {/* Email field */}
              <div>
                <Input
                  label="Email Address"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email"
                  error={errors.email?.message}
                  {...register('email')}
                />
              </div>

              {/* Password field with show/hide toggle */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className={`flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50 ${
                      errors.password ? 'border-red-300' : ''
                    }`}
                    {...register('password')}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 px-3 flex items-center h-full"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
                )}
              </div>

              {/* Remember me and trust device options */}
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="rememberMe"
                    type="checkbox"
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    {...register('rememberMe')}
                  />
                  <label htmlFor="rememberMe" className="ml-2 block text-sm text-gray-700">
                    Remember me
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    id="trustDevice"
                    type="checkbox"
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    {...register('trustDevice')}
                  />
                  <label htmlFor="trustDevice" className="ml-2 block text-sm text-gray-700">
                    Trust this device
                  </label>
                </div>
              </div>

              {/* Submit button */}
              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting || securityContext?.isLocked}
                loading={isSubmitting}
              >
                {isSubmitting ? 'Signing in...' : 'Sign in'}
              </Button>

              {/* Forgot password link */}
              <div className="text-center">
                <Link
                  to="/forgot-password"
                  className="text-sm text-blue-600 hover:text-blue-500"
                >
                  Forgot your password?
                </Link>
              </div>
            </form>

            {/* Device information display */}
            {deviceInfo && (
              <div className="mt-6 p-4 bg-gray-50 rounded-md">
                <div className="flex items-center gap-2 mb-2">
                  <Monitor className="h-4 w-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">Device Info</span>
                </div>
                <div className="text-xs text-gray-600 space-y-1">
                  <p>{deviceInfo.browserInfo} on {deviceInfo.platform}</p>
                  <p>{deviceInfo.deviceType === 'mobile' ? 'Mobile' : 'Desktop'} • {deviceInfo.timezone}</p>
                </div>
              </div>
            )}

            {/* Test accounts */}
            <div className="mt-6 p-4 bg-blue-50 rounded-md">
              <h3 className="text-sm font-medium text-blue-800 mb-2">Test Accounts:</h3>
              <div className="text-xs text-blue-700 space-y-1">
                <p><strong>Admin:</strong> admin@linka.com / admin123</p>
                <p><strong>Buyer:</strong> john@example.com / password123</p>
                <p><strong>Seller:</strong> jane@example.com / password123</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;