// Performance optimization utilities
import React from 'react';

export interface OptimizationMetrics {
  bundleSize: number;
  loadTime: number;
  renderTime: number;
  memoryUsage: number;
  cacheHitRate: number;
  imageOptimization: number;
  fontOptimization: number;
  codeSplitting: number;
}

export class PerformanceOptimizer {
  private static instance: PerformanceOptimizer;
  private metrics: OptimizationMetrics | null = null;
  private mediaQuery: string = 'all';
  private observer: PerformanceObserver | null = null;

  static getInstance(): PerformanceOptimizer {
    if (!PerformanceOptimizer.instance) {
      PerformanceOptimizer.instance = new PerformanceOptimizer();
    }
    return PerformanceOptimizer.instance;
  }

  constructor() {
    this.metrics = {
      bundleSize: 0,
      loadTime: 0,
      renderTime: 0,
      memoryUsage: 0,
      cacheHitRate: 0,
      imageOptimization: 0,
      fontOptimization: 0,
      codeSplitting: 0,
    };
  }

  // Initialize performance optimization
  initialize(): void {
    this.measureBundleSize();
    this.measureLoadPerformance();
    this.measureRenderPerformance();
    this.measureResourceUsage();
    this.optimizeImages();
    this.optimizeFonts();
    this.setupServiceWorker();
  }

  private measureBundleSize(): void {
    if (import.meta.env.MODE === 'development' && this.metrics) {
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      const jsResources = resources.filter(r => r.name.endsWith('.js'));
      const cssResources = resources.filter(r => r.name.endsWith('.css'));

      const jsSize = jsResources.reduce((total, r) => total + r.transferSize, 0);
      const cssSize = cssResources.reduce((total, r) => total + r.transferSize, 0);

      this.metrics.bundleSize = jsSize + cssSize;

      console.log(`Bundle size: ${(this.metrics.bundleSize / 1024).toFixed(2)} KB`);

      if (this.metrics.bundleSize > 500 * 1024) { // 500KB threshold
        console.warn('Bundle size exceeds recommended limit');
      }
    }
  }

  private measureLoadPerformance(): void {
    window.addEventListener('load', () => {
      if (this.metrics) {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        this.metrics.loadTime = navigation.loadEventEnd - navigation.fetchStart;

        console.log(`Page load time: ${this.metrics.loadTime}ms`);

        if (this.metrics.loadTime > 3000) {
          console.warn('Page load time exceeds recommended limit');
        }
      }
    });
  }

  private measureRenderPerformance(): void {
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry) => {
            if (entry.entryType === 'paint') {
              if (entry.name === 'first-contentful-paint') {
                console.log(`First Contentful Paint: ${entry.startTime}ms`);
              }
            }

            if (entry.entryType === 'largest-contentful-paint') {
              console.log(`Largest Contentful Paint: ${entry.startTime}ms`);
            }

            if (entry.entryType === 'layout-shift') {
              const clsValue = (entry as any).value;
              console.log(`Cumulative Layout Shift: ${clsValue}`);
            }
          });
        });

        observer.observe({ entryTypes: ['paint', 'largest-contentful-paint', 'layout-shift'] });
        this.observer = observer;
      } catch (error) {
        console.warn('Performance monitoring not fully supported:', error);
      }
    }
  }

  private measureResourceUsage(): void {
    // Memory usage
    if ('memory' in performance && this.metrics) {
      const memory = (performance as any).memory;
      this.metrics.memoryUsage = memory.usedJSHeapSize;

      console.log(`Memory usage: ${(this.metrics.memoryUsage / 1024 / 1024).toFixed(2)} MB`);
    }

    // Monitor memory leaks
    setInterval(() => {
      if ('memory' in performance && this.metrics) {
        const memory = (performance as any).memory;
        const currentUsage = memory.usedJSHeapSize;

        if (currentUsage > this.metrics.memoryUsage * 1.5) {
          console.warn('Potential memory leak detected');
        }
      }
    }, 30000); // Check every 30 seconds
  }

  private optimizeImages(): void {
    // Lazy load images
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          img.src = img.dataset.src!;
          img.removeAttribute('data-src');
          imageObserver.unobserve(img);
        }
      });
    });

    images.forEach((img) => imageObserver.observe(img));
  }

  private optimizeFonts(): void {
    // Preload critical fonts
    const fontLink = document.createElement('link');
    fontLink.rel = 'preload';
    fontLink.href = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap';
    fontLink.as = 'style';
    document.head.appendChild(fontLink);

    // Load fonts asynchronously
    const asyncFontLink = document.createElement('link');
    asyncFontLink.rel = 'stylesheet';
    asyncFontLink.href = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap';
    asyncFontLink.media = 'print';
    asyncFontLink.onload = function () {
      (this as HTMLLinkElement).media = 'all';
    };
    document.head.appendChild(asyncFontLink);
  }

  private setupServiceWorker(): void {
    if ('serviceWorker' in navigator && import.meta.env.MODE === 'production') {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('Service Worker registered:', registration);
        })
        .catch((error) => {
          console.log('Service Worker registration failed:', error);
        });
    }
  }

  // Code splitting optimization
  optimizeCodeSplitting(): void {
    // Dynamic imports for heavy components
    const heavyComponents = [
      () => import('../components/InteractiveHealthDashboard'),
      () => import('../components/PatientRecoveryMonitoring'),
      () => import('../pages/ReportsPage'),
    ];

    heavyComponents.forEach((importFn, index) => {
      setTimeout(() => {
        importFn().catch(() => {
          // Silently fail - component will be loaded when needed
        });
      }, index * 1000); // Stagger preloading
    });
  }

  // Cache optimization
  optimizeCaching(): void {
    // Cache API responses
    if ('caches' in window) {
      const cacheName = 'rpm-platform-cache-v1';

      caches.open(cacheName).then((cache) => {
        // Cache critical resources
        const criticalResources = [
          '/',
          '/specialists',
          '/dashboard',
          '/static/js/main.js',
          '/static/css/main.css',
        ];

        criticalResources.forEach((resource) => {
          cache.add(resource).catch(() => {
            // Silently fail if resource is not available
          });
        });
      });
    }
  }

  // Network optimization
  optimizeNetwork(): void {
    // Enable HTTP/2 Server Push for critical resources
    const linkElements = document.querySelectorAll('link[rel="preload"]');
    linkElements.forEach((link) => {
      if (link instanceof HTMLLinkElement) {
        link.setAttribute('as', 'script');
      }
    });

    // Minimize network requests
    this.batchApiRequests();
  }

  private batchApiRequests(): void {
    // Batch multiple API requests into single request
    const originalFetch = window.fetch;

    window.fetch = async (input, init) => {
      // Implement request batching logic here
      return originalFetch(input, init);
    };
  }

  // Get current metrics
  getMetrics(): OptimizationMetrics {
    return this.metrics ? { ...this.metrics } : {
      bundleSize: 0,
      loadTime: 0,
      renderTime: 0,
      memoryUsage: 0,
      cacheHitRate: 0,
      imageOptimization: 0,
      fontOptimization: 0,
      codeSplitting: 0,
    };
  }

  // Generate performance report
  generateReport(): {
    grade: 'A' | 'B' | 'C' | 'D' | 'F';
    metrics: OptimizationMetrics;
    recommendations: string[];
  } {
    const recommendations: string[] = [];
    let score = 100;

    // Bundle size evaluation
    if (this.metrics && this.metrics.bundleSize > 500 * 1024) {
      recommendations.push('Consider code splitting to reduce bundle size');
      score -= 20;
    }

    // Load time evaluation
    if (this.metrics && this.metrics.loadTime > 3000) {
      recommendations.push('Optimize images and enable compression');
      score -= 15;
    }

    // Memory usage evaluation
    if (this.metrics && this.metrics.memoryUsage > 50 * 1024 * 1024) { // 50MB
      recommendations.push('Investigate memory leaks and optimize data structures');
      score -= 15;
    }

    let grade: 'A' | 'B' | 'C' | 'D' | 'F';
    if (score >= 90) grade = 'A';
    else if (score >= 80) grade = 'B';
    else if (score >= 70) grade = 'C';
    else if (score >= 60) grade = 'D';
    else grade = 'F';

    return {
      grade,
      metrics: this.getMetrics(),
      recommendations,
    };
  }
}

// Initialize performance optimization
export const initializePerformanceOptimization = (): void => {
  const optimizer = PerformanceOptimizer.getInstance();
  optimizer.initialize();

  // Run optimizations after page load
  window.addEventListener('load', () => {
    setTimeout(() => {
      optimizer.optimizeCodeSplitting();
      optimizer.optimizeCaching();
      optimizer.optimizeNetwork();

      const report = optimizer.generateReport();
      console.log('Performance Report:', report);
    }, 2000);
  });
};

// Performance monitoring hook
export const usePerformanceMonitoring = () => {
  const [metrics, setMetrics] = React.useState<OptimizationMetrics | null>(null);
  const [report, setReport] = React.useState<any>(null);

  React.useEffect(() => {
    const optimizer = PerformanceOptimizer.getInstance();

    const updateMetrics = () => {
      setMetrics(optimizer.getMetrics());
      setReport(optimizer.generateReport());
    };

    updateMetrics();
    const interval = setInterval(updateMetrics, 5000);

    return () => clearInterval(interval);
  }, []);

  return { metrics, report };
};
