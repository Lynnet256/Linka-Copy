/**
 * Cross-Browser Compatibility Utilities
 * Ensures consistent behavior across different browsers and handles
 * vendor prefixes, feature detection, and graceful degradation
 */

// Feature Detection and Polyfills
export class FeatureDetection {
  private static features = new Map<string, boolean>();
  private static polyfills = new Map<string, () => void>();

  /**
   * Check if a feature is supported
   */
  static hasFeature(feature: string): boolean {
    if (this.features.has(feature)) {
      return this.features.get(feature)!;
    }

    let supported = false;

    switch (feature) {
      case 'IntersectionObserver':
        supported = 'IntersectionObserver' in window;
        break;
      case 'MutationObserver':
        supported = 'MutationObserver' in window;
        break;
      case 'ResizeObserver':
        supported = 'ResizeObserver' in window;
        break;
      case 'WebAnimations':
        supported = 'animate' in Element.prototype;
        break;
      case 'CSS.registerProperty':
        supported = 'registerProperty' in CSS;
        break;
      case 'CSS.supports':
        supported = 'supports' in CSS;
        break;
      case 'ResizeObserver':
        supported = 'ResizeObserver' in window;
        break;
      case 'IntersectionObserver':
        supported = 'IntersectionObserver' in window;
        break;
      case 'requestIdleCallback':
        supported = 'requestIdleCallback' in window;
        break;
      case 'matchMedia':
        supported = 'matchMedia' in window;
        break;
      case 'crypto':
        supported = 'crypto' in window && 'getRandomValues' in crypto;
        break;
      case 'localStorage':
        try {
          const test = '__test__';
          localStorage.setItem(test, test);
          localStorage.removeItem(test);
          supported = true;
        } catch {
          supported = false;
        }
        break;
      case 'sessionStorage':
        try {
          const test = '__test__';
          sessionStorage.setItem(test, test);
          sessionStorage.removeItem(test);
          supported = true;
        } catch {
          supported = false;
        }
        break;
      case 'serviceWorker':
        supported = 'serviceWorker' in navigator;
        break;
      case 'pushNotifications':
        supported = 'Notification' in window && 'serviceWorker' in navigator;
        break;
      case 'geolocation':
        supported = 'geolocation' in navigator;
        break;
      case 'camera':
        supported = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
        break;
      case 'bluetooth':
        supported = 'bluetooth' in navigator;
        break;
      case 'usb':
        supported = 'usb' in navigator;
        break;
      case 'webGL':
        supported = !!document.createElement('canvas').getContext('webgl');
        break;
      case 'webGL2':
        supported = !!document.createElement('canvas').getContext('webgl2');
        break;
      case 'webShare':
        supported = 'share' in navigator;
        break;
      case 'paymentRequest':
        supported = 'PaymentRequest' in window;
        break;
      default:
        supported = false;
    }

    this.features.set(feature, supported);
    return supported;
  }

  /**
   * Get browser information
   */
  static getBrowserInfo(): {
    name: string;
    version: string;
    engine: string;
    os: string;
    isMobile: boolean;
    isTablet: boolean;
    isDesktop: boolean;
  } {
    const ua = navigator.userAgent;
    const platform = navigator.platform;
    const maxTouchPoints = navigator.maxTouchPoints || 0;

    // Detect OS
    let os = 'Unknown';
    if (ua.includes('Windows')) os = 'Windows';
    else if (ua.includes('Mac')) os = 'macOS';
    else if (ua.includes('Linux')) os = 'Linux';
    else if (ua.includes('Android')) os = 'Android';
    else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';

    // Detect browser
    let name = 'Unknown';
    let version = '0';
    if (ua.includes('Chrome') && !ua.includes('Edg')) {
      name = 'Chrome';
      version = ua.match(/Chrome\/(\d+)/)?.[1] || '0';
    } else if (ua.includes('Safari') && !ua.includes('Chrome')) {
      name = 'Safari';
      version = ua.match(/Version\/(\d+)/)?.[1] || '0';
    } else if (ua.includes('Firefox')) {
      name = 'Firefox';
      version = ua.match(/Firefox\/(\d+)/)?.[1] || '0';
    } else if (ua.includes('Edg')) {
      name = 'Edge';
      version = ua.match(/Edg\/(\d+)/)?.[1] || '0';
    }

    // Detect device type
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua) || 
                    (os === 'Android' && maxTouchPoints > 1);
    const isTablet = (ua.includes('iPad') || (os === 'Android' && maxTouchPoints > 1)) && !/Mobile/i.test(ua);
    const isDesktop = !isMobile && !isTablet;

    return {
      name,
      version,
      engine: this.getEngine(ua),
      os,
      isMobile,
      isTablet,
      isDesktop
    };
  }

  /**
   * Get rendering engine
   */
  private static getEngine(ua: string): string {
    if (ua.includes('Gecko')) return 'Gecko';
    if (ua.includes('WebKit')) return 'WebKit';
    if (ua.includes('Presto')) return 'Presto';
    if (ua.includes('Trident')) return 'Trident';
    return 'Unknown';
  }

  /**
   * Check minimum browser requirements
   */
  static meetsRequirements(): {
    supported: boolean;
    missingFeatures: string[];
    warnings: string[];
  } {
    const requiredFeatures = [
      'localStorage',
      'sessionStorage',
      'crypto',
      'requestIdleCallback'
    ];

    const recommendedFeatures = [
      'IntersectionObserver',
      'ResizeObserver',
      'serviceWorker',
      'WebAnimations'
    ];

    const missingFeatures = requiredFeatures.filter(feature => !this.hasFeature(feature));
    const warnings = recommendedFeatures.filter(feature => !this.hasFeature(feature));

    return {
      supported: missingFeatures.length === 0,
      missingFeatures,
      warnings
    };
  }
}

// CSS Feature Detection and Vendor Prefixes
export class CSSCompatibility {
  /**
   * Add vendor prefixes to CSS property
   */
  static prefixProperty(property: string): string[] {
    const prefixes = ['-webkit-', '-moz-', '-ms-', '-o-', ''];
    return prefixes.map(prefix => `${prefix}${property}`);
  }

  /**
   * Add vendor prefixes to CSS value
   */
  static prefixValue(property: string, value: string): string[] {
    const prefixedValues: string[] = [];

    switch (property) {
      case 'transform':
        prefixedValues.push(`-webkit-transform: ${value}`);
        prefixedValues.push(`-moz-transform: ${value}`);
        prefixedValues.push(`-ms-transform: ${value}`);
        prefixedValues.push(`-o-transform: ${value}`);
        prefixedValues.push(`transform: ${value}`);
        break;
      case 'transition':
      case 'animation':
        prefixedValues.push(`-webkit-${property}: ${value}`);
        prefixedValues.push(`-moz-${property}: ${value}`);
        prefixedValues.push(`-ms-${property}: ${value}`);
        prefixedValues.push(`-o-${property}: ${value}`);
        prefixedValues.push(`${property}: ${value}`);
        break;
      default:
        prefixedValues.push(`${property}: ${value}`);
    }

    return prefixedValues;
  }

  /**
   * Apply prefixed styles to element
   */
  static applyPrefixedStyle(element: HTMLElement, styles: Record<string, string>): void {
    Object.entries(styles).forEach(([property, value]) => {
      const prefixedValues = this.prefixValue(property, value);
      
      prefixedValues.forEach(style => {
        const [prop, val] = style.split(': ');
        element.style.setProperty(prop, val);
      });
    });
  }

  /**
   * Create CSS animation with vendor prefixes
   */
  static createAnimation(keyframes: Record<string, Record<string, string>>): string {
    let css = '';
    
    // Add vendor prefixes
    const prefixKeys = ['-webkit-keyframes', '-moz-keyframes', '-o-keyframes', '@keyframes'];
    
    Object.entries(keyframes).forEach(([selector, styles]) => {
      prefixKeys.forEach(prefix => {
        css += `${prefix} animation-name {${selector} {`;
        Object.entries(styles).forEach(([property, value]) => {
          const prefixedProps = this.prefixProperty(property);
          prefixedProps.forEach(prop => {
            css += `${prop}: ${value};`;
          });
        });
        css += '}}';
      });
    });

    return css;
  }

  /**
   * Check if CSS feature is supported
   */
  static supportsCSS(property: string, value: string): boolean {
    if ('supports' in CSS) {
      return CSS.supports(property, value);
    }

    // Fallback for older browsers
    const element = document.createElement('div');
    const propertyNames = this.prefixProperty(property);
    
    for (const prop of propertyNames) {
      element.style.setProperty(prop, value);
      if (element.style.getPropertyValue(prop)) {
        return true;
      }
    }

    return false;
  }

  /**
   * Apply flexbox polyfill for older browsers
   */
  static applyFlexboxPolyfill(element: HTMLElement): void {
    // Check if flexbox is supported
    if (this.supportsCSS('display', 'flex')) return;

    // Apply flexbox polyfill classes
    element.classList.add('flexbox-polyfill');
    
    // Add inline styles for flex container
    if (!element.style.display) {
      element.style.display = 'block';
    }
  }

  /**
   * Apply grid polyfill for older browsers
   */
  static applyGridPolyfill(element: HTMLElement): void {
    // Check if CSS Grid is supported
    if (this.supportsCSS('display', 'grid')) return;

    // Apply grid polyfill classes
    element.classList.add('grid-polyfill');
    
    // Fallback to flexbox
    element.style.display = 'flex';
    element.style.flexWrap = 'wrap';
  }
}

// Event Compatibility
export class EventCompatibility {
  private static passiveSupported = false;

  /**
   * Check if passive event listeners are supported
   */
  static checkPassiveSupport(): boolean {
    if (this.passiveSupported !== undefined) return this.passiveSupported;

    this.passiveSupported = false;
    try {
      const testOptions = Object.defineProperty({}, 'passive', {
        get: () => {
          EventCompatibility.passiveSupported = true;
          return true;
        }
      });
      const noop = () => {};
      window.addEventListener('testPassive', noop, testOptions);
      window.removeEventListener('testPassive', noop, testOptions);
    } catch (err) {
      this.passiveSupported = false;
    }

    return this.passiveSupported;
  }

  /**
   * Add event listener with compatibility
   */
  static addEventListener(
    element: EventTarget,
    type: string,
    listener: EventListener,
    options?: AddEventListenerOptions
  ): void {
    const passive = this.checkPassiveSupport();
    const eventOptions = options || {};
    
    if (passive && !eventOptions.capture && !eventOptions.once) {
      eventOptions.passive = true;
    }

    element.addEventListener(type, listener, eventOptions);
  }

  /**
   * Add passive event listener
   */
  static addPassiveListener(
    element: EventTarget,
    type: string,
    listener: EventListener,
    options?: AddEventListenerOptions
  ): void {
    element.addEventListener(type, listener, {
      passive: true,
      ...options
    });
  }

  /**
   * Add non-passive event listener for scroll/touch events
   */
  static addActiveListener(
    element: EventTarget,
    type: string,
    listener: EventListener,
    options?: AddEventListenerOptions
  ): void {
    element.addEventListener(type, listener, {
      passive: false,
      ...options
    });
  }

  /**
   * Create custom event with cross-browser compatibility
   */
  static createCustomEvent(eventName: string, detail?: any): CustomEvent {
    if (typeof CustomEvent === 'function') {
      return new CustomEvent(eventName, { detail });
    }

    // Fallback for older browsers
    const event = document.createEvent('Event');
    event.initEvent(eventName, true, true);
    (event as any).detail = detail;
    return event as CustomEvent;
  }
}

// API Compatibility
export class APICompatibility {
  /**
   * Check if Fetch API is supported
   */
  static hasFetch(): boolean {
    return typeof fetch !== 'undefined';
  }

  /**
   * Check if Promise is supported
   */
  static hasPromise(): boolean {
    return typeof Promise !== 'undefined';
  }

  /**
   * Check if Map is supported
   */
  static hasMap(): boolean {
    return typeof Map !== 'undefined';
  }

  /**
   * Check if Set is supported
   */
  static hasSet(): boolean {
    return typeof Set !== 'undefined';
  }

  /**
   * Check if WeakMap is supported
   */
  static hasWeakMap(): boolean {
    return typeof WeakMap !== 'undefined';
  }

  /**
   * Check if WeakSet is supported
   */
  static hasWeakSet(): boolean {
    return typeof WeakSet !== 'undefined';
  }

  /**
   * Check if Symbol is supported
   */
  static hasSymbol(): boolean {
    return typeof Symbol !== 'undefined';
  }

  /**
   * Check if async/await is supported
   */
  static hasAsyncAwait(): boolean {
    try {
      return this.hasPromise() && 
             typeof (async function() {}).constructor === 'function';
    } catch {
      return false;
    }
  }

  /**
   * Get polyfill for missing features
   */
  static getPolyfills(): string[] {
    const polyfills: string[] = [];

    if (!this.hasFetch()) {
      polyfills.push('fetch');
    }

    if (!this.hasPromise()) {
      polyfills.push('promise');
    }

    if (!this.hasMap()) {
      polyfills.push('map');
    }

    if (!this.hasSet()) {
      polyfills.push('set');
    }

    if (!this.hasWeakMap()) {
      polyfills.push('weakmap');
    }

    if (!this.hasWeakSet()) {
      polyfills.push('weakset');
    }

    if (!this.hasSymbol()) {
      polyfills.push('symbol');
    }

    if (!this.hasAsyncAwait()) {
      polyfills.push('async-iterators');
    }

    return polyfills;
  }
}

// Storage Compatibility
export class StorageCompatibility {
  private static storageAvailable = false;
  private static storageType: 'localStorage' | 'sessionStorage' | 'memory' = 'localStorage';

  /**
   * Check storage availability
   */
  static checkStorageAvailability(): boolean {
    if (this.storageAvailable) return true;

    try {
      const test = '__storage_test__';
      window.localStorage.setItem(test, test);
      window.localStorage.removeItem(test);
      this.storageType = 'localStorage';
      this.storageAvailable = true;
    } catch {
      try {
        const test = '__storage_test__';
        window.sessionStorage.setItem(test, test);
        window.sessionStorage.removeItem(test);
        this.storageType = 'sessionStorage';
        this.storageAvailable = true;
      } catch {
        this.storageType = 'memory';
        this.storageAvailable = false;
      }
    }

    return this.storageAvailable;
  }

  /**
   * Get compatible storage
   */
  static getStorage(): {
    getItem: (key: string) => string | null;
    setItem: (key: string, value: string) => void;
    removeItem: (key: string) => void;
    clear: () => void;
  } {
    this.checkStorageAvailability();

    if (!this.storageAvailable) {
      // Fallback to in-memory storage
      const memory = new Map<string, string>();
      return {
        getItem: (key: string) => memory.get(key) || null,
        setItem: (key: string, value: string) => memory.set(key, value),
        removeItem: (key: string) => memory.delete(key),
        clear: () => memory.clear()
      };
    }

    const storage = this.storageType === 'localStorage' 
      ? window.localStorage 
      : window.sessionStorage;

    return {
      getItem: (key: string) => storage.getItem(key),
      setItem: (key: string, value: string) => storage.setItem(key, value),
      removeItem: (key: string) => storage.removeItem(key),
      clear: () => storage.clear()
    };
  }

  /**
   * Get storage type
   */
  static getStorageType(): 'localStorage' | 'sessionStorage' | 'memory' {
    this.checkStorageAvailability();
    return this.storageType;
  }
}

// Performance Compatibility
export class PerformanceCompatibility {
  /**
   * Get performance.now() with fallback
   */
  static now(): number {
    if (typeof performance !== 'undefined' && performance.now) {
      return performance.now();
    }
    
    // Fallback to Date.now()
    return Date.now();
  }

  /**
   * Check if requestAnimationFrame is supported
   */
  static hasRequestAnimationFrame(): boolean {
    return typeof requestAnimationFrame !== 'undefined';
  }

  /**
   * Get requestAnimationFrame with fallback
   */
  static requestAnimationFrame(callback: FrameRequestCallback): number {
    if (this.hasRequestAnimationFrame()) {
      return requestAnimationFrame(callback);
    }
    
    // Fallback to setTimeout
    return setTimeout(() => callback(this.now()), 1000 / 60) as unknown as number;
  }

  /**
   * Get cancelAnimationFrame with fallback
   */
  static cancelAnimationFrame(id: number): void {
    if (typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(id);
    } else {
      clearTimeout(id);
    }
  }

  /**
   * Check if requestIdleCallback is supported
   */
  static hasRequestIdleCallback(): boolean {
    return typeof requestIdleCallback !== 'undefined';
  }

  /**
   * Get requestIdleCallback with fallback
   */
  static requestIdleCallback(
    callback: (deadline: IdleDeadline) => void,
    options?: IdleRequestOptions
  ): number {
    if (this.hasRequestIdleCallback()) {
      return requestIdleCallback(callback, options);
    }
    
    // Fallback to setTimeout
    return setTimeout(() => {
      callback({
        didTimeout: false,
        timeRemaining: () => Math.max(0, 50 - (this.now() % 50))
      });
    }, 1) as unknown as number;
  }

  /**
   * Get cancelIdleCallback with fallback
   */
  static cancelIdleCallback(id: number): void {
    if (typeof cancelIdleCallback !== 'undefined') {
      cancelIdleCallback(id);
    } else {
      clearTimeout(id);
    }
  }
}

// Error Handling Compatibility
export class ErrorCompatibility {
  /**
   * Check if Error.captureStackTrace is supported
   */
  static hasCaptureStackTrace(): boolean {
    return typeof Error.captureStackTrace === 'function';
  }

  /**
   * Create error with stack trace
   */
  static createError(message: string, stack?: string): Error {
    const error = new Error(message);
    
    if (stack && !error.stack) {
      error.stack = stack;
    }
    
    return error;
  }

  /**
   * Check if browser supports unhandledrejection
   */
  static hasUnhandledRejection(): boolean {
    return 'onunhandledrejection' in window;
  }

  /**
   * Add unhandled rejection handler
   */
  static addUnhandledRejectionHandler(handler: (event: PromiseRejectionEvent) => void): void {
    if (this.hasUnhandledRejection()) {
      window.addEventListener('unhandledrejection', handler);
    } else {
      // Fallback for older browsers - use error event
      window.addEventListener('error', (event: ErrorEvent) => {
        // Create a synthetic PromiseRejectionEvent-like object
        const syntheticEvent = {
          reason: event.error || event.message,
          promise: Promise.reject(event.error || event.message)
        } as unknown as PromiseRejectionEvent;
        handler(syntheticEvent);
      });
    }
  }
}

// Initialize compatibility checks
if (typeof window !== 'undefined') {
  // Add passive listener support check
  EventCompatibility.checkPassiveSupport();
  
  // Add storage availability check
  StorageCompatibility.checkStorageAvailability();
}