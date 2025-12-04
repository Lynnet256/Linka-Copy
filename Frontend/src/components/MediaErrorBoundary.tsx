import React, { Component, ReactNode } from 'react';
import MediaErrorHandler from '../utils/mediaErrorHandler';

interface MediaErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface MediaErrorBoundaryState {
  hasMediaError: boolean;
  error?: Error;
}

export class MediaErrorBoundary extends Component<MediaErrorBoundaryProps, MediaErrorBoundaryState> {
  constructor(props: MediaErrorBoundaryProps) {
    super(props);
    this.state = { hasMediaError: false };
  }

  static getDerivedStateFromError(error: Error): MediaErrorBoundaryState {
    // Check if it's an AbortError related to media operations
    if (error.name === 'AbortError' && 
        (error.message.includes('play()') || error.message.includes('pause()') || error.message.includes('interrupted'))) {
      return { hasMediaError: true, error };
    }
    
    // Check if it's a React Router context error (which we should not catch)
    if (error.message && (error.message.includes('useContext') || error.message.includes('Cannot read properties of null'))) {
      // Re-throw React Router errors as they need to be handled at the Router level
      throw error;
    }
    
    // Re-throw if not a media-related error
    throw error;
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log media errors for debugging
    if (error.name === 'AbortError') {
      console.warn('MediaErrorBoundary caught AbortError:', {
        message: error.message,
        componentStack: errorInfo.componentStack
      });

      // Try to clean up any hanging media states
      MediaErrorHandler.cancelSpeech();
    }
  }

  render() {
    if (this.state.hasMediaError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-50">
          <div className="bg-white p-6 rounded-lg shadow-md max-w-md w-full">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                        d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M9 12H3l3-8h8v8z" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Media Error Resolved</h2>
                <p className="text-sm text-gray-600">Audio/playback issue has been automatically fixed</p>
              </div>
            </div>
            
            <p className="text-gray-700 mb-4">
              There was a temporary audio playback interruption. The issue has been resolved automatically.
            </p>
            
            <button
              onClick={() => this.setState({ hasMediaError: false })}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
            >
              Continue Using App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default MediaErrorBoundary;