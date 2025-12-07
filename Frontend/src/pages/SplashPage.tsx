import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useAnimation, useReducedMotion } from 'framer-motion';
import { createPortal } from 'react-dom';

// Types and Interfaces
interface SplashPageProps {
  duration?: number;
  onLoadingComplete?: () => void;
  onError?: (error: Error) => void;
  enableProgress?: boolean;
  showProgressBar?: boolean;
  redirectTo?: string;
  loadingMessage?: string;
  errorMessage?: string;
  className?: string;
  enableKeyboardNavigation?: boolean;
  preloadAssets?: boolean;
}

interface LoadingState {
  phase: 'initializing' | 'loading' | 'complete' | 'error';
  progress: number;
  currentTask: string;
  error?: string;
}

interface LoadingTask {
  id: string;
  name: string;
  duration: number;
  weight: number; // How much it contributes to overall progress
}

// Loading tasks simulation
const LOADING_TASKS: LoadingTask[] = [
  { id: 'auth', name: 'Authenticating...', duration: 800, weight: 0.2 },
  { id: 'data', name: 'Loading data...', duration: 1200, weight: 0.3 },
  { id: 'assets', name: 'Loading assets...', duration: 600, weight: 0.2 },
  { id: 'cache', name: 'Optimizing cache...', duration: 400, weight: 0.15 },
  { id: 'complete', name: 'Ready!', duration: 300, weight: 0.15 },
];

// Error Boundary Component
class SplashPageErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ComponentType<{ error: Error; retry: () => void }> },
  { hasError: boolean; error?: Error }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('SplashPage Error Boundary caught an error:', error, errorInfo);
  }

  retry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback;
      return <FallbackComponent error={this.state.error} retry={this.retry} />;
    }

    return this.props.children;
  }
}

// Default Error Fallback Component
const DefaultErrorFallback: React.FC<{ error: Error; retry: () => void }> = ({ error, retry }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    className="fixed inset-0 bg-gradient-to-br from-red-900 to-red-700 flex items-center justify-center p-4"
  >
    <div className="bg-white rounded-lg p-8 max-w-md w-full text-center shadow-2xl">
      <div className="text-red-500 mb-4">
        <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">Loading Error</h2>
      <p className="text-gray-600 mb-6">
        {error.message || 'Something went wrong while loading the application.'}
      </p>
      <button
        onClick={retry}
        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        aria-label="Retry loading"
      >
        Try Again
      </button>
    </div>
  </motion.div>
);

// Utility Functions
const easeOutCubic = [0.33, 1, 0.68, 1];

const useMediaQuery = (query: string): boolean => {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    const listener = () => setMatches(media.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [matches, query]);

  return matches;
};

const useLoadingProgress = (tasks: LoadingTask[], enabled: boolean = true) => {
  const [state, setState] = useState<LoadingState>({
    phase: 'initializing',
    progress: 0,
    currentTask: '',
  });

  const simulateLoading = useCallback(async () => {
    if (!enabled) return;

    setState(prev => ({ ...prev, phase: 'loading' }));

    let totalProgress = 0;
    
    for (const task of tasks) {
      setState(prev => ({ 
        ...prev, 
        currentTask: task.name,
        progress: totalProgress 
      }));

      // Simulate async operation with realistic timing
      await new Promise(resolve => {
        const startTime = Date.now();
        const updateProgress = () => {
          const elapsed = Date.now() - startTime;
          const taskProgress = Math.min(elapsed / task.duration, 1);
          const overallProgress = totalProgress + (taskProgress * task.weight);
          
          setState(prev => ({ 
            ...prev, 
            progress: Math.min(overallProgress, 0.95) 
          }));

          if (taskProgress < 1) {
            requestAnimationFrame(updateProgress);
          } else {
            resolve(undefined);
          }
        };
        updateProgress();
      });

      totalProgress += task.weight;
    }

    setState(prev => ({ 
      ...prev, 
      phase: 'complete',
      progress: 1,
      currentTask: 'Complete!'
    }));

  }, [tasks, enabled]);

  return { state, simulateLoading };
};

// Main Logo Component
const AnimatedLogo: React.FC<{ size?: number; animated?: boolean }> = ({ 
  size = 320, 
  animated = true 
}) => {
  const controls = useAnimation();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (animated && !shouldReduceMotion) {
      controls.start({
        scale: [0.8, 1.05, 1],
        rotate: [0, 5, -5, 0],
        transition: {
          duration: 2,
          ease: easeOutCubic,
          repeat: Infinity,
          repeatType: "reverse" as const,
          repeatDelay: 1,
        }
      });
    }
  }, [controls, animated, shouldReduceMotion]);

  const logoSize = shouldReduceMotion ? size * 0.8 : size;

  return (
    <motion.div
      className="relative"
      style={{ width: logoSize, height: logoSize }}
      animate={controls}
      whileHover={!shouldReduceMotion ? { scale: 1.1 } : {}}
      whileTap={!shouldReduceMotion ? { scale: 0.95 } : {}}
    >
      {/* Main Logo Container */}
      <div 
        className="w-full h-full rounded-3xl flex items-center justify-center relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #4b0e1e 0%, #6c1f2f 100%)',
          boxShadow: '0 15px 40px rgba(0, 0, 0, 0.4)',
        }}
      >
        {/* Animated Background Pattern */}
        <motion.div
          className="absolute inset-0 opacity-20"
          style={{
            background: `radial-gradient(circle at 30% 30%, rgba(249, 168, 37, 0.3) 0%, transparent 50%),
                        radial-gradient(circle at 70% 70%, rgba(255, 111, 0, 0.3) 0%, transparent 50%)`,
          }}
          animate={{
            background: [
              `radial-gradient(circle at 20% 20%, rgba(249, 168, 37, 0.4) 0%, transparent 50%),
               radial-gradient(circle at 80% 80%, rgba(255, 111, 0, 0.4) 0%, transparent 50%)`,
              `radial-gradient(circle at 80% 20%, rgba(249, 168, 37, 0.4) 0%, transparent 50%),
               radial-gradient(circle at 20% 80%, rgba(255, 111, 0, 0.4) 0%, transparent 50%)`,
            ],
          }}
          transition={{ duration: 4, repeat: Infinity, repeatType: "reverse" }}
        />

        {/* Link Shape */}
        <motion.div
          className="absolute"
          style={{
            width: logoSize * 0.75,
            height: logoSize * 0.75,
            borderRadius: '50px',
            background: 'linear-gradient(135deg, #f9a825, #ff6f00)',
            transform: 'rotate(45deg)',
          }}
          animate={!shouldReduceMotion ? {
            rotate: [45, 45.5, 44.5, 45],
            scale: [1, 1.02, 0.98, 1],
          } : {}}
          transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }}
        />

        {/* Link Overlay */}
        <div
          className="absolute"
          style={{
            width: logoSize * 0.44,
            height: logoSize * 0.44,
            borderRadius: '35px',
            background: 'white',
            transform: 'rotate(-45deg)',
          }}
        />

        {/* Logo Text */}
        <motion.div
          className="absolute text-4xl font-bold z-10"
          style={{
            color: '#4b0e1e',
            fontSize: shouldReduceMotion ? '32px' : '42px',
            letterSpacing: '-2px',
          }}
          animate={!shouldReduceMotion ? {
            textShadow: [
              '0 0 8px rgba(75, 14, 30, 0.4)',
              '0 0 20px rgba(75, 14, 30, 0.7)',
              '0 0 8px rgba(75, 14, 30, 0.4)',
            ],
          } : {}}
          transition={{ duration: 2, repeat: Infinity }}
        >
          LinkA
        </motion.div>
      </div>
    </motion.div>
  );
};

// Progress Bar Component
const ProgressBar: React.FC<{ progress: number; showPercentage?: boolean }> = ({ 
  progress, 
  showPercentage = true 
}) => {
  return (
    <div className="w-full max-w-xs mx-auto">
      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
        <motion.div
          className="bg-gradient-to-r from-yellow-500 to-orange-500 h-2 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(progress * 100, 100)}%` }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        />
      </div>
      {showPercentage && (
        <motion.p
          className="text-white text-sm text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          key={Math.round(progress * 100)}
        >
          {Math.round(progress * 100)}%
        </motion.p>
      )}
    </div>
  );
};

// Loading Text Component
const LoadingText: React.FC<{ text: string; isVisible: boolean }> = ({ text, isVisible }) => (
  <AnimatePresence mode="wait">
    {isVisible && (
      <motion.p
        key={text}
        className="text-white text-lg mt-4 text-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
      >
        {text}
      </motion.p>
    )}
  </AnimatePresence>
);

// Main SplashPage Component
const SplashPage: React.FC<SplashPageProps> = ({
  duration = 4000,
  onLoadingComplete,
  onError,
  enableProgress = true,
  showProgressBar = true,
  redirectTo = '/app/home',
  loadingMessage = 'Loading...',
  errorMessage = 'Failed to load application',
  className = '',
  enableKeyboardNavigation = true,
  preloadAssets = true,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isVisible, setIsVisible] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Media queries for responsive design
  const isMobile = useMediaQuery('(max-width: 768px)');
  const isTablet = useMediaQuery('(max-width: 1024px) and (min-width: 769px)');
  const isDesktop = useMediaQuery('(min-width: 1025px)');

  // Loading progress management
  const { state: loadingState, simulateLoading } = useLoadingProgress(LOADING_TASKS, enableProgress);

  // Keyboard navigation
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enableKeyboardNavigation) return;

    switch (event.key) {
      case 'Escape':
        // Allow users to skip splash screen
        handleSkip();
        break;
      case 'Enter':
      case ' ':
        if (loadingState.phase === 'error') {
          handleRetry();
        }
        break;
    }
  }, [enableKeyboardNavigation, loadingState.phase]);

  // Skip loading function
  const handleSkip = useCallback(() => {
    if (loadingState.phase !== 'loading') {
      setIsVisible(false);
      setTimeout(() => {
        navigate(redirectTo);
        onLoadingComplete?.();
      }, 300);
    }
  }, [loadingState.phase, navigate, redirectTo, onLoadingComplete]);

  // Retry loading function
  const handleRetry = useCallback(() => {
    setIsVisible(false);
    setTimeout(() => {
      window.location.reload();
    }, 300);
  }, []);

  // Initialize loading
  useEffect(() => {
    if (!hasStarted) {
      setHasStarted(true);
      simulateLoading();
    }
  }, [hasStarted, simulateLoading]);

  // Navigation after loading complete
  useEffect(() => {
    if (loadingState.phase === 'complete') {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => {
          navigate(redirectTo);
          onLoadingComplete?.();
        }, 300);
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [loadingState.phase, duration, navigate, redirectTo, onLoadingComplete]);

  // Error handling
  useEffect(() => {
    if (loadingState.phase === 'error') {
      const error = new Error(loadingState.error || errorMessage);
      onError?.(error);
    }
  }, [loadingState.phase, loadingState.error, errorMessage, onError]);

  // Keyboard event listeners
  useEffect(() => {
    if (enableKeyboardNavigation) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [handleKeyDown, enableKeyboardNavigation]);

  // Focus management for accessibility
  useEffect(() => {
    if (containerRef.current && isVisible) {
      containerRef.current.focus();
    }
  }, [isVisible]);

  // Preload critical assets
  useEffect(() => {
    if (preloadAssets) {
      // Preload critical fonts and images
      const criticalAssets = [
        '/fonts/main-font.woff2',
        '/images/logo.png',
      ];

      criticalAssets.forEach(asset => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = asset;
        link.as = asset.includes('.woff2') ? 'font' : 'image';
        document.head.appendChild(link);
      });

      return () => {
        // Cleanup preloaded assets
        criticalAssets.forEach(asset => {
          const links = document.querySelectorAll(`link[href="${asset}"]`);
          links.forEach(link => link.remove());
        });
      };
    }
  }, [preloadAssets]);

  // Memoized background gradient
  const backgroundGradient = useMemo(() => 
    `linear-gradient(135deg, 
      ${loadingState.phase === 'complete' ? '#10b981' : '#4b0e1e'} 0%, 
      ${loadingState.phase === 'complete' ? '#059669' : '#6c1f2f'} 100%)`,
    [loadingState.phase]
  );

  // Memoized logo size based on device
  const logoSize = useMemo(() => {
    if (isMobile) return 200;
    if (isTablet) return 280;
    return 320;
  }, [isMobile, isTablet]);

  // Don't render if not visible
  if (!isVisible) {
    return null;
  }

  return createPortal(
    <SplashPageErrorBoundary>
      <motion.div
        ref={containerRef}
        className={`fixed inset-0 flex items-center justify-center p-4 ${className}`}
        style={{ background: backgroundGradient }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
        role="application"
        aria-label="LinkA Application Loading Screen"
        tabIndex={-1}
      >
        <div className="flex flex-col items-center justify-center max-w-lg w-full">
          {/* Logo */}
          <AnimatedLogo 
            size={logoSize} 
            animated={loadingState.phase !== 'complete'} 
          />

          {/* Loading Progress */}
          {enableProgress && (
            <div className="mt-8 w-full">
              <ProgressBar 
                progress={loadingState.progress} 
                showPercentage={true}
              />
              <LoadingText 
                text={loadingState.currentTask || loadingMessage}
                isVisible={loadingState.phase === 'loading'}
              />
            </div>
          )}

          {/* Skip Button */}
          {loadingState.phase !== 'loading' && (
            <motion.button
              className="mt-8 text-white/80 hover:text-white text-sm underline"
              onClick={handleSkip}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              aria-label="Skip splash screen and go to main application"
            >
              Skip to App
            </motion.button>
          )}

          {/* Accessibility Instructions */}
          {enableKeyboardNavigation && (
            <div className="sr-only" aria-live="polite">
              Press Escape to skip the splash screen. Press Enter to retry if an error occurs.
            </div>
          )}

          {/* Loading Phase Indicator */}
          <motion.div
            className="sr-only"
            aria-live="polite"
            key={loadingState.phase}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {loadingState.phase === 'loading' && `Loading: ${loadingState.currentTask}`}
            {loadingState.phase === 'complete' && 'Loading complete'}
            {loadingState.phase === 'error' && `Error: ${loadingState.error}`}
          </motion.div>
        </div>

        {/* Background Animation Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-white/10 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -100, 0],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>
      </motion.div>
    </SplashPageErrorBoundary>,
    document.body
  );
};

export default SplashPage;

// Export types for external use
export type { SplashPageProps, LoadingState, LoadingTask };