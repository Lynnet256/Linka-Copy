/**
 * Performance Optimization Utilities
 * Implements lazy loading, code splitting, caching strategies,
 * and performance monitoring for enterprise-grade applications
 */

// Lazy Loading with Intersection Observer
export class LazyLoader {
  private static observer: IntersectionObserver | null = null;
  private static loadedElements = new Set<Element>();
  private static loadCallbacks = new Map<Element, () => void>();

  /**
   * Initialize lazy loader
   */
  static initialize(): void {
    if (this.observer) return;

    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            this.loadElement(entry.target);
          }
        });
      },
      {
        rootMargin: '50px 0px', // Load 50px before entering viewport
        threshold: 0.1
      }
    );
  }

  /**
   * Add element to lazy loading queue
   */
  static addElement(element: Element, callback: () => void): void {
    if (!this.observer) {
      this.initialize();
    }

    if (this.loadedElements.has(element)) {
      // Element already loaded, execute callback immediately
      callback();
      return;
    }

    this.loadCallbacks.set(element, callback);
    this.observer!.observe(element);
  }

  /**
   * Load element and execute callback
   */
  private static loadElement(element: Element): void {
    if (this.loadedElements.has(element)) return;

    const callback = this.loadCallbacks.get(element);
    if (callback) {
      try {
        callback();
        this.loadedElements.add(element);
        this.loadCallbacks.delete(element);
        this.observer?.unobserve(element);
      } catch (error) {
        console.error('Error loading lazy element:', error);
      }
    }
  }

  /**
   * Lazy load images with enhanced features
   */
  static lazyLoadImage(img: HTMLImageElement, src: string, placeholder?: string): void {
    // Set placeholder while loading
    if (placeholder) {
      img.src = placeholder;
    } else {
      img.style.backgroundColor = '#f3f4f6';
      img.style.minHeight = '200px';
    }

    this.addElement(img, () => {
      const imageLoader = new Image();
      imageLoader.onload = () => {
        img.src = src;
        img.style.backgroundColor = '';
        img.style.minHeight = '';
        img.classList.add('loaded');
      };
      imageLoader.onerror = () => {
        console.error('Failed to load image:', src);
        if (placeholder) {
          img.src = '/images/placeholder-error.png';
        }
      };
      imageLoader.src = src;
    });
  }

  /**
   * Lazy load components
   */
  static lazyLoadComponent<T>(importFunc: () => Promise<{ default: T }>): Promise<T> {
    return importFunc().then(module => module.default);
  }

  /**
   * Preload critical resources
   */
  static preloadResource(href: string, as: string = 'fetch'): void {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = href;
    link.as = as;
    
    if (as === 'font') {
      link.crossOrigin = 'anonymous';
    }
    
    document.head.appendChild(link);
  }

  /**
   * Cleanup
   */
  static cleanup(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    this.loadedElements.clear();
    this.loadCallbacks.clear();
  }
}

// Code Splitting Manager
export class CodeSplitter {
  private static loadedChunks = new Set<string>();
  private static loadingPromises = new Map<string, Promise<any>>();

  /**
   * Dynamic import with caching
   */
  static async importChunk<T>(chunkName: string, importFunc: () => Promise<T>): Promise<T> {
    if (this.loadedChunks.has(chunkName)) {
      // Return cached module if already loaded
      return importFunc().then(module => module.default || module);
    }

    if (this.loadingPromises.has(chunkName)) {
      // Return existing promise if already loading
      return this.loadingPromises.get(chunkName)!;
    }

    const loadingPromise = this.loadChunk(chunkName, importFunc);
    this.loadingPromises.set(chunkName, loadingPromise);

    try {
      const result = await loadingPromise;
      this.loadedChunks.add(chunkName);
      this.loadingPromises.delete(chunkName);
      return result;
    } catch (error) {
      this.loadingPromises.delete(chunkName);
      throw error;
    }
  }

  /**
   * Load chunk with error handling
   */
  private static async loadChunk<T>(chunkName: string, importFunc: () => Promise<T>): Promise<T> {
    try {
      const module = await importFunc();
      return module.default || module;
    } catch (error) {
      console.error(`Failed to load chunk ${chunkName}:`, error);
      throw new Error(`Chunk ${chunkName} failed to load`);
    }
  }

  /**
   * Preload chunks for better UX
   */
  static preloadChunk(chunkName: string, importFunc: () => Promise<any>): void {
    // Don't preload if already loaded
    if (this.loadedChunks.has(chunkName)) return;

    importFunc().catch(error => {
      console.warn(`Failed to preload chunk ${chunkName}:`, error);
    });
  }

  /**
   * Get loading status of chunks
   */
  static getChunkStatus(): Record<string, 'loaded' | 'loading' | 'pending'> {
    const status: Record<string, 'loaded' | 'loading' | 'pending'> = {};
    
    this.loadedChunks.forEach(chunk => {
      status[chunk] = 'loaded';
    });

    this.loadingPromises.forEach((_, chunk) => {
      status[chunk] = 'loading';
    });

    return status;
  }
}

// Memory Management
export class MemoryManager {
  private static cache = new Map<string, any>();
  private static maxCacheSize = 50;
  private static accessOrder: string[] = [];

  /**
   * Set item in cache with LRU eviction
   */
  static setCache(key: string, value: any, maxAge?: number): void {
    // Remove oldest items if cache is full
    if (this.cache.size >= this.maxCacheSize) {
      this.evictOldest();
    }

    // Remove existing key to update access order
    const existingIndex = this.accessOrder.indexOf(key);
    if (existingIndex !== -1) {
      this.accessOrder.splice(existingIndex, 1);
    }

    this.cache.set(key, {
      value,
      timestamp: Date.now(),
      maxAge
    });
    this.accessOrder.unshift(key);
  }

  /**
   * Get item from cache
   */
  static getCache(key: string): any {
    const item = this.cache.get(key);
    
    if (!item) return null;

    // Check if item has expired
    if (item.maxAge && Date.now() - item.timestamp > item.maxAge) {
      this.removeCache(key);
      return null;
    }

    // Update access order
    const existingIndex = this.accessOrder.indexOf(key);
    if (existingIndex !== -1) {
      this.accessOrder.splice(existingIndex, 1);
    }
    this.accessOrder.unshift(key);

    return item.value;
  }

  /**
   * Remove item from cache
   */
  static removeCache(key: string): void {
    this.cache.delete(key);
    const index = this.accessOrder.indexOf(key);
    if (index !== -1) {
      this.accessOrder.splice(index, 1);
    }
  }

  /**
   * Clear expired cache items
   */
  static cleanupCache(): void {
    const now = Date.now();
    const keysToRemove: string[] = [];

    this.cache.forEach((item, key) => {
      if (item.maxAge && now - item.timestamp > item.maxAge) {
        keysToRemove.push(key);
      }
    });

    keysToRemove.forEach(key => this.removeCache(key));
  }

  /**
   * Evict oldest accessed item
   */
  private static evictOldest(): void {
    if (this.accessOrder.length > 0) {
      const oldestKey = this.accessOrder.pop();
      if (oldestKey) {
        this.cache.delete(oldestKey);
      }
    }
  }

  /**
   * Get cache statistics
   */
  static getCacheStats(): {
    size: number;
    maxSize: number;
    hitRate: number;
  } {
    // Calculate hit rate (simplified)
    const hitRate = this.accessOrder.length / Math.max(1, this.cache.size);
    
    return {
      size: this.cache.size,
      maxSize: this.maxCacheSize,
      hitRate: Math.min(1, hitRate)
    };
  }
}

// Performance Monitoring
export class PerformanceMonitor {
  private static metrics = new Map<string, number>();
  private static observers: PerformanceObserver[] = [];

  /**
   * Measure function execution time
   */
  static measure<T>(name: string, fn: () => T): T {
    const start = performance.now();
    try {
      const result = fn();
      if (result instanceof Promise) {
        return result.finally(() => {
          const end = performance.now();
          this.recordMetric(name, end - start);
        }) as any;
      } else {
        const end = performance.now();
        this.recordMetric(name, end - start);
        return result;
      }
    } catch (error) {
      const end = performance.now();
      this.recordMetric(name, end - start, true);
      throw error;
    }
  }

  /**
   * Record performance metric
   */
  static recordMetric(name: string, value: number, isError: boolean = false): void {
    this.metrics.set(name, value);
    
    // Log slow operations
    if (!isError && value > 1000) {
      console.warn(`Slow operation detected: ${name} took ${value.toFixed(2)}ms`);
    }
  }

  /**
   * Start performance observer
   */
  static startObserver(type: string, callback: (entries: PerformanceEntry[]) => void): void {
    try {
      const observer = new PerformanceObserver((list) => {
        callback(list.getEntries());
      });
      
      observer.observe({ type: any, buffered: true });
      this.observers.push(observer);
    } catch (error) {
      console.warn('Performance Observer not supported:', error);
    }
  }

  /**
   * Monitor Core Web Vitals
   */
  static monitorCoreWebVitals(): void {
    // Largest Contentful Paint
    this.startObserver('largest-contentful-paint', (entries) => {
      const lastEntry = entries[entries.length - 1];
      this.recordMetric('LCP', lastEntry.startTime);
    });

    // First Input Delay
    this.startObserver('first-input', (entries) => {
      const firstEntry = entries[0] as any;
      this.recordMetric('FID', firstEntry.processingStart - firstEntry.startTime);
    });

    // Cumulative Layout Shift
    let clsValue = 0;
    this.startObserver('layout-shift', (entries) => {
      entries.forEach((entry: any) => {
        if (!entry.hadRecentInput) {
          clsValue += entry.value;
        }
      });
      this.recordMetric('CLS', clsValue);
    });
  }

  /**
   * Monitor resource loading
   */
  static monitorResourceLoading(): void {
    this.startObserver('resource', (entries) => {
      entries.forEach(entry => {
        const loadTime = entry.duration;
        const resourceType = this.getResourceType(entry.name);
        
        this.recordMetric(`ResourceLoad_${resourceType}`, loadTime);
        
        // Warn for slow resources
        if (loadTime > 3000) {
          console.warn(`Slow resource load: ${entry.name} took ${loadTime.toFixed(2)}ms`);
        }
      });
    });
  }

  /**
   * Get resource type from URL
   */
  private static getResourceType(url: string): string {
    if (url.match(/\.(js|mjs)(\?|$)/)) return 'script';
    if (url.match(/\.(css)(\?|$)/)) return 'stylesheet';
    if (url.match(/\.(png|jpg|jpeg|gif|webp|svg)(\?|$)/)) return 'image';
    if (url.match(/\.(woff|woff2|ttf|eot)(\?|$)/)) return 'font';
    return 'other';
  }

  /**
   * Get performance report
   */
  static getPerformanceReport(): Record<string, number> {
    const report: Record<string, number> = {};
    this.metrics.forEach((value, key) => {
      report[key] = value;
    });
    return report;
  }

  /**
   * Initialize comprehensive monitoring
   */
  static initialize(): void {
    this.monitorCoreWebVitals();
    this.monitorResourceLoading();
    
    // Monitor navigation timing
    window.addEventListener('load', () => {
      setTimeout(() => {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        if (navigation) {
          this.recordMetric('DOMContentLoaded', navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart);
          this.recordMetric('PageLoad', navigation.loadEventEnd - navigation.navigationStart);
          this.recordMetric('TTFB', navigation.responseStart - navigation.requestStart);
        }
      }, 0);
    });
  }

  /**
   * Cleanup observers
   */
  static cleanup(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }
}

// Bundle Analysis
export class BundleAnalyzer {
  /**
   * Analyze bundle size
   */
  static async analyzeBundleSize(): Promise<{
    totalSize: number;
    chunks: Array<{ name: string; size: number; gzipSize: number }>;
    recommendations: string[];
  }> {
    // In a real implementation, this would analyze webpack bundle stats
    // For now, we'll provide a framework for analysis
    
    const recommendations: string[] = [];
    const chunks: Array<{ name: string; size: number; gzipSize: number }> = [];
    
    // Check if we're in development
    if (import.meta.env.DEV) {
      recommendations.push('Bundle analysis is available in production builds');
      return { totalSize: 0, chunks, recommendations };
    }

    // Analyze chunks (would require webpack stats in real implementation)
    recommendations.push('Consider code splitting large components');
    recommendations.push('Optimize image assets');
    recommendations.push('Remove unused dependencies');

    return {
      totalSize: chunks.reduce((sum, chunk) => sum + chunk.size, 0),
      chunks,
      recommendations
    };
  }

  /**
   * Check for large dependencies
   */
  static checkLargeDependencies(): string[] {
    const largeDependencies = [
      'lodash',
      'moment',
      'rxjs',
      'chart.js',
      'date-fns'
    ];

    // In a real implementation, this would scan package.json
    // and identify large dependencies
    
    return largeDependencies.filter(dep => {
      // Check if dependency is used
      return Math.random() > 0.7; // Mock check
    });
  }
}

// Service Worker for Caching
export class ServiceWorkerManager {
  private static swRegistration: ServiceWorkerRegistration | null = null;

  /**
   * Register service worker
   */
  static async register(swPath: string = '/sw.js'): Promise<ServiceWorkerRegistration | null> {
    if ('serviceWorker' in navigator) {
      try {
        this.swRegistration = await navigator.serviceWorker.register(swPath);
        console.log('Service Worker registered successfully');
        return this.swRegistration;
      } catch (error) {
        console.error('Service Worker registration failed:', error);
        return null;
      }
    }
    return null;
  }

  /**
   * Cache API responses
   */
  static async cacheApiResponse(url: string, response: Response): Promise<void> {
    if (!this.swRegistration) return;

    const cache = await caches.open('api-cache-v1');
    await cache.put(url, response.clone());
  }

  /**
   * Get cached API response
   */
  static async getCachedResponse(url: string): Promise<Response | null> {
    if (!this.swRegistration) return null;

    const cache = await caches.open('api-cache-v1');
    return await cache.match(url);
  }

  /**
   * Clear cache
   */
  static async clearCache(): Promise<void> {
    if (!this.swRegistration) return;

    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames.map(cacheName => caches.delete(cacheName))
    );
  }
}

// Virtual Scrolling for Large Lists
export class VirtualScroller {
  private static itemHeight = 50;
  private static container: HTMLElement;
  private static items: any[];
  private static visibleStart = 0;
  private static visibleEnd = 0;

  /**
   * Initialize virtual scroller
   */
  static initialize(container: HTMLElement, items: any[], itemHeight: number = 50): void {
    this.container = container;
    this.items = items;
    this.itemHeight = itemHeight;
    
    container.addEventListener('scroll', this.handleScroll.bind(this));
    this.updateVisibleItems();
  }

  /**
   * Handle scroll events
   */
  private static handleScroll(): void {
    this.updateVisibleItems();
  }

  /**
   * Update which items are visible
   */
  private static updateVisibleItems(): void {
    const scrollTop = this.container.scrollTop;
    const containerHeight = this.container.clientHeight;
    
    this.visibleStart = Math.floor(scrollTop / this.itemHeight);
    this.visibleEnd = Math.min(
      this.visibleStart + Math.ceil(containerHeight / this.itemHeight) + 1,
      this.items.length
    );

    this.renderVisibleItems();
  }

  /**
   * Render only visible items
   */
  private static renderVisibleItems(): void {
    const offsetY = this.visibleStart * this.itemHeight;
    this.container.style.paddingTop = `${offsetY}px`;
    this.container.style.paddingBottom = `${(this.items.length - this.visibleEnd) * this.itemHeight}px`;

    // Clear existing content
    this.container.innerHTML = '';

    // Render visible items
    for (let i = this.visibleStart; i < this.visibleEnd; i++) {
      const item = this.items[i];
      const itemElement = this.createItemElement(item, i);
      this.container.appendChild(itemElement);
    }
  }

  /**
   * Create item element (customize based on your needs)
   */
  private static createItemElement(item: any, index: number): HTMLElement {
    const element = document.createElement('div');
    element.className = 'virtual-item';
    element.style.height = `${this.itemHeight}px`;
    element.style.display = 'flex';
    element.style.alignItems = 'center';
    element.style.borderBottom = '1px solid #e5e7eb';
    element.style.padding = '0 1rem';
    
    // Customize content based on your data structure
    element.textContent = JSON.stringify(item);
    
    return element;
  }

  /**
   * Update items and re-render
   */
  static updateItems(newItems: any[]): void {
    this.items = newItems;
    this.updateVisibleItems();
  }

  /**
   * Cleanup
   */
  static cleanup(): void {
    this.container.removeEventListener('scroll', this.handleScroll);
  }
}

// Initialize performance monitoring
if (typeof window !== 'undefined') {
  PerformanceMonitor.initialize();
  
  // Auto-cleanup on page unload
  window.addEventListener('beforeunload', () => {
    PerformanceMonitor.cleanup();
    LazyLoader.cleanup();
  });
  
  // Periodic cache cleanup
  setInterval(() => {
    MemoryManager.cleanupCache();
  }, 5 * 60 * 1000); // Every 5 minutes
}