import { Component, ReactNode } from 'react';
import { RefreshCw, AlertTriangle, Home, User } from 'lucide-react';
import { Button } from './ui/Button';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: any) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: any;
  retryCount: number;
}

export class NavigationErrorBoundary extends Component<Props, State> {
  private maxRetries = 3;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    this.setState({
      errorInfo
    });

    // Log error for monitoring
    console.error('Navigation Error Boundary caught an error:', error, errorInfo);

    // Call optional error handler
    this.props.onError?.(error, errorInfo);

    // Report to error monitoring service in production
    if (import.meta.env.PROD) {
      // Report to error monitoring service
      this.reportError(error, errorInfo);
    }
  }

  private reportError = (error: Error, errorInfo: any) => {
    // In production, this would send to an error monitoring service
    const errorReport = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href
    };

    console.warn('Error reported:', errorReport);
  };

  private handleRetry = () => {
    const { retryCount } = this.state;
    
    if (retryCount < this.maxRetries) {
      this.setState(prevState => ({
        hasError: false,
        error: null,
        errorInfo: null,
        retryCount: prevState.retryCount + 1
      }));
    } else {
      // Max retries reached, reload page
      window.location.reload();
    }
  };

  private handleGoHome = () => {
    window.location.href = '/app/home';
  };

  private handleGoToLogin = () => {
    window.location.href = '/app/login';
  };

  private getErrorMessage = (error: Error): string => {
    if (error.message.includes('Loading')) {
      return 'Unable to load content. This might be due to network issues or server problems.';
    }
    if (error.message.includes('Authentication')) {
      return 'Authentication failed. Please try logging in again.';
    }
    if (error.message.includes('Network')) {
      return 'Network connection issue. Please check your internet connection.';
    }
    return 'An unexpected error occurred while navigating. Please try again.';
  };

  private getErrorIcon = (error: Error): ReactNode => {
    if (error.message.includes('Authentication')) {
      return <User className="w-16 h-16 text-red-500" />;
    }
    return <AlertTriangle className="w-16 h-16 text-red-500" />;
  };

  public render() {
    if (this.state.hasError && this.state.error) {
      // If custom fallback is provided, use it
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const { error, retryCount } = this.state;
      const errorMessage = this.getErrorMessage(error);
      const canRetry = retryCount < this.maxRetries;

      return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
          <div className="sm:mx-auto sm:w-full sm:max-w-md">
            <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
              <div className="text-center">
                {this.getErrorIcon(error)}
                
                <h3 className="mt-4 text-lg font-medium text-gray-900">
                  Navigation Error
                </h3>
                
                <p className="mt-2 text-sm text-gray-500 max-w-sm mx-auto">
                  {errorMessage}
                </p>

                {import.meta.env.DEV && error.stack && (
                  <details className="mt-4 text-left">
                    <summary className="cursor-pointer text-sm text-gray-400 hover:text-gray-600">
                      Technical Details (Development)
                    </summary>
                    <pre className="mt-2 text-xs text-red-600 overflow-auto max-h-32 bg-red-50 p-2 rounded">
                      {error.stack}
                    </pre>
                  </details>
                )}

                <div className="mt-6 space-y-3">
                  {canRetry && (
                    <Button
                      onClick={this.handleRetry}
                      className="w-full flex items-center justify-center space-x-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Try Again ({this.maxRetries - retryCount} attempts left)</span>
                    </Button>
                  )}
                  
                  <div className="flex space-x-3">
                    <Button
                      onClick={this.handleGoHome}
                      variant="outline"
                      className="flex-1 flex items-center justify-center space-x-2"
                    >
                      <Home className="w-4 h-4" />
                      <span>Go Home</span>
                    </Button>
                    
                    <Button
                      onClick={this.handleGoToLogin}
                      variant="outline"
                      className="flex-1 flex items-center justify-center space-x-2"
                    >
                      <User className="w-4 h-4" />
                      <span>Login</span>
                    </Button>
                  </div>
                </div>

                {retryCount >= this.maxRetries && (
                  <p className="mt-4 text-xs text-gray-400">
                    Maximum retries reached. The page will reload when you refresh.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default NavigationErrorBoundary;