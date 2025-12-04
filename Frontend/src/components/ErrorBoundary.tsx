import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  enableLogging?: boolean;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorId?: string;
}

// Error boundary component for handling React errors
class ErrorBoundary extends Component<Props, State> {
  private retryTimeoutId: NodeJS.Timeout | null = null;

  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI
    return {
      hasError: true,
      error,
      errorId: Date.now().toString(36) + Math.random().toString(36).substr(2),
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const { onError, enableLogging = true } = this.props;

    // Suppress development-specific errors that are expected
    if (import.meta.env.DEV) {
      const shouldSuppress = 
        error.message.includes('WebSocket') ||
        error.message.includes('ws://localhost:24678') ||
        error.message.includes('Receiving end does not exist') ||
        error.message.includes('Could not establish connection') ||
        error.message.includes('ServiceWorker') ||
        error.message.includes('SW registered') ||
        error.message.includes('installHook') ||
        error.message.includes('React Router Future Flag') ||
        error.message.includes('future') ||
        error.message.includes('v7_startTransition') ||
        error.message.includes('v7_relativeSplatPath');

      if (shouldSuppress) {
        return; // Silently suppress development-specific errors
      }
    }

    // Call custom error handler if provided
    if (onError) {
      onError(error, errorInfo);
    }

    // Log error in development and production
    if (enableLogging) {
      this.logError(error, errorInfo);
    }
  }

  private logError = (error: Error, errorInfo: ErrorInfo) => {
    const timestamp = new Date().toISOString();
    const errorLog = {
      timestamp,
      errorId: this.state.errorId,
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      userAgent: navigator.userAgent,
      url: window.location.href,
      user: this.getUserInfo(),
    };

    // Log to console in development
    if (import.meta.env.DEV) {
      console.group('🚨 Error Boundary Caught Error');
      console.error('Error:', error);
      console.error('Error Info:', errorInfo);
      console.error('Full Log:', errorLog);
      console.groupEnd();
    }

    // In production, you would send this to your error tracking service
    // Example: Sentry, LogRocket, Bugsnag, etc.
    if (import.meta.env.PROD) {
      // Send to error tracking service
      this.sendToErrorTracking(errorLog);
    }

    // Store error in localStorage for debugging (development only)
    if (import.meta.env.DEV) {
      this.storeErrorForDebugging(errorLog);
    }
  };

  private getUserInfo = () => {
    try {
      const user = localStorage.getItem('linka_user_data');
      if (user) {
        return JSON.parse(user);
      }
    } catch {
      // Ignore parsing errors
    }
    return null;
  };

  private storeErrorForDebugging = (errorLog: any) => {
    try {
      const existingErrors = JSON.parse(localStorage.getItem('linka_error_logs') || '[]');
      existingErrors.push(errorLog);
      
      // Keep only last 10 errors to prevent storage bloat
      const trimmedErrors = existingErrors.slice(-10);
      localStorage.setItem('linka_error_logs', JSON.stringify(trimmedErrors));
    } catch {
      // Ignore storage errors
    }
  };

  private sendToErrorTracking = (errorLog: any) => {
    // In a real production app, you would send this to your error tracking service
    // For now, we'll just log it
    console.error('Production Error Log:', errorLog);

    // Example integrations:
    // Sentry.captureException(error, { extra: errorLog });
    // Bugsnag.notify(error, errorLog);
    // LogRocket.log(error, errorLog);
  };

  private handleRetry = () => {
    if (this.retryTimeoutId) {
      clearTimeout(this.retryTimeoutId);
    }

    this.setState({
      hasError: false,
      error: undefined,
      errorId: undefined,
    });
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleReportError = () => {
    if (this.state.error && this.state.errorId) {
      const errorReport = {
        errorId: this.state.errorId,
        message: this.state.error.message,
        stack: this.state.error.stack,
        userAgent: navigator.userAgent,
        url: window.location.href,
        timestamp: new Date().toISOString(),
      };

      // In a real app, this would send to your error reporting system
      if (navigator.share) {
        navigator.share({
          title: 'LinkA Error Report',
          text: `Error ID: ${this.state.errorId}\nMessage: ${this.state.error.message}`,
        }).catch(() => {
          // Fallback to copying to clipboard
          this.copyToClipboard(JSON.stringify(errorReport, null, 2));
        });
      } else {
        this.copyToClipboard(JSON.stringify(errorReport, null, 2));
      }
    }
  };

  private copyToClipboard = (text: string) => {
    try {
      navigator.clipboard.writeText(text).then(() => {
        alert('Error report copied to clipboard. Please share this with support.');
      }).catch(() => {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        alert('Error report copied to clipboard. Please share this with support.');
      });
    } catch {
      alert('Failed to copy error report. Please contact support with the error details.');
    }
  };

  public componentWillUnmount() {
    if (this.retryTimeoutId) {
      clearTimeout(this.retryTimeoutId);
    }
  }

  public render() {
    if (this.state.hasError) {
      // Return custom fallback UI if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
          <div className="sm:mx-auto sm:w-full sm:max-w-md">
            <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
              <div className="text-center">
                {/* Error Icon */}
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                  <svg
                    className="h-6 w-6 text-red-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                    />
                  </svg>
                </div>

                {/* Error Title */}
                <h2 className="mt-4 text-2xl font-bold text-gray-900">
                  Oops! Something went wrong
                </h2>

                {/* Error Description */}
                <p className="mt-2 text-sm text-gray-600">
                  We're sorry, but something unexpected happened. Our team has been notified.
                </p>

                {/* Error ID for Support */}
                {this.state.errorId && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-md">
                    <p className="text-xs text-gray-500">
                      Error ID: <span className="font-mono">{this.state.errorId}</span>
                    </p>
                  </div>
                )}

                {/* Error Details (Development Only) */}
                {import.meta.env.DEV && this.state.error && (
                  <details className="mt-4 text-left">
                    <summary className="text-sm font-medium text-gray-700 cursor-pointer">
                      Error Details (Development)
                    </summary>
                    <div className="mt-2 p-3 bg-red-50 rounded-md overflow-auto">
                      <pre className="text-xs text-red-800 whitespace-pre-wrap">
                        {this.state.error.message}
                        {this.state.error.stack}
                      </pre>
                    </div>
                  </details>
                )}

                {/* Action Buttons */}
                <div className="mt-6 space-y-3">
                  <button
                    onClick={this.handleRetry}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Try Again
                  </button>

                  <button
                    onClick={this.handleReload}
                    className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Reload Page
                  </button>

                  <button
                    onClick={this.handleReportError}
                    className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Report Error
                  </button>
                </div>

                {/* Contact Support */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    Still having issues?{' '}
                    <a
                      href="mailto:support@linka.com"
                      className="font-medium text-blue-600 hover:text-blue-500"
                    >
                      Contact our support team
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Higher-order component for easy usage
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<Props, 'children'>
) {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;

  return WrappedComponent;
}

// Hook for programmatic error handling
export function useErrorHandler() {
  return (error: Error, errorInfo?: string) => {
    console.error('Manual Error Report:', error, errorInfo);
    
    // In production, send to error tracking service
    if (import.meta.env.PROD) {
      // Send to your error tracking service
    }
  };
}

export default ErrorBoundary;