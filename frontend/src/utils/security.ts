// Security utilities and configurations
export interface SecurityConfig {
  allowedOrigins: string[];
  allowedMethods: string[];
  maxRequestSize: number;
  rateLimiting: {
    enabled: boolean;
    maxRequests: number;
    windowMs: number;
  };
  csrfProtection: boolean;
  contentSecurityPolicy: {
    'default-src': string;
    'script-src': string;
    'style-src': string;
    'img-src': string;
    'connect-src': string;
    'font-src': string;
    'object-src': string;
    'media-src': string;
    'frame-src': string;
  };
}

export class SecurityManager {
  private static instance: SecurityManager;
  private config: SecurityConfig;

  static getInstance(): SecurityManager {
    if (!SecurityManager.instance) {
      SecurityManager.instance = new SecurityManager();
    }
    return SecurityManager.instance;
  }

  constructor() {
    this.config = {
      allowedOrigins: [
        'http://localhost:5173',
        'http://localhost:5178',
        'https://rpm-platform.vercel.app',
        'https://rpm-platform.com'
      ],
      allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      maxRequestSize: 10 * 1024 * 1024, // 10MB
      rateLimiting: {
        enabled: true,
        maxRequests: 100,
        windowMs: 15 * 60 * 1000, // 15 minutes
      },
      csrfProtection: true,
      contentSecurityPolicy: {
        'default-src': "'self'",
        'script-src': "'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com",
        'style-src': "'self' 'unsafe-inline' https://fonts.googleapis.com",
        'img-src': "'self' data: https: blob:",
        'connect-src': "'self' https://api.rpm-platform.com https://www.google-analytics.com",
        'font-src': "'self' https://fonts.gstatic.com",
        'object-src': "'none'",
        'media-src': "'self'",
        'frame-src': "'none'"
      }
    };
  }

  // Input validation
  sanitizeInput(input: string): string {
    if (!input) return '';

    // Remove potentially dangerous characters
    return input
      .replace(/[<>]/g, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+=/gi, '')
      .trim();
  }

  // XSS prevention
  escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // CSRF token management
  generateCSRFToken(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, (byte: number) => byte.toString(16).padStart(2, '0')).join('');
  }

  // Rate limiting
  checkRateLimit(identifier: string): boolean {
    if (!this.config.rateLimiting.enabled) return true;

    const key = `rate_limit_${identifier}`;
    const requests = this.getRequestsFromStorage(key);
    const now = Date.now();

    // Remove old requests outside the window
    const validRequests = requests.filter(timestamp =>
      now - timestamp < this.config.rateLimiting.windowMs
    );

    if (validRequests.length >= this.config.rateLimiting.maxRequests) {
      return false;
    }

    // Add current request
    validRequests.push(now);
    this.setRequestsInStorage(key, validRequests);

    return true;
  }

  private getRequestsFromStorage(key: string): number[] {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  private setRequestsInStorage(key: string, requests: number[]): void {
    try {
      localStorage.setItem(key, JSON.stringify(requests));
    } catch {
      // Silently fail if localStorage is not available
    }
  }

  // Content Security Policy
  getCSPHeader(): string {
    const csp = this.config.contentSecurityPolicy;
    return Object.entries(csp)
      .map(([key, value]) => `${key} ${value}`)
      .join('; ');
  }

  // Security headers
  getSecurityHeaders(): Record<string, string> {
    return {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'Content-Security-Policy': this.getCSPHeader(),
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    };
  }

  // Validate file uploads
  validateFileUpload(file: File): { valid: boolean; error?: string } {
    const maxSize = this.config.maxRequestSize;
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];

    if (file.size > maxSize) {
      return { valid: false, error: 'File size exceeds maximum allowed size' };
    }

    if (!allowedTypes.includes(file.type)) {
      return { valid: false, error: 'File type not allowed' };
    }

    return { valid: true };
  }

  // Password strength validation
  validatePasswordStrength(password: string): {
    valid: boolean;
    score: number;
    feedback: string[]
  } {
    const feedback: string[] = [];
    let score = 0;

    if (password.length >= 8) {
      score += 1;
    } else {
      feedback.push('Password should be at least 8 characters long');
    }

    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) {
      score += 1;
    } else {
      feedback.push('Password should contain both uppercase and lowercase letters');
    }

    if (/\d/.test(password)) {
      score += 1;
    } else {
      feedback.push('Password should contain at least one number');
    }

    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      score += 1;
    } else {
      feedback.push('Password should contain at least one special character');
    }

    if (password.length >= 12) {
      score += 1;
    }

    return {
      valid: score >= 3,
      score,
      feedback
    };
  }

  // API request validation
  validateAPIRequest(url: string, method: string, headers: Record<string, string>): boolean {
    // Check if origin is allowed
    const origin = headers['origin'];
    if (origin && !this.config.allowedOrigins.includes(origin)) {
      return false;
    }

    // Check if method is allowed
    if (!this.config.allowedMethods.includes(method.toUpperCase())) {
      return false;
    }

    // Check content length
    const contentLength = parseInt(headers['content-length'] || '0');
    if (contentLength > this.config.maxRequestSize) {
      return false;
    }

    return true;
  }

  // Session security
  validateSession(session: any): boolean {
    if (!session) return false;

    // Check session expiration
    if (session.expiresAt && Date.now() > session.expiresAt) {
      return false;
    }

    // Check session integrity
    if (!session.userId || !session.token) {
      return false;
    }

    return true;
  }

  // Log security events
  logSecurityEvent(event: string, details: any): void {
    const securityLog = {
      timestamp: new Date().toISOString(),
      event,
      details,
      userAgent: navigator.userAgent,
      ip: this.getClientIP(),
    };

    // Send to security monitoring service
    this.sendToSecurityMonitoring(securityLog);

    // Log to console in development
    if (import.meta.env.MODE === 'development') {
      console.warn('Security Event:', securityLog);
    }
  }

  private getClientIP(): string {
    // In a real application, this would come from the server
    return 'client-ip';
  }

  private sendToSecurityMonitoring(_log: any): void {
    // Send to security monitoring service (e.g., Sentry, custom endpoint)
    // This is a placeholder for actual implementation
  }
}

// Security utility functions
export const createSecureHeaders = (): Record<string, string> => {
  const securityManager = SecurityManager.getInstance();
  return securityManager.getSecurityHeaders();
};

export const validateUserInput = (input: string, type: 'email' | 'phone' | 'text' = 'text'): boolean => {
  const sanitized = SecurityManager.getInstance().sanitizeInput(input);

  switch (type) {
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sanitized);
    case 'phone':
      return /^[\d\s\-\+\(\)]+$/.test(sanitized) && sanitized.length >= 10;
    case 'text':
      return sanitized.length > 0 && sanitized.length <= 1000;
    default:
      return false;
  }
};

// Initialize security
export const initializeSecurity = (): void => {
  const securityManager = SecurityManager.getInstance();

  // Add security headers to all requests
  const originalFetch = window.fetch;
  window.fetch = async (input, init) => {
    const headers = {
      ...init?.headers,
      ...createSecureHeaders(),
    };

    return originalFetch(input, { ...init, headers });
  };

  // Log security events
  window.addEventListener('error', (event) => {
    securityManager.logSecurityEvent('javascript_error', {
      message: event.message,
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    securityManager.logSecurityEvent('unhandled_promise_rejection', {
      reason: event.reason,
    });
  });
};
