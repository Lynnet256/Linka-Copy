// Performance monitoring utilities for SplashPage

export interface PerformanceMetrics {
  loadTime: number;
  firstContentfulPaint?: number;
  largestContentfulPaint?: number;
  cumulativeLayoutShift?: number;
  firstInputDelay?: number;
  timeToInteractive?: number;
}

export interface SplashPageMetrics {
  duration: number;
  phaseTimes: Record<string, number>;
  errors: string[];
  retryCount: number;
  userInteractions: {
    skips: number;
    keyboardEvents: number;
    retries: number;
  };
  deviceInfo: {
    userAgent: string;
    platform: string;
    connection?: string;
    memory?: number;
  };
}

class SplashPagePerformanceMonitor {
  private metrics: Partial<SplashPageMetrics & PerformanceMetrics> = {};
  private startTime = 0;
  private phaseTimes: Record<string, number> = {};
  private observers: PerformanceObserver[] = [];

  constructor() {
    this.initializeObservers();
  }

  private initializeObservers() {
    // First Contentful Paint Observer
    if ('PerformanceObserver' in window) {
      try {
        const fcpObserver = new PerformanceObserver((entryList) => {
          for (const entry of entryList.getEntries()) {
            if (entry.name === 'first-contentful-paint') {
              this.metrics.firstContentfulPaint = entry.startTime;
            }
          }
        });
        fcpObserver.observe({ entryTypes: ['paint'] });
        this.observers.push(fcpObserver);
      } catch (e) {
        console.warn('FCP observer not supported');
      }

      // Largest Contentful Paint Observer
      try {
        const lcpObserver = new PerformanceObserver((entryList) => {
          const entries = entryList.getEntries();
          const lastEntry = entries[entries.length - 1];
          if (lastEntry) {
            this.metrics.largestContentfulPaint = lastEntry.startTime;
          }
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        this.observers.push(lcpObserver);
      } catch (e) {
        console.warn('LCP observer not supported');
      }

      // Cumulative Layout Shift Observer
      try {
        const clsObserver = new PerformanceObserver((entryList) => {
          let clsValue = 0;
          for (const entry of entryList.getEntries()) {
            if (!(entry as any).hadRecentInput) {
              clsValue += (entry as any).value;
            }
          }
          this.metrics.cumulativeLayoutShift = clsValue;
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });
        this.observers.push(clsObserver);
      } catch (e) {
        console.warn('CLS observer not supported');
      }
    }
  }

  start() {
    this.startTime = performance.now();
    this.metrics = {
      duration: 0,
      phaseTimes: {},
      errors: [],
      retryCount: 0,
      userInteractions: {
        skips: 0,
        keyboardEvents: 0,
        retries: 0,
      },
      deviceInfo: this.getDeviceInfo(),
    };
  }

  recordPhase(phase: string, duration: number) {
    this.phaseTimes[phase] = duration;
  }

  recordError(error: string) {
    if (!this.metrics.errors) {
      this.metrics.errors = [];
    }
    this.metrics.errors.push(error);
  }

  recordUserInteraction(type: 'skip' | 'keyboard' | 'retry') {
    if (!this.metrics.userInteractions) {
      this.metrics.userInteractions = { skips: 0, keyboardEvents: 0, retries: 0 };
    }
    
    switch (type) {
      case 'skip':
        this.metrics.userInteractions.skips++;
        break;
      case 'keyboard':
        this.metrics.userInteractions.keyboardEvents++;
        break;
      case 'retry':
        this.metrics.userInteractions.retries++;
        this.metrics.retryCount = (this.metrics.retryCount || 0) + 1;
        break;
    }
  }

  end(): SplashPageMetrics & PerformanceMetrics {
    const endTime = performance.now();
    const totalDuration = endTime - this.startTime;

    const finalMetrics = {
      ...this.metrics,
      duration: totalDuration,
      phaseTimes: { ...this.phaseTimes },
      loadTime: totalDuration,
    } as SplashPageMetrics & PerformanceMetrics;

    // Cleanup observers
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];

    // Log metrics for development
    if (process.env.NODE_ENV === 'development') {
      console.log('SplashPage Performance Metrics:', finalMetrics);
    }

    // Send to analytics in production
    if (process.env.NODE_ENV === 'production') {
      this.sendMetrics(finalMetrics);
    }

    return finalMetrics;
  }

  private getDeviceInfo() {
    const ua = navigator.userAgent;
    const connection = (navigator as any).connection;
    const memory = (navigator as any).deviceMemory;

    return {
      userAgent: ua,
      platform: navigator.platform,
      connection: connection?.effectiveType || connection?. downlink ? 
        `${connection.effectiveType} (${connection.downlink}Mbps)` : 
        'unknown',
      memory: memory ? Number(memory) : undefined,
    };
  }

  private sendMetrics(metrics: SplashPageMetrics & PerformanceMetrics) {
    // Send to analytics service (e.g., Google Analytics, Mixpanel, etc.)
    try {
      // Example: Google Analytics 4
      if (typeof window !== 'undefined' && 'gtag' in window) {
        (window as any).gtag('event', 'splash_page_performance', {
          event_category: 'Performance',
          event_label: 'SplashPage',
          value: Math.round(metrics.duration),
          custom_parameters: {
            load_time: metrics.duration,
            retry_count: metrics.retryCount,
            skip_count: metrics.userInteractions.skips,
            error_count: metrics.errors?.length || 0,
          },
        });
      }

      // Example: Custom analytics endpoint
      if (process.env.VITE_ANALYTICS_ENDPOINT) {
        fetch(process.env.VITE_ANALYTICS_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            type: 'splash_page_performance',
            metrics,
            timestamp: new Date().toISOString(),
          }),
        }).catch(err => {
          console.warn('Failed to send analytics:', err);
        });
      }
    } catch (error) {
      console.warn('Failed to send performance metrics:', error);
    }
  }
}

// Singleton instance
export const performanceMonitor = new SplashPagePerformanceMonitor();

// Performance budget checks
export const checkPerformanceBudget = (metrics: PerformanceMetrics): boolean => {
  const budget = {
    loadTime: 5000, // 5 seconds
    firstContentfulPaint: 2000, // 2 seconds
    largestContentfulPaint: 4000, // 4 seconds
    cumulativeLayoutShift: 0.1, // 0.1
    firstInputDelay: 100, // 100ms
  };

  const violations: string[] = [];

  if (metrics.loadTime > budget.loadTime) {
    violations.push(`Load time exceeded budget: ${metrics.loadTime}ms > ${budget.loadTime}ms`);
  }

  if (metrics.firstContentfulPaint && metrics.firstContentfulPaint > budget.firstContentfulPaint) {
    violations.push(`FCP exceeded budget: ${metrics.firstContentfulPaint}ms > ${budget.firstContentfulPaint}ms`);
  }

  if (metrics.largestContentfulPaint && metrics.largestContentfulPaint > budget.largestContentfulPaint) {
    violations.push(`LCP exceeded budget: ${metrics.largestContentfulPaint}ms > ${budget.largestContentfulPaint}ms`);
  }

  if (metrics.cumulativeLayoutShift && metrics.cumulativeLayoutShift > budget.cumulativeLayoutShift) {
    violations.push(`CLS exceeded budget: ${metrics.cumulativeLayoutShift} > ${budget.cumulativeLayoutShift}`);
  }

  if (metrics.firstInputDelay && metrics.firstInputDelay > budget.firstInputDelay) {
    violations.push(`FID exceeded budget: ${metrics.firstInputDelay}ms > ${budget.firstInputDelay}ms`);
  }

  if (violations.length > 0) {
    console.warn('Performance budget violations:', violations);
    return false;
  }

  return true;
};

// Utility to measure function execution time
export const measureExecutionTime = <T>(fn: () => T, label?: string): T => {
  const start = performance.now();
  const result = fn();
  const end = performance.now();
  
  if (process.env.NODE_ENV === 'development' && label) {
    console.log(`${label} execution time: ${end - start}ms`);
  }
  
  return result;
};

// Utility to measure async function execution time
export const measureAsyncExecutionTime = async <T>(
  fn: () => Promise<T>, 
  label?: string
): Promise<T> => {
  const start = performance.now();
  const result = await fn();
  const end = performance.now();
  
  if (process.env.NODE_ENV === 'development' && label) {
    console.log(`${label} async execution time: ${end - start}ms`);
  }
  
  return result;
};