"""
Secure Headers Middleware for RPM Platform
OWASP-compliant security headers for healthcare applications
"""

from fastapi import Request, Response
from fastapi.middleware.base import BaseHTTPMiddleware
from starlette.middleware.base import HTTPResponse
from secure import SecureHeaders
import logging

logger = logging.getLogger(__name__)

class SecureHeadersMiddleware(BaseHTTPMiddleware):
    """Middleware to add OWASP-compliant security headers"""
    
    def __init__(self, app, https_only: bool = False):
        super().__init__(app)
        self.https_only = https_only
        
        # Configure secure headers
        self.secure = SecureHeaders(
            # HSTS (HTTP Strict Transport Security)
            hsts_max_age=31536000,  # 1 year
            hsts_include_subdomains=True,
            hsts_preload=True,
            
            # Content Security Policy
            csp={
                'default-src': "'self'",
                'script-src': "'self' 'unsafe-inline' 'unsafe-eval'",
                'style-src': "'self' 'unsafe-inline'",
                'img-src': "'self' data: https:',
                'font-src': "'self' data:',
                'connect-src': "'self' https://jnxftsxmmmllutqtlbhj.supabase.co https://rpm-platform-a2c6c.firebaseapp.com",
                'frame-ancestors': "'none'",
                'base-uri': "'self'",
                'form-action': "'self'",
                'upgrade-insecure-requests': True,
            },
            
            # Frame protection
            x_frame_options='DENY',
            
            # XSS protection
            x_xss_protection='1; mode=block',
            
            # Content type protection
            x_content_type_options='nosniff',
            
            # Referrer policy
            referrer_policy='strict-origin-when-cross-origin',
            
            # Permissions policy
            permissions={
                'geolocation': '()',
                'microphone': '()',
                'camera': '()',
                'payment': '()',
                'usb': '()',
                'magnetometer': '()',
                'gyroscope': '()',
                'accelerometer': '()',
            },
            
            # Server header removal
            server=False,
        )
    
    async def dispatch(self, request: Request, call_next):
        """Process request and add secure headers"""
        
        # Get response
        response = await call_next(request)
        
        # Only add secure headers in production or when HTTPS is used
        if self.https_only and not self._is_https(request):
            logger.warning("Skipping secure headers - not HTTPS")
            return response
        
        # Apply secure headers
        response.headers.update(self.secure.headers)
        
        # Add healthcare-specific headers
        response.headers['X-Healthcare-Compliance'] = 'HIPAA-aware'
        response.headers['X-Data-Protection'] = 'Enabled'
        
        # Remove server information
        if 'server' in response.headers:
            del response.headers['server']
        if 'x-powered-by' in response.headers:
            del response.headers['x-powered-by']
        
        return response
    
    def _is_https(self, request: Request) -> bool:
        """Check if request is using HTTPS"""
        # Check for HTTPS scheme
        if request.url.scheme == 'https':
            return True
        
        # Check for X-Forwarded-Proto header (behind load balancer)
        forwarded_proto = request.headers.get('x-forwarded-proto', '').lower()
        if forwarded_proto == 'https':
            return True
        
        # Check for X-Forwarded-SSL header
        forwarded_ssl = request.headers.get('x-forwarded-ssl', '').lower()
        if forwarded_ssl == 'on':
            return True
        
        return False

# Factory function for easy configuration
def create_secure_headers_middleware(
    https_only: bool = False,
    hsts_max_age: int = 31536000,
    custom_csp: dict = None
) -> SecureHeadersMiddleware:
    """Create secure headers middleware with custom configuration"""
    
    def middleware_factory(app):
        middleware = SecureHeadersMiddleware(app, https_only=https_only)
        
        # Override CSP if provided
        if custom_csp:
            middleware.secure.csp.update(custom_csp)
        
        # Override HSTS if provided
        if hsts_max_age != 31536000:
            middleware.secure.hsts_max_age = hsts_max_age
        
        return middleware
    
    return middleware_factory

# Development-safe middleware (less strict for development)
class DevelopmentSecureHeadersMiddleware(BaseHTTPMiddleware):
    """Less strict secure headers for development environment"""
    
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        
        # Basic security headers for development
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers['X-Frame-Options'] = 'DENY'
        response.headers['X-XSS-Protection'] = '1; mode=block'
        response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
        
        # Remove server info
        if 'server' in response.headers:
            del response.headers['server']
        if 'x-powered-by' in response.headers:
            del response.headers['x-powered-by']
        
        return response
