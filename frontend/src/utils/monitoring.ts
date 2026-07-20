// Production monitoring and analytics utilities
export interface MonitoringConfig {
  enabled: boolean;
  apiEndpoint: string;
  apiKey: string;
  environment: 'development' | 'staging' | 'production';
  sampleRate: number;
}

export interface ErrorReport {
  timestamp: string;
  message: string;
  stack?: string;
  userAgent: string;
  url: string;
  userId?: string;
  sessionId: string;
  environment: string;
}

export interface PerformanceReport {
  timestamp: string;
  metrics: {
    pageLoad: number;
    firstContentfulPaint: number;
    largestContentfulPaint: number;
    cumulativeLayoutShift: number;
    firstInputDelay: number;
  };
  userAgent: string;
  url: string;
  userId?: string;
  sessionId: string;
}

export class ProductionMonitor {
  private static instance: ProductionMonitor;
  private config: MonitoringConfig;
  private sessionId: string;
  private errorQueue: ErrorReport[] = [];
  private performanceQueue: PerformanceReport[] = [];

  static getInstance(): ProductionMonitor {
    if (!ProductionMonitor.instance) {
      ProductionMonitor.instance = new ProductionMonitor();
    }
    return ProductionMonitor.instance;
  }

  constructor() {
    this.sessionId = this.generateSessionId();
    this.config = {
      enabled: import.meta.env.MODE === 'production',
      apiEndpoint: import.meta.env.VITE_MONITORING_ENDPOINT || 'https://monitoring.rpm-platform.com/api',
      apiKey: import.meta.env.VITE_MONITORING_API_KEY || '',
      environment: (import.meta.env.MODE as 'development' | 'staging' | 'production') || 'development',
      sampleRate: 0.1, // Sample 10% of users
    };
  }

  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Initialize monitoring
  initialize(): void {
    if (!this.config.enabled) return;

    this.setupErrorHandling();
    this.setupPerformanceMonitoring();
    this.setupUserTracking();
    this.startPeriodicReporting();
  }

  private setupErrorHandling(): void {
    // Global error handler
    window.addEventListener('error', (event) => {
      this.reportError({
        timestamp: new Date().toISOString(),
        message: event.message,
        stack: event.error?.stack,
        userAgent: navigator.userAgent,
        url: window.location.href,
        sessionId: this.sessionId,
        environment: this.config.environment,
      });
    });

    // Unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.reportError({
        timestamp: new Date().toISOString(),
        message: `Unhandled Promise Rejection: ${event.reason}`,
        stack: event.reason?.stack,
        userAgent: navigator.userAgent,
        url: window.location.href,
        sessionId: this.sessionId,
        environment: this.config.environment,
      });
    });
  }

  private setupPerformanceMonitoring(): void {
    // Monitor page load performance
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry) => {
            if (entry.entryType === 'navigation') {
              const navEntry = entry as PerformanceNavigationTiming;
              this.reportPerformance({
                timestamp: new Date().toISOString(),
                metrics: {
                  pageLoad: navEntry.loadEventEnd - navEntry.fetchStart,
                  firstContentfulPaint: 0, // Will be populated by other observers
                  largestContentfulPaint: 0,
                  cumulativeLayoutShift: 0,
                  firstInputDelay: 0,
                },
                userAgent: navigator.userAgent,
                url: window.location.href,
                sessionId: this.sessionId,
              });
            }
          });
        });
        observer.observe({ entryTypes: ['navigation'] });
      } catch (error) {
        console.warn('Performance monitoring not fully supported:', error);
      }
    }
  }

  private setupUserTracking(): void {
    // Track page views
    this.trackPageView();

    // Track user interactions
    this.setupInteractionTracking();
  }

  private setupInteractionTracking(): void {
    // Track clicks on important elements
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      const trackableElements = ['button', 'a', 'input[type="submit"]'];

      if (trackableElements.includes(target.tagName.toLowerCase())) {
        this.trackInteraction('click', {
          element: target.tagName,
          text: target.textContent?.substring(0, 50),
          id: target.id,
          class: target.className,
        });
      }
    });

    // Track form submissions
    document.addEventListener('submit', (event) => {
      const form = event.target as HTMLFormElement;
      this.trackInteraction('form_submit', {
        formId: form.id,
        formClass: form.className,
      });
    });
  }

  private startPeriodicReporting(): void {
    // Send queued data every 30 seconds
    setInterval(() => {
      this.flushQueues();
    }, 30000);

    // Send data when page is unloaded
    window.addEventListener('beforeunload', () => {
      this.flushQueues();
    });
  }

  // Error reporting
  reportError(error: Partial<ErrorReport>): void {
    if (!this.config.enabled || Math.random() > this.config.sampleRate) return;

    const errorReport: ErrorReport = {
      timestamp: new Date().toISOString(),
      message: error.message || 'Unknown error',
      stack: error.stack,
      userAgent: navigator.userAgent,
      url: window.location.href,
      userId: this.getUserId(),
      sessionId: this.sessionId,
      environment: this.config.environment,
    };

    this.errorQueue.push(errorReport);

    // Send immediately for critical errors
    if (error.message?.includes('ChunkLoadError') || error.message?.includes('Network')) {
      this.sendErrorReport([errorReport]);
    }
  }

  // Performance reporting
  reportPerformance(performance: Partial<PerformanceReport>): void {
    if (!this.config.enabled || Math.random() > this.config.sampleRate) return;

    const performanceReport: PerformanceReport = {
      timestamp: new Date().toISOString(),
      metrics: performance.metrics || {
        pageLoad: 0,
        firstContentfulPaint: 0,
        largestContentfulPaint: 0,
        cumulativeLayoutShift: 0,
        firstInputDelay: 0,
      },
      userAgent: navigator.userAgent,
      url: window.location.href,
      userId: this.getUserId(),
      sessionId: this.sessionId,
    };

    this.performanceQueue.push(performanceReport);
  }

  // User interaction tracking
  trackPageView(): void {
    if (!this.config.enabled) return;

    this.sendAnalytics({
      type: 'page_view',
      timestamp: new Date().toISOString(),
      url: window.location.href,
      referrer: document.referrer,
      userAgent: navigator.userAgent,
      userId: this.getUserId(),
      sessionId: this.sessionId,
    });
  }

  trackInteraction(action: string, data: any): void {
    if (!this.config.enabled) return;

    this.sendAnalytics({
      type: 'interaction',
      timestamp: new Date().toISOString(),
      action,
      data,
      url: window.location.href,
      userId: this.getUserId(),
      sessionId: this.sessionId,
    });
  }

  private getUserId(): string | undefined {
    // Get user ID from authentication context
    try {
      const authData = localStorage.getItem('authData');
      if (authData) {
        const parsed = JSON.parse(authData);
        return parsed.user?.id;
      }
    } catch {
      // Silently fail
    }
    return undefined;
  }

  private flushQueues(): void {
    if (this.errorQueue.length > 0) {
      this.sendErrorReport([...this.errorQueue]);
      this.errorQueue = [];
    }

    if (this.performanceQueue.length > 0) {
      this.sendPerformanceReport([...this.performanceQueue]);
      this.performanceQueue = [];
    }
  }

  private async sendErrorReport(errors: ErrorReport[]): Promise<void> {
    try {
      const response = await fetch(`${this.config.apiEndpoint}/errors`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': this.config.apiKey,
        },
        body: JSON.stringify({ errors }),
      });

      if (!response.ok) {
        console.warn('Failed to send error report:', response.statusText);
      }
    } catch (error) {
      console.warn('Error sending error report:', error);
    }
  }

  private async sendPerformanceReport(reports: PerformanceReport[]): Promise<void> {
    try {
      const response = await fetch(`${this.config.apiEndpoint}/performance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': this.config.apiKey,
        },
        body: JSON.stringify({ reports }),
      });

      if (!response.ok) {
        console.warn('Failed to send performance report:', response.statusText);
      }
    } catch (error) {
      console.warn('Error sending performance report:', error);
    }
  }

  private async sendAnalytics(event: any): Promise<void> {
    try {
      const response = await fetch(`${this.config.apiEndpoint}/analytics`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': this.config.apiKey,
        },
        body: JSON.stringify({ events: [event] }),
      });

      if (!response.ok) {
        console.warn('Failed to send analytics:', response.statusText);
      }
    } catch (error) {
      console.warn('Error sending analytics:', error);
    }
  }

  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.apiEndpoint}/health`, {
        method: 'GET',
        headers: {
          'X-API-Key': this.config.apiKey,
        },
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  // Get monitoring status
  getStatus(): {
    enabled: boolean;
    queueSizes: { errors: number; performance: number };
    lastReport?: string;
  } {
    return {
      enabled: this.config.enabled,
      queueSizes: {
        errors: this.errorQueue.length,
        performance: this.performanceQueue.length,
      },
    };
  }
}

// Initialize production monitoring
export const initializeProductionMonitoring = (): void => {
  const monitor = ProductionMonitor.getInstance();
  monitor.initialize();

  // Set up global error boundary integration
  if (typeof window !== 'undefined') {
    (window as any).__rpmMonitor = monitor;
  }
};

// Export for manual usage
export const monitor = ProductionMonitor.getInstance();
