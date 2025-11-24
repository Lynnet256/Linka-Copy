import React from 'react';
import { Loader2, RefreshCw, AlertCircle } from 'lucide-react';

interface EnhancedLoadingProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'spinner' | 'pulse' | 'dots' | 'skeleton';
  text?: string;
  error?: string;
  onRetry?: () => void;
  showRetry?: boolean;
  className?: string;
  fullScreen?: boolean;
}

export const EnhancedLoading: React.FC<EnhancedLoadingProps> = ({
  size = 'md',
  variant = 'spinner',
  text,
  error,
  onRetry,
  showRetry = false,
  className = '',
  fullScreen = false
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12'
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  };

  const containerClasses = fullScreen 
    ? 'fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center'
    : 'flex items-center justify-center';

  const contentClasses = fullScreen 
    ? 'text-center'
    : `flex flex-col items-center justify-center ${className}`;

  // Error state
  if (error) {
    return (
      <div className={`${containerClasses} ${className}`}>
        <div className={`${contentClasses} p-6`}>
          <AlertCircle className={`${sizeClasses[size]} text-red-500 mx-auto mb-4`} />
          <p className={`${textSizeClasses[size]} text-red-600 mb-4 max-w-md text-center`}>
            {error}
          </p>
          {showRetry && onRetry && (
            <button
              onClick={onRetry}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Try Again</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // Loading states
  const LoadingSpinner = () => (
    <Loader2 className={`${sizeClasses[size]} animate-spin text-blue-600`} />
  );

  const LoadingPulse = () => (
    <div className={`${sizeClasses[size]} bg-blue-600 rounded-full animate-pulse`} />
  );

  const LoadingDots = () => (
    <div className="flex space-x-1">
      <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
      <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
      <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
    </div>
  );

  const LoadingSkeleton = () => (
    <div className="animate-pulse">
      <div className="space-y-4">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-200 rounded w-1/2" />
        <div className="h-4 bg-gray-200 rounded w-5/6" />
      </div>
    </div>
  );

  const renderLoadingContent = () => {
    switch (variant) {
      case 'spinner':
        return <LoadingSpinner />;
      case 'pulse':
        return <LoadingPulse />;
      case 'dots':
        return <LoadingDots />;
      case 'skeleton':
        return <LoadingSkeleton />;
      default:
        return <LoadingSpinner />;
    }
  };

  return (
    <div className={`${containerClasses} ${className}`}>
      <div className={contentClasses}>
        {renderLoadingContent()}
        {text && (
          <p className={`${textSizeClasses[size]} text-gray-600 mt-4 text-center max-w-md`}>
            {text}
          </p>
        )}
      </div>
    </div>
  );
};

// Specialized loading components
export const NavigationLoading: React.FC<{ message?: string }> = ({ 
  message = 'Loading...' 
}) => (
  <EnhancedLoading 
    size="md" 
    variant="spinner" 
    text={message}
    fullScreen 
  />
);

export const CategoryLoading: React.FC<{ message?: string }> = ({ 
  message = 'Loading categories...' 
}) => (
  <EnhancedLoading 
    size="lg" 
    variant="pulse" 
    text={message}
  />
);

export const SearchLoading: React.FC<{ message?: string }> = ({ 
  message = 'Searching...' 
}) => (
  <EnhancedLoading 
    size="md" 
    variant="dots" 
    text={message}
  />
);

export const ProfileLoading: React.FC<{ message?: string }> = ({ 
  message = 'Loading profile...' 
}) => (
  <EnhancedLoading 
    size="lg" 
    variant="skeleton" 
    text={message}
  />
);

export default EnhancedLoading;