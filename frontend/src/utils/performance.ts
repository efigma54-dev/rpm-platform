// Performance monitoring utilities
export interface PerformanceMetrics {
  pageLoadTime: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  cumulativeLayoutShift: number;
  firstInputDelay: number;
  timeToInteractive: number;
}

export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: Partial<PerformanceMetrics> = {};
  private observers: PerformanceObserver[] = [];

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  startMonitoring(): void {
    this.measurePageLoad();
    this.observeWebVitals();
    this.observeResourceTiming();
    this.observeNavigationTiming();
  }

  private measurePageLoad(): void {
    window.addEventListener('load', () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      this.metrics.pageLoadTime = navigation.loadEventEnd - navigation.fetchStart;
      this.metrics.timeToInteractive = navigation.domInteractive - navigation.fetchStart;
    });
  }

  private observeWebVitals(): void {
    // First Contentful Paint
    this.observePerformanceEntry('paint', (entries) => {
      const fcp = entries.find(entry => entry.name === 'first-contentful-paint');
      if (fcp) {
        this.metrics.firstContentfulPaint = fcp.startTime;
      }
    });

    // Largest Contentful Paint
    this.observePerformanceEntry('largest-contentful-paint', (entries) => {
      const lcp = entries[entries.length - 1];
      this.metrics.largestContentfulPaint = lcp.startTime;
    });

    // Cumulative Layout Shift
    this.observePerformanceEntry('layout-shift', (entries) => {
      const cls = entries.reduce((sum, entry) => sum + (entry as any).value, 0);
      this.metrics.cumulativeLayoutShift = cls;
    });

    // First Input Delay
    this.observePerformanceEntry('first-input', (entries) => {
      const fid = entries[0];
      this.metrics.firstInputDelay = (fid as any).processingStart - fid.startTime;
    });
  }

  private observePerformanceEntry(type: string, callback: (entries: PerformanceEntry[]) => void): void {
    try {
      const observer = new PerformanceObserver((list) => {
        callback(list.getEntries());
      });
      observer.observe({ type, buffered: true });
      this.observers.push(observer);
    } catch (error) {
      console.warn(`Performance monitoring for ${type} not supported:`, error);
    }
  }

  private observeResourceTiming(): void {
    this.observePerformanceEntry('resource', (entries) => {
      const resources = entries as PerformanceResourceTiming[];
      const slowResources = resources.filter(resource =>
        resource.duration > 1000 // Resources taking more than 1 second
      );

      if (slowResources.length > 0) {
        console.warn('Slow resources detected:', slowResources);
      }
    });
  }

  private observeNavigationTiming(): void {
    this.observePerformanceEntry('navigation', (entries) => {
      const navigation = entries[0] as PerformanceNavigationTiming;
      console.log('Navigation timing:', {
        dns: navigation.domainLookupEnd - navigation.domainLookupStart,
        tcp: navigation.connectEnd - navigation.connectStart,
        ssl: navigation.secureConnectionStart > 0 ?
          navigation.connectEnd - navigation.secureConnectionStart : 0,
        ttfb: navigation.responseStart - navigation.requestStart,
        download: navigation.responseEnd - navigation.responseStart,
        domProcessing: navigation.domComplete - navigation.fetchStart,
      });
    });
  }

  getMetrics(): PerformanceMetrics {
    return {
      pageLoadTime: this.metrics.pageLoadTime || 0,
      firstContentfulPaint: this.metrics.firstContentfulPaint || 0,
      largestContentfulPaint: this.metrics.largestContentfulPaint || 0,
      cumulativeLayoutShift: this.metrics.cumulativeLayoutShift || 0,
      firstInputDelay: this.metrics.firstInputDelay || 0,
      timeToInteractive: this.metrics.timeToInteractive || 0,
    };
  }

  stopMonitoring(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }

  // Report metrics to analytics service
  reportMetrics(): void {
    const metrics = this.getMetrics();

    // Report metrics to analytics service (e.g., Google Analytics, New Relic, etc.)
    if (typeof (window as any).gtag !== 'undefined') {
      (window as any).gtag('event', 'web_vitals', {
        event_category: 'performance',
        event_label: 'page_load',
        value: metrics.pageLoadTime,
        custom_map: {
          fcp: metrics.firstContentfulPaint,
          lcp: metrics.largestContentfulPaint,
          cls: metrics.cumulativeLayoutShift,
          fid: metrics.firstInputDelay,
          tti: metrics.timeToInteractive,
        }
      });
    }

    // Log to console in development
    if (import.meta.env.MODE === 'development') {
      console.table(metrics);
    }
  }
}

// Performance optimization utilities
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Lazy loading utilities
export const lazyLoadImage = (img: HTMLImageElement, src: string): void => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          img.src = src;
          observer.unobserve(img);
        }
      });
    },
    { rootMargin: '50px' }
  );
  observer.observe(img);
};

// Bundle size monitoring
export const measureBundleSize = (): void => {
  if (import.meta.env.MODE === 'development') {
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    const jsResources = resources.filter(resource => resource.name.endsWith('.js'));
    const cssResources = resources.filter(resource => resource.name.endsWith('.css'));

    const jsSize = jsResources.reduce((total, resource) => total + resource.transferSize, 0);
    const cssSize = cssResources.reduce((total, resource) => total + resource.transferSize, 0);

    console.log('Bundle sizes:', {
      js: `${(jsSize / 1024).toFixed(2)} KB`,
      css: `${(cssSize / 1024).toFixed(2)} KB`,
      total: `${((jsSize + cssSize) / 1024).toFixed(2)} KB`
    });
  }
};

// Initialize performance monitoring
export const initializePerformanceMonitoring = (): void => {
  const monitor = PerformanceMonitor.getInstance();
  monitor.startMonitoring();

  // Expose metrics globally for tests
  (window as any).performanceMetrics = monitor.getMetrics();

  // Update metrics periodically for tests
  setInterval(() => {
    (window as any).performanceMetrics = monitor.getMetrics();
  }, 1000);

  // Report metrics when page is fully loaded
  window.addEventListener('load', () => {
    setTimeout(() => {
      monitor.reportMetrics();
      measureBundleSize();
      (window as any).performanceMetrics = monitor.getMetrics();
    }, 1000);
  });
};
