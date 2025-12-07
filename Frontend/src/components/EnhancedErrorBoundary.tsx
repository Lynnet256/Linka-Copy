/**
 * Enhanced Error Boundary Component
 * Provides comprehensive error handling with fallbacks, recovery options, and reporting
 */

import React, { Component, ReactNode, ErrorInfo } from 'react';
import { AlertTriangle, RefreshCw, Home, Bug, ArrowLeft } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  enableRecovery?: boolean;
  enableReporting?: boolean;
  level?: 'page' | 'component' | 'critical';
  context?: Record<string, any>;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string;
  retryCount: number;
  showDetails: boolean;
}

export class EnhancedErrorBoundary extends Component<Props, State> {
  private retryTimeoutId: NodeJS.Timeout | null = null;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
      retryCount: 0,
      showDetails: false,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // Update state so the next render will show the fallback UI
    return {
      hasError: true,
      error,
      errorId: `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Log error for debugging
    console.group('🚨 Error Boundary Caught Error');
    console.error('Error:', error);
    console.error('Error Info:', errorInfo);
    console.error('Error ID:', this.state.errorId);
    console.groupEnd();

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Report error to monitoring service if enabled
    if (this.props.enableReporting !== false) {
      this.reportError(error, errorInfo);
    }

    // Auto-retry for non-critical errors after a delay
    if (this.props.level !== 'critical' && this.state.retryCount < 3) {
      this.retryTimeoutId = setTimeout(() => {
        this.handleRetry();
      }, 2000 * (this.state.retryCount + 1)); // Exponential backoff
    }
  }

  componentWillUnmount() {
    if (this.retryTimeoutId) {
      clearTimeout(this.retryTimeoutId);
    }
  }

  reportError = (error: Error, errorInfo: ErrorInfo) => {
    const errorReport = {
      errorId: this.state.errorId,
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      level: this.props.level || 'component',
      context: this.props.context,
      userAgent: navigator.userAgent,
      url: window.location.href,
      retryCount: this.state.retryCount,
    };

    // In a real app, send this to your error reporting service
    console.log('📊 Error Report:', errorReport);
    
    // Example: Send to monitoring service
    // errorReportingService.report(errorReport);
  };

  handleRetry = () => {
    this.setState(prevState => ({
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: prevState.retryCount + 1,
    }));
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  handleGoBack = () => {
    window.history.back();
  };

  handleReload = () => {
    window.location.reload();
  };

  toggleDetails = () => {
    this.setState(prev => ({ showDetails: !prev.showDetails }));
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI based on level
      switch (this.props.level) {
        case 'critical':
          return <CriticalErrorView state={this.state} onRetry={this.handleRetry} onGoHome={this.handleGoHome} onReload={this.handleReload} onToggleDetails={this.toggleDetails} />;
        case 'page':
          return <PageErrorView state={this.state} onRetry={this.handleRetry} onGoHome={this.handleGoHome} onGoBack={this.handleGoBack} onToggleDetails={this.toggleDetails} />;
        default:
          return <ComponentErrorView state={this.state} onRetry={this.handleRetry} onToggleDetails={this.toggleDetails} />;
      }
    }

    return this.props.children;
  }
}

// Critical Error View (app-level failures)
const CriticalErrorView: React.FC<{
  state: State;
  onRetry: () => void;
  onGoHome: () => void;
  onReload: () => void;
  onToggleDetails: () => void;
}> = ({ state, onRetry, onGoHome, onReload, onToggleDetails }) => (
  <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
    <div className="sm:mx-auto sm:w-full sm:max-w-md">
      <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
        <div className="text-center">
          <AlertTriangle className="mx-auto h-16 w-16 text-red-500" />
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Something went wrong</h1>
          <p className="mt-2 text-sm text-gray-600">
            We're sorry, but something unexpected happened. This might be a temporary issue.
          </p>
          
          {state.retryCount > 0 && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-sm text-yellow-800">
                Retry attempt: {state.retryCount}/3
              </p>
            </div>
          )}
        </div>

        <div className="mt-8 space-y-4">
          <button
            onClick={onRetry}
            disabled={state.retryCount >= 3}
            className="w-full flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </button>

          <button
            onClick={onReload}
            className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Reload Page
          </button>

          <button
            onClick={onGoHome}
            className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Home className="w-4 h-4 mr-2" />
            Go Home
          </button>
        </div>

        <ErrorDetails state={state} onToggleDetails={onToggleDetails} />
      </div>
    </div>
  </div>
);

// Page Error View (page-level failures)
const PageErrorView: React.FC<{
  state: State;
  onRetry: () => void;
  onGoHome: () => void;
  onGoBack: () => void;
  onToggleDetails: () => void;
}> = ({ state, onRetry, onGoHome, onGoBack, onToggleDetails }) => (
  <div className="min-h-[400px] flex items-center justify-center p-8">
    <div className="text-center max-w-md">
      <AlertTriangle className="mx-auto h-12 w-12 text-orange-500" />
      <h2 className="mt-4 text-xl font-semibold text-gray-900">Page Error</h2>
      <p className="mt-2 text-sm text-gray-600">
        We couldn't load this page. Please try again or go back.
      </p>

      <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
        <button
          onClick={onRetry}
          disabled={state.retryCount >= 3}
          className="flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Retry
        </button>
        
        <button
          onClick={onGoBack}
          className="flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Go Back
        </button>
        
        <button
          onClick={onGoHome}
          className="flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
        >
          <Home className="w-4 h-4 mr-2" />
          Home
        </button>
      </div>

      <ErrorDetails state={state} onToggleDetails={onToggleDetails} />
    </div>
  </div>
);

// Component Error View (component-level failures)
const ComponentErrorView: React.FC<{
  state: State;
  onRetry: () => void;
  onToggleDetails: () => void;
}> = ({ state, onRetry, onToggleDetails }) => (
  <div className="p-4 border border-red-200 rounded-lg bg-red-50">
    <div className="flex items-start">
      <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
      <div className="flex-1">
        <h3 className="text-sm font-medium text-red-800">Component Error</h3>
        <p className="mt-1 text-sm text-red-700">
          This component encountered an error and couldn't render properly.
        </p>
        
        <div className="mt-3 flex items-center gap-3">
          <button
            onClick={onRetry}
            disabled={state.retryCount >= 3}
            className="text-xs px-3 py-1 bg-red-100 text-red-800 rounded hover:bg-red-200 disabled:opacity-50"
          >
            <RefreshCw className="w-3 h-3 mr-1 inline" />
            Retry
          </button>
          
          <button
            onClick={onToggleDetails}
            className="text-xs px-3 py-1 bg-gray-100 text-gray-800 rounded hover:bg-gray-200"
          >
            <Bug className="w-3 h-3 mr-1 inline" />
            Details
          </button>
        </div>

        <ErrorDetails state={state} onToggleDetails={onToggleDetails} />
      </div>
    </div>
  </div>
);

// Error Details Component
const ErrorDetails: React.FC<{
  state: State;
  onToggleDetails: () => void;
}> = ({ state, onToggleDetails }) => {
  if (!state.showDetails) return null;

  return (
    <div className="mt-4 p-4 bg-gray-50 border rounded-md">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium text-gray-900">Error Details</h4>
        <button
          onClick={onToggleDetails}
          className="text-xs text-gray-500 hover:text-gray-700"
        >
          Hide
        </button>
      </div>
      
      <div className="space-y-2 text-xs text-gray-600">
        <div>
          <strong>Error ID:</strong> {state.errorId}
        </div>
        <div>
          <strong>Message:</strong> {state.error?.message}
        </div>
        {state.error?.stack && (
          <div>
            <strong>Stack:</strong>
            <pre className="mt-1 p-2 bg-white rounded border overflow-x-auto text-xs">
              {state.error.stack}
            </pre>
          </div>
        )}
        {state.errorInfo?.componentStack && (
          <div>
            <strong>Component Stack:</strong>
            <pre className="mt-1 p-2 bg-white rounded border overflow-x-auto text-xs">
              {state.errorInfo.componentStack}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnhancedErrorBoundary;