import { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export interface UseSplashPageOptions {
  duration?: number;
  redirectTo?: string;
  enableProgress?: boolean;
  enableKeyboardNavigation?: boolean;
  preloadAssets?: boolean;
  onLoadingComplete?: () => void;
  onError?: (error: Error) => void;
}

export interface UseSplashPageReturn {
  // State
  isVisible: boolean;
  progress: number;
  currentTask: string;
  phase: 'initializing' | 'loading' | 'complete' | 'error';
  
  // Actions
  startLoading: () => void;
  skipLoading: () => void;
  retryLoading: () => void;
  reset: () => void;
  
  // Computed
  canSkip: boolean;
  hasError: boolean;
  error?: string;
}

const DEFAULT_OPTIONS: Required<UseSplashPageOptions> = {
  duration: 4000,
  redirectTo: '/app/home',
  enableProgress: true,
  enableKeyboardNavigation: true,
  preloadAssets: true,
  onLoadingComplete: () => {},
  onError: (error: Error) => {
    console.error('SplashPage Error:', error);
  },
};

export const useSplashPage = (options: UseSplashPageOptions = {}): UseSplashPageReturn => {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  
  // State
  const [isVisible, setIsVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentTask, setCurrentTask] = useState('');
  const [phase, setPhase] = useState<'initializing' | 'loading' | 'complete' | 'error'>('initializing');
  const [error, setError] = useState<string>();
  
  const navigate = useNavigate();
  const location = useLocation();
  const loadingRef = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout>();

  // Loading tasks simulation
  const loadingTasks = [
    { id: 'auth', name: 'Authenticating...', duration: 800, weight: 0.2 },
    { id: 'data', name: 'Loading data...', duration: 1200, weight: 0.3 },
    { id: 'assets', name: 'Loading assets...', duration: 600, weight: 0.2 },
    { id: 'cache', name: 'Optimizing cache...', duration: 400, weight: 0.15 },
    { id: 'complete', name: 'Ready!', duration: 300, weight: 0.15 },
  ];

  // Start loading process
  const startLoading = useCallback(async () => {
    if (loadingRef.current) return;
    
    loadingRef.current = true;
    setPhase('loading');
    setError(undefined);

    try {
      let totalProgress = 0;
      
      for (const task of loadingTasks) {
        setCurrentTask(task.name);
        
        await new Promise<void>((resolve, reject) => {
          const startTime = Date.now();
          let animationFrame: number;
          
          const updateProgress = () => {
            const elapsed = Date.now() - startTime;
            const taskProgress = Math.min(elapsed / task.duration, 1);
            const overallProgress = totalProgress + (taskProgress * task.weight);
            
            setProgress(Math.min(overallProgress, 0.95));
            
            // Simulate potential errors (5% chance)
            if (Math.random() < 0.05 && task.id !== 'complete') {
              reject(new Error(`Failed to ${task.name.toLowerCase()}`));
              return;
            }
            
            if (taskProgress < 1) {
              animationFrame = requestAnimationFrame(updateProgress);
            } else {
              resolve();
            }
          };
          
          updateProgress();
          
          // Cleanup function
          return () => {
            if (animationFrame) {
              cancelAnimationFrame(animationFrame);
            }
          };
        });
        
        totalProgress += task.weight;
      }
      
      setProgress(1);
      setCurrentTask('Complete!');
      setPhase('complete');
      
      // Navigate after a brief delay
      timeoutRef.current = setTimeout(() => {
        setIsVisible(false);
        timeoutRef.current = setTimeout(() => {
          navigate(opts.redirectTo);
          opts.onLoadingComplete();
        }, 300);
      }, opts.duration);
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      setPhase('error');
      opts.onError(new Error(errorMessage));
    } finally {
      loadingRef.current = false;
    }
  }, [navigate, opts]);

  // Skip loading
  const skipLoading = useCallback(() => {
    if (phase !== 'loading') {
      setIsVisible(false);
      timeoutRef.current = setTimeout(() => {
        navigate(opts.redirectTo);
        opts.onLoadingComplete();
      }, 300);
    }
  }, [phase, navigate, opts]);

  // Retry loading
  const retryLoading = useCallback(() => {
    reset();
    startLoading();
  }, [startLoading]);

  // Reset state
  const reset = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    setIsVisible(true);
    setProgress(0);
    setCurrentTask('');
    setPhase('initializing');
    setError(undefined);
    loadingRef.current = false;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Computed values
  const canSkip = phase !== 'loading';
  const hasError = phase === 'error';

  return {
    // State
    isVisible,
    progress,
    currentTask,
    phase,
    error,
    
    // Actions
    startLoading,
    skipLoading,
    retryLoading,
    reset,
    
    // Computed
    canSkip,
    hasError,
  };
};