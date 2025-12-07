import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion, cubicBezier } from 'framer-motion';
import { createPortal } from 'react-dom';

interface SplashScreenProps {
  /** Minimum display duration in milliseconds */
  minDuration?: number;
  /** Callback when splash screen is ready to hide */
  onLoadComplete?: () => void;
  /** Custom loading message */
  loadingMessage?: string;
  /** Whether the app has finished loading */
  isAppLoaded?: boolean;
}

/**
 * SplashScreen Component
 * 
 * A full-viewport splash screen that displays on app startup and page reloads.
 * Features:
 * - Full viewport coverage with centered content
 * - React state controlled visibility
 * - Smooth fade transitions
 * - Accessible with proper ARIA labels
 * - Branded consistently with LinkA theme
 * - Proper cleanup on unmount
 */
const SplashScreen: React.FC<SplashScreenProps> = ({
  minDuration = 2000,
  onLoadComplete,
  loadingMessage = 'Loading...',
  isAppLoaded = false,
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [hasMinDurationPassed, setHasMinDurationPassed] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Handle minimum duration timer
  useEffect(() => {
    timerRef.current = setTimeout(() => {
      setHasMinDurationPassed(true);
    }, minDuration);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [minDuration]);

  // Hide splash when both conditions are met
  useEffect(() => {
    if (hasMinDurationPassed && isAppLoaded) {
      setIsVisible(false);
      onLoadComplete?.();
    }
  }, [hasMinDurationPassed, isAppLoaded, onLoadComplete]);

  // Focus management for accessibility
  useEffect(() => {
    if (containerRef.current && isVisible) {
      containerRef.current.focus();
    }
  }, [isVisible]);

  // Handle keyboard events
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape' && hasMinDurationPassed) {
      setIsVisible(false);
      onLoadComplete?.();
    }
  }, [hasMinDurationPassed, onLoadComplete]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Animation variants
  const containerVariants = {
    visible: { opacity: 1 },
    hidden: { 
      opacity: 0,
      transition: { duration: shouldReduceMotion ? 0.1 : 0.5, ease: cubicBezier(0.25, 0.46, 0.45, 0.94) }
    }
  };

  const logoVariants = {
    initial: { scale: 0.8, opacity: 0 },
    visible: { 
      scale: 1, 
      opacity: 1,
      transition: { duration: shouldReduceMotion ? 0.1 : 0.6, ease: cubicBezier(0.33, 1, 0.68, 1) }
    }
  };

  const pulseVariants = {
    pulse: {
      scale: [1, 1.05, 1],
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: cubicBezier(0.42, 0, 0.58, 1)
      }
    }
  };

  const spinnerVariants = {
    spin: {
      rotate: 360,
      transition: {
        duration: 1,
        repeat: Infinity,
        ease: "linear" as const
      }
    }
  };

  if (!isVisible) {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {isVisible && (
        <motion.div
          ref={containerRef}
          className="fixed inset-0 z-[9999] flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, #4b0e1e 0%, #6c1f2f 50%, #4b0e1e 100%)',
          }}
          variants={containerVariants}
          initial="visible"
          animate="visible"
          exit="hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Application loading"
          aria-live="polite"
          tabIndex={-1}
        >
          {/* Background animated elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {!shouldReduceMotion && [...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-white/10 rounded-full"
                style={{
                  left: `${10 + (i * 12)}%`,
                  top: `${20 + (i * 8)}%`,
                }}
                animate={{
                  y: [0, -50, 0],
                  opacity: [0.3, 0.8, 0.3],
                }}
                transition={{
                  duration: 3 + (i * 0.5),
                  repeat: Infinity,
                  delay: i * 0.3,
                }}
              />
            ))}
          </div>

          {/* Main content container */}
          <div className="flex flex-col items-center justify-center px-4">
            {/* Logo container */}
            <motion.div
              variants={logoVariants}
              initial="initial"
              animate="visible"
            >
              <motion.div
                variants={shouldReduceMotion ? {} : pulseVariants}
                animate="pulse"
                className="relative"
              >
                {/* Logo background */}
                <div 
                  className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-3xl flex items-center justify-center relative overflow-hidden"
                  style={{
                    background: 'linear-gradient(135deg, #4b0e1e 0%, #6c1f2f 100%)',
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
                  }}
                >
                  {/* Animated gradient overlay */}
                  <motion.div
                    className="absolute inset-0 opacity-30"
                    style={{
                      background: 'radial-gradient(circle at 30% 30%, rgba(249, 168, 37, 0.4) 0%, transparent 50%)',
                    }}
                    animate={!shouldReduceMotion ? {
                      background: [
                        'radial-gradient(circle at 30% 30%, rgba(249, 168, 37, 0.4) 0%, transparent 50%)',
                        'radial-gradient(circle at 70% 70%, rgba(255, 111, 0, 0.4) 0%, transparent 50%)',
                        'radial-gradient(circle at 30% 30%, rgba(249, 168, 37, 0.4) 0%, transparent 50%)',
                      ],
                    } : {}}
                    transition={{ duration: 4, repeat: Infinity }}
                  />

                  {/* Link shape */}
                  <div
                    className="absolute"
                    style={{
                      width: '75%',
                      height: '75%',
                      borderRadius: '40px',
                      background: 'linear-gradient(135deg, #f9a825, #ff6f00)',
                      transform: 'rotate(45deg)',
                    }}
                  />

                  {/* Inner white shape */}
                  <div
                    className="absolute"
                    style={{
                      width: '44%',
                      height: '44%',
                      borderRadius: '25px',
                      background: 'white',
                      transform: 'rotate(-45deg)',
                    }}
                  />

                  {/* Logo text */}
                  <span 
                    className="relative z-10 text-2xl sm:text-3xl md:text-4xl font-bold"
                    style={{ 
                      color: '#4b0e1e',
                      letterSpacing: '-1px',
                    }}
                  >
                    LinkA
                  </span>
                </div>
              </motion.div>
            </motion.div>

            {/* Loading spinner */}
            <motion.div
              className="mt-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <motion.div
                variants={spinnerVariants}
                animate="spin"
                className="w-8 h-8 border-3 border-white/30 border-t-yellow-500 rounded-full"
                style={{ borderWidth: '3px' }}
              />
            </motion.div>

            {/* Loading message */}
            <motion.p
              className="mt-4 text-white/80 text-sm sm:text-base font-medium"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              {loadingMessage}
            </motion.p>

            {/* Accessibility: Screen reader announcement */}
            <div className="sr-only" aria-live="assertive">
              LinkA application is loading. Please wait.
            </div>
          </div>

          {/* Skip hint for keyboard users */}
          {hasMinDurationPassed && (
            <motion.p
              className="absolute bottom-8 text-white/50 text-xs"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              Press Escape to skip
            </motion.p>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default SplashScreen;

// Hook for managing splash screen state
export const useSplashScreen = (initialVisible: boolean = true) => {
  const [isVisible, setIsVisible] = useState(initialVisible);
  const [isAppLoaded, setIsAppLoaded] = useState(false);

  const hideSplash = useCallback(() => {
    setIsVisible(false);
  }, []);

  const showSplash = useCallback(() => {
    setIsVisible(true);
  }, []);

  const markAppLoaded = useCallback(() => {
    setIsAppLoaded(true);
  }, []);

  return {
    isVisible,
    isAppLoaded,
    hideSplash,
    showSplash,
    markAppLoaded,
  };
};
