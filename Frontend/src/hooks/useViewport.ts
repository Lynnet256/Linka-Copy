/**
 * Viewport Hook for Responsive Design
 * Provides viewport dimensions and breakpoints
 */

import { useState, useEffect } from 'react';

interface Viewport {
  width: number;
  height: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isLargeDesktop: boolean;
  breakpoint: 'mobile' | 'tablet' | 'desktop' | 'large-desktop';
}

const BREAKPOINTS = {
  mobile: 768,
  tablet: 1024,
  desktop: 1440,
  largeDesktop: 1920,
};

export const useViewport = (): Viewport => {
  const [viewport, setViewport] = useState<Viewport>(() => {
    if (typeof window === 'undefined') {
      return {
        width: 0,
        height: 0,
        isMobile: false,
        isTablet: false,
        isDesktop: false,
        isLargeDesktop: false,
        breakpoint: 'mobile',
      };
    }

    const width = window.innerWidth;
    const height = window.innerHeight;

    return {
      width,
      height,
      isMobile: width < BREAKPOINTS.mobile,
      isTablet: width >= BREAKPOINTS.mobile && width < BREAKPOINTS.tablet,
      isDesktop: width >= BREAKPOINTS.tablet && width < BREAKPOINTS.desktop,
      isLargeDesktop: width >= BREAKPOINTS.largeDesktop,
      breakpoint: width < BREAKPOINTS.mobile 
        ? 'mobile' 
        : width < BREAKPOINTS.tablet 
        ? 'tablet' 
        : width < BREAKPOINTS.desktop 
        ? 'desktop' 
        : 'large-desktop',
    };
  });

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;

      setViewport({
        width,
        height,
        isMobile: width < BREAKPOINTS.mobile,
        isTablet: width >= BREAKPOINTS.mobile && width < BREAKPOINTS.tablet,
        isDesktop: width >= BREAKPOINTS.tablet && width < BREAKPOINTS.desktop,
        isLargeDesktop: width >= BREAKPOINTS.largeDesktop,
        breakpoint: width < BREAKPOINTS.mobile 
          ? 'mobile' 
          : width < BREAKPOINTS.tablet 
          ? 'tablet' 
          : width < BREAKPOINTS.desktop 
          ? 'desktop' 
          : 'large-desktop',
      });
    };

    // Add event listener
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return viewport;
};

export default useViewport;