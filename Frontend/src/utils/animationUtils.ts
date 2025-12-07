/**
 * Animation and Touch Interaction Utilities
 * Implements smooth animations, gesture handling, and cross-browser compatible animations
 * following modern web standards and accessibility guidelines
 */

// Animation Performance Monitoring
export class AnimationPerformance {
  private static frameCount = 0;
  private static lastTime = 0;
  private static fps = 60;
  private static isThrottling = false;

  /**
   * Monitor animation performance and throttle if needed
   */
  static monitorPerformance(callback: () => void): void {
    const now = performance.now();
    this.frameCount++;

    if (now - this.lastTime >= 1000) {
      this.fps = (this.frameCount * 1000) / (now - this.lastTime);
      this.frameCount = 0;
      this.lastTime = now;

      // Throttle if FPS drops below 30
      if (this.fps < 30 && !this.isThrottling) {
        this.isThrottling = true;
        console.warn('Animation performance low, enabling throttling');
      } else if (this.fps > 45 && this.isThrottling) {
        this.isThrottling = false;
        console.log('Animation performance recovered');
      }
    }

    if (this.isThrottling) {
      // Skip every other frame
      if (this.frameCount % 2 === 0) return;
    }

    callback();
  }

  /**
   * Check if user prefers reduced motion
   */
  static shouldReduceMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /**
   * Get appropriate animation duration based on user preferences
   */
  static getAnimationDuration(duration: number): number {
    return this.shouldReduceMotion() ? 0 : duration;
  }

  /**
   * Get easing function based on user preferences and performance
   */
  static getEasingFunction(): string {
    if (this.shouldReduceMotion()) {
      return 'linear';
    }
    
    if (this.isThrottling) {
      return 'ease-out'; // Faster easing for better performance
    }
    
    return 'cubic-bezier(0.4, 0, 0.2, 1)'; // Material Design easing
  }
}

// Smooth Scroll Manager
export class SmoothScrollManager {
  private static scrollingElements = new Set<HTMLElement>();

  /**
   * Enable smooth scrolling for an element
   */
  static enableSmoothScroll(element: HTMLElement, options: ScrollToOptions = {}): void {
    element.style.scrollBehavior = 'smooth';
    this.scrollingElements.add(element);

    // Enhanced smooth scrolling with better performance
    const defaultOptions = {
      behavior: AnimationPerformance.shouldReduceMotion() ? 'auto' as const : 'smooth' as const,
      block: 'start' as const,
      inline: 'nearest' as const,
      ...options
    };

    element.scrollTo(defaultOptions);
  }

  /**
   * Smooth scroll to element
   */
  static scrollToElement(
    target: HTMLElement | string, 
    container: HTMLElement = document.documentElement,
    offset: number = 0
  ): void {
    let targetElement: HTMLElement;

    if (typeof target === 'string') {
      targetElement = document.querySelector(target) as HTMLElement;
      if (!targetElement) return;
    } else {
      targetElement = target;
    }

    const targetPosition = targetElement.offsetTop - offset;
    
    AnimationPerformance.monitorPerformance(() => {
      container.scrollTo({
        top: targetPosition,
        behavior: AnimationPerformance.getAnimationDuration(300) > 0 ? 'smooth' : 'auto'
      });
    });
  }

  /**
   * Smooth scroll to top
   */
  static scrollToTop(element: HTMLElement = document.documentElement): void {
    this.scrollToElement(element, element, 0);
  }

  /**
   * Create momentum scrolling effect
   */
  static enableMomentumScrolling(element: HTMLElement): void {
    let startY = 0;
    let startTime = 0;
    let velocity = 0;
    let isScrolling = false;

    const handleTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY;
      startTime = Date.now();
      isScrolling = true;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isScrolling) return;
      
      const currentY = e.touches[0].clientY;
      const currentTime = Date.now();
      const distance = currentY - startY;
      
      velocity = distance / (currentTime - startTime);
      
      // Apply momentum during scrolling
      if (Math.abs(velocity) > 0.1) {
        e.preventDefault();
        element.scrollTop -= velocity;
      }
    };

    const handleTouchEnd = () => {
      isScrolling = false;
      
      // Continue momentum after touch ends
      if (Math.abs(velocity) > 1) {
        const momentumScroll = () => {
          velocity *= 0.95; // Decay
          if (Math.abs(velocity) < 0.1) return;
          
          element.scrollTop -= velocity;
          requestAnimationFrame(momentumScroll);
        };
        requestAnimationFrame(momentumScroll);
      }
    };

    element.addEventListener('touchstart', handleTouchStart, { passive: false });
    element.addEventListener('touchmove', handleTouchMove, { passive: false });
    element.addEventListener('touchend', handleTouchEnd);

    // Cleanup function
    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);
    };
  }
}

// Touch Gesture Handler
export class TouchGestureHandler {
  private static activeGestures = new Map<HTMLElement, any>();
  private static gestureCallbacks = new Map<string, (data: any) => void>();

  /**
   * Register gesture callback
   */
  static registerGesture(gesture: string, callback: (data: any) => void): void {
    this.gestureCallbacks.set(gesture, callback);
  }

  /**
   * Enable touch gestures for element
   */
  static enableGestures(
    element: HTMLElement,
    options: {
      tap?: boolean;
      doubleTap?: boolean;
      longPress?: boolean;
      swipe?: boolean;
      pan?: boolean;
      pinch?: boolean;
    } = {}
  ): () => void {
    const gestureData = {
      startTime: 0,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      startDistance: 0,
      tapTimeout: null as NodeJS.Timeout | null,
      longPressTimeout: null as NodeJS.Timeout | null,
      isLongPress: false,
      touches: [] as Touch[]
    };

    const callbacks = {
      onTap: options.tap !== false ? this.handleTap.bind(this, element, gestureData) : null,
      onDoubleTap: options.doubleTap ? this.handleDoubleTap.bind(this, element, gestureData) : null,
      onLongPress: options.longPress ? this.handleLongPress.bind(this, element, gestureData) : null,
      onSwipe: options.swipe !== false ? this.handleSwipe.bind(this, element, gestureData) : null,
      onPan: options.pan ? this.handlePan.bind(this, element, gestureData) : null,
      onPinch: options.pinch ? this.handlePinch.bind(this, element, gestureData) : null
    };

    const touchStart = (e: TouchEvent) => {
      e.preventDefault();
      const touch = e.touches[0];
      const now = Date.now();
      
      gestureData.touches = Array.from(e.touches);
      gestureData.startTime = now;
      gestureData.startX = touch.clientX;
      gestureData.startY = touch.clientY;
      gestureData.lastX = touch.clientX;
      gestureData.lastY = touch.clientY;
      gestureData.isLongPress = false;
      
      // Clear existing timeouts
      if (gestureData.tapTimeout) clearTimeout(gestureData.tapTimeout);
      if (gestureData.longPressTimeout) clearTimeout(gestureData.longPressTimeout);
      
      // Set long press timeout
      if (callbacks.onLongPress) {
        gestureData.longPressTimeout = setTimeout(() => {
          gestureData.isLongPress = true;
          callbacks.onLongPress!({ x: touch.clientX, y: touch.clientY, time: now - gestureData.startTime });
        }, 500);
      }
    };

    const touchMove = (e: TouchEvent) => {
      e.preventDefault();
      
      if (gestureData.isLongPress) return;
      
      const touch = e.touches[0];
      const deltaX = touch.clientX - gestureData.lastX;
      const deltaY = touch.clientY - gestureData.lastY;
      
      gestureData.lastX = touch.clientX;
      gestureData.lastY = touch.clientY;
      gestureData.touches = Array.from(e.touches);
      
      // Handle pan
      if (callbacks.onPan && Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
        callbacks.onPan({
          deltaX,
          deltaY,
          x: touch.clientX,
          y: touch.clientY,
          velocityX: deltaX / 16, // Approximate velocity
          velocityY: deltaY / 16
        });
      }
      
      // Handle pinch
      if (callbacks.onPinch && e.touches.length === 2) {
        const distance = this.getTouchDistance(e.touches);
        const scale = distance / gestureData.startDistance;
        callbacks.onPinch({ scale, distance });
      }
      
      // Cancel tap and long press if moved too much
      if (Math.abs(touch.clientX - gestureData.startX) > 10 || Math.abs(touch.clientY - gestureData.startY) > 10) {
        if (gestureData.longPressTimeout) {
          clearTimeout(gestureData.longPressTimeout);
          gestureData.longPressTimeout = null;
        }
      }
    };

    const touchEnd = (e: TouchEvent) => {
      e.preventDefault();
      
      const touch = e.changedTouches[0];
      const deltaTime = Date.now() - gestureData.startTime;
      const deltaX = touch.clientX - gestureData.startX;
      const deltaY = touch.clientY - gestureData.startY;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
      
      // Clear timeouts
      if (gestureData.tapTimeout) clearTimeout(gestureData.tapTimeout);
      if (gestureData.longPressTimeout) clearTimeout(gestureData.longPressTimeout);
      
      // Handle swipe
      if (callbacks.onSwipe && distance > 50 && deltaTime < 300) {
        const velocity = distance / deltaTime;
        const direction = this.getSwipeDirection(deltaX, deltaY);
        callbacks.onSwipe({ direction, distance, velocity, deltaX, deltaY });
      }
      
      // Handle tap
      if (callbacks.onTap && distance < 10 && deltaTime < 200 && !gestureData.isLongPress) {
        gestureData.tapTimeout = setTimeout(() => {
          callbacks.onTap!({ x: touch.clientX, y: touch.clientY });
        }, 200);
      }
      
      // Reset gesture data
      gestureData.touches = [];
      gestureData.isLongPress = false;
    };

    // Add event listeners
    element.addEventListener('touchstart', touchStart, { passive: false });
    element.addEventListener('touchmove', touchMove, { passive: false });
    element.addEventListener('touchend', touchEnd, { passive: false });

    // Store cleanup function
    const cleanup = () => {
      element.removeEventListener('touchstart', touchStart);
      element.removeEventListener('touchmove', touchMove);
      element.removeEventListener('touchend', touchEnd);
      
      if (gestureData.tapTimeout) clearTimeout(gestureData.tapTimeout);
      if (gestureData.longPressTimeout) clearTimeout(gestureData.longPressTimeout);
    };

    this.activeGestures.set(element, cleanup);
    return cleanup;
  }

  /**
   * Get distance between two touches
   */
  private static getTouchDistance(touches: TouchList): number {
    const touch1 = touches[0];
    const touch2 = touches[1];
    const deltaX = touch2.clientX - touch1.clientX;
    const deltaY = touch2.clientY - touch1.clientY;
    return Math.sqrt(deltaX * deltaX + deltaY * deltaY);
  }

  /**
   * Get swipe direction
   */
  private static getSwipeDirection(deltaX: number, deltaY: number): string {
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);
    
    if (absX > absY) {
      return deltaX > 0 ? 'right' : 'left';
    } else {
      return deltaY > 0 ? 'down' : 'up';
    }
  }

  // Gesture handlers (to be implemented with actual callbacks)
  private static handleTap(element: HTMLElement, data: any, event: any) {
    const callback = this.gestureCallbacks.get('tap');
    if (callback) callback(event);
    
    // Visual feedback
    element.style.transform = 'scale(0.95)';
    setTimeout(() => {
      element.style.transform = '';
    }, 150);
  }

  private static handleDoubleTap(element: HTMLElement, data: any, event: any) {
    const callback = this.gestureCallbacks.get('doubleTap');
    if (callback) callback(event);
  }

  private static handleLongPress(element: HTMLElement, data: any, event: any) {
    const callback = this.gestureCallbacks.get('longPress');
    if (callback) callback(event);
    
    // Visual feedback
    element.style.filter = 'brightness(0.8)';
    setTimeout(() => {
      element.style.filter = '';
    }, 200);
  }

  private static handleSwipe(element: HTMLElement, data: any, event: any) {
    const callback = this.gestureCallbacks.get('swipe');
    if (callback) callback(event);
  }

  private static handlePan(element: HTMLElement, data: any, event: any) {
    const callback = this.gestureCallbacks.get('pan');
    if (callback) callback(event);
  }

  private static handlePinch(element: HTMLElement, data: any, event: any) {
    const callback = this.gestureCallbacks.get('pinch');
    if (callback) callback(event);
  }

  /**
   * Disable gestures for element
   */
  static disableGestures(element: HTMLElement): void {
    const cleanup = this.activeGestures.get(element);
    if (cleanup) {
      cleanup();
      this.activeGestures.delete(element);
    }
  }

  /**
   * Cleanup all gestures
   */
  static cleanup(): void {
    this.activeGestures.forEach(cleanup => cleanup());
    this.activeGestures.clear();
  }
}

// CSS Animation Manager
export class AnimationManager {
  /**
   * Apply entrance animation
   */
  static entranceAnimation(
    element: HTMLElement,
    animation: 'fadeIn' | 'slideInUp' | 'slideInDown' | 'slideInLeft' | 'slideInRight' | 'scaleIn' | 'bounceIn',
    duration: number = 300
  ): Promise<void> {
    return new Promise((resolve) => {
      const actualDuration = AnimationPerformance.getAnimationDuration(duration);
      if (actualDuration === 0) {
        element.style.opacity = '1';
        element.style.transform = '';
        resolve();
        return;
      }

      const animationClass = `animate-${animation}`;
      element.classList.add(animationClass);
      element.style.animationDuration = `${actualDuration}ms`;
      element.style.animationTimingFunction = AnimationPerformance.getEasingFunction();

      const handleAnimationEnd = () => {
        element.classList.remove(animationClass);
        element.style.animationDuration = '';
        element.style.animationTimingFunction = '';
        element.removeEventListener('animationend', handleAnimationEnd);
        resolve();
      };

      element.addEventListener('animationend', handleAnimationEnd);
    });
  }

  /**
   * Apply exit animation
   */
  static exitAnimation(
    element: HTMLElement,
    animation: 'fadeOut' | 'slideOutUp' | 'slideOutDown' | 'slideOutLeft' | 'slideOutRight' | 'scaleOut',
    duration: number = 300
  ): Promise<void> {
    return new Promise((resolve) => {
      const actualDuration = AnimationPerformance.getAnimationDuration(duration);
      if (actualDuration === 0) {
        element.style.display = 'none';
        resolve();
        return;
      }

      const animationClass = `animate-${animation}`;
      element.classList.add(animationClass);
      element.style.animationDuration = `${actualDuration}ms`;
      element.style.animationTimingFunction = AnimationPerformance.getEasingFunction();

      const handleAnimationEnd = () => {
        element.classList.remove(animationClass);
        element.style.animationDuration = '';
        element.style.animationTimingFunction = '';
        element.style.display = 'none';
        element.removeEventListener('animationend', handleAnimationEnd);
        resolve();
      };

      element.addEventListener('animationend', handleAnimationEnd);
    });
  }

  /**
   * Create custom animation
   */
  static customAnimation(
    element: HTMLElement,
    keyframes: Keyframe[],
    options: KeyframeAnimationOptions = {}
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const actualDuration = AnimationPerformance.getAnimationDuration(options.duration || 300);
      if (actualDuration === 0) {
        const lastKeyframe = keyframes[keyframes.length - 1];
        Object.assign(element.style, lastKeyframe);
        resolve();
        return;
      }

      try {
        const animation = element.animate(keyframes, {
          ...options,
          duration: actualDuration,
          easing: AnimationPerformance.getEasingFunction()
        });

        animation.onfinish = () => {
          // Apply final styles
          const lastKeyframe = keyframes[keyframes.length - 1];
          Object.assign(element.style, lastKeyframe);
          resolve();
        };

        animation.oncancel = () => reject(new Error('Animation cancelled'));
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Staggered animation for multiple elements
   */
  static staggeredAnimation(
    elements: HTMLElement[],
    animation: 'fadeIn' | 'slideInUp' | 'slideInDown',
    delay: number = 100
  ): Promise<void[]> {
    return Promise.all(
      elements.map((element, index) => 
        new Promise<void>(resolve => {
          setTimeout(() => {
            this.entranceAnimation(element, animation).then(resolve);
          }, index * delay);
        })
      )
    );
  }

  /**
   * Parallax scrolling effect
   */
  static enableParallax(element: HTMLElement, speed: number = 0.5): () => void {
    const handleScroll = () => {
      const scrolled = window.pageYOffset;
      const rate = scrolled * -speed;
      
      AnimationPerformance.monitorPerformance(() => {
        element.style.transform = `translateY(${rate}px)`;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      element.style.transform = '';
    };
  }

  /**
   * Floating animation
   */
  static enableFloating(element: HTMLElement, amplitude: number = 10, duration: number = 3000): () => void {
    let startTime: number | null = null;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      
      const progress = (elapsed % duration) / duration;
      const offset = Math.sin(progress * 2 * Math.PI) * amplitude;
      
      element.style.transform = `translateY(${offset}px)`;
      
      animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrame);
      element.style.transform = '';
    };
  }
}

// CSS Injection for Animations
export class CSSAnimationInjector {
  private static injected = false;

  /**
   * Inject CSS animation keyframes and utilities
   */
  static injectCSS(): void {
    if (this.injected) return;

    const style = document.createElement('style');
    style.id = 'linka-animations';
    style.textContent = `
      /* Entrance Animations */
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }

      @keyframes slideInUp {
        from { transform: translateY(100%); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }

      @keyframes slideInDown {
        from { transform: translateY(-100%); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }

      @keyframes slideInLeft {
        from { transform: translateX(-100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }

      @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }

      @keyframes scaleIn {
        from { transform: scale(0.5); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
      }

      @keyframes bounceIn {
        0% { transform: scale(0.3); opacity: 0; }
        50% { transform: scale(1.05); }
        70% { transform: scale(0.9); }
        100% { transform: scale(1); opacity: 1; }
      }

      /* Exit Animations */
      @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
      }

      @keyframes slideOutUp {
        from { transform: translateY(0); opacity: 1; }
        to { transform: translateY(-100%); opacity: 0; }
      }

      @keyframes slideOutDown {
        from { transform: translateY(0); opacity: 1; }
        to { transform: translateY(100%); opacity: 0; }
      }

      @keyframes slideOutLeft {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(-100%); opacity: 0; }
      }

      @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
      }

      @keyframes scaleOut {
        from { transform: scale(1); opacity: 1; }
        to { transform: scale(0.5); opacity: 0; }
      }

      /* Animation Classes */
      .animate-fadeIn { animation: fadeIn 0.3s ease-out forwards; }
      .animate-slideInUp { animation: slideInUp 0.3s ease-out forwards; }
      .animate-slideInDown { animation: slideInDown 0.3s ease-out forwards; }
      .animate-slideInLeft { animation: slideInLeft 0.3s ease-out forwards; }
      .animate-slideInRight { animation: slideInRight 0.3s ease-out forwards; }
      .animate-scaleIn { animation: scaleIn 0.3s ease-out forwards; }
      .animate-bounceIn { animation: bounceIn 0.6s ease-out forwards; }

      .animate-fadeOut { animation: fadeOut 0.3s ease-in forwards; }
      .animate-slideOutUp { animation: slideOutUp 0.3s ease-in forwards; }
      .animate-slideOutDown { animation: slideOutDown 0.3s ease-in forwards; }
      .animate-slideOutLeft { animation: slideOutLeft 0.3s ease-in forwards; }
      .animate-slideOutRight { animation: slideOutRight 0.3s ease-in forwards; }
      .animate-scaleOut { animation: scaleOut 0.3s ease-in forwards; }

      /* Reduced Motion Support */
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      }

      /* Touch-friendly improvements */
      @media (hover: none) and (pointer: coarse) {
        button, .btn {
          min-height: 44px;
          min-width: 44px;
        }
      }
    `;

    document.head.appendChild(style);
    this.injected = true;
  }

  /**
   * Remove injected CSS
   */
  static removeCSS(): void {
    const style = document.getElementById('linka-animations');
    if (style) {
      style.remove();
      this.injected = false;
    }
  }
}

// Initialize CSS animations
if (typeof window !== 'undefined') {
  CSSAnimationInjector.injectCSS();
  
  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    CSSAnimationInjector.removeCSS();
    TouchGestureHandler.cleanup();
  });
}