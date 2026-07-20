"""
Enhanced Rate Limiting for RPM Platform
Specialized rate limiting for authentication endpoints
"""

from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from fastapi import Request, HTTPException, status
from typing import Callable
import redis
import json
import time
from datetime import datetime, timedelta

# Initialize limiter
limiter = Limiter(key_func=get_remote_address)

# Enhanced rate limiting for different endpoints
class RateLimitMiddleware:
    """Enhanced rate limiting with Redis backend for production"""
    
    def __init__(self):
        self.redis_client = None
        self._init_redis()
    
    def _init_redis(self):
        """Initialize Redis client for distributed rate limiting"""
        try:
            import os
            redis_url = os.getenv("REDIS_URL", "redis://localhost:6379")
            self.redis_client = redis.from_url(redis_url, decode_responses=True)
            # Test connection
            self.redis_client.ping()
        except Exception:
            # Fallback to memory-based rate limiting
            self.redis_client = None
    
    def get_rate_limit_key(self, request: Request, endpoint_type: str) -> str:
        """Generate rate limit key for specific endpoint type"""
        ip = get_remote_address(request)
        date = datetime.now().strftime("%Y-%m-%d")
        return f"rate_limit:{endpoint_type}:{ip}:{date}"
    
    def check_rate_limit(self, request: Request, limit: int, window: int, endpoint_type: str) -> bool:
        """
        Check if request exceeds rate limit
        Args:
            request: FastAPI request
            limit: Number of requests allowed
            window: Time window in seconds
            endpoint_type: Type of endpoint (auth, api, etc.)
        """
        key = self.get_rate_limit_key(request, endpoint_type)
        
        if self.redis_client:
            return self._check_redis_rate_limit(key, limit, window)
        else:
            return self._check_memory_rate_limit(key, limit, window)
    
    def _check_redis_rate_limit(self, key: str, limit: int, window: int) -> bool:
        """Check rate limit using Redis"""
        try:
            current = self.redis_client.get(key)
            if current is None:
                # First request in window
                self.redis_client.setex(key, window, 1)
                return True
            else:
                current_count = int(current)
                if current_count >= limit:
                    return False
                else:
                    self.redis_client.incr(key)
                    return True
        except Exception:
            return True  # Fail open
    
    def _check_memory_rate_limit(self, key: str, limit: int, window: int) -> bool:
        """Fallback memory-based rate limiting"""
        # Simple in-memory rate limiting (not distributed)
        if not hasattr(self, '_memory_store'):
            self._memory_store = {}
        
        now = time.time()
        if key in self._memory_store:
            requests, window_start = self._memory_store[key]
            if now - window_start > window:
                # Window expired, reset
                self._memory_store[key] = ([now], now)
                return True
            elif len(requests) >= limit:
                return False
            else:
                requests.append(now)
                return True
        else:
            self._memory_store[key] = ([now], now)
            return True

# Rate limiting configurations
RATE_LIMITS = {
    "auth_login": {"limit": 5, "window": 300},      # 5 login attempts per 5 minutes
    "auth_register": {"limit": 3, "window": 300},   # 3 registrations per 5 minutes
    "auth_reset": {"limit": 3, "window": 3600},     # 3 password resets per hour
    "api_general": {"limit": 100, "window": 60},    # 100 API calls per minute
    "api_heavy": {"limit": 10, "window": 60},       # 10 heavy operations per minute
}

# Enhanced rate limit decorator
def enhanced_rate_limit(limit: int, window: int, endpoint_type: str = "api_general"):
    """Enhanced rate limiting decorator with Redis support"""
    def decorator(func: Callable):
        rate_middleware = RateLimitMiddleware()
        
        async def wrapper(request: Request, *args, **kwargs):
            if not rate_middleware.check_rate_limit(request, limit, window, endpoint_type):
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail={
                        "error": "Rate limit exceeded",
                        "limit": limit,
                        "window": window,
                        "endpoint_type": endpoint_type,
                        "retry_after": window
                    }
                )
            return await func(request, *args, **kwargs)
        
        return wrapper
    return decorator

# Specific rate limit decorators for different endpoint types
auth_login_limit = enhanced_rate_limit(
    limit=RATE_LIMITS["auth_login"]["limit"],
    window=RATE_LIMITS["auth_login"]["window"],
    endpoint_type="auth_login"
)

auth_register_limit = enhanced_rate_limit(
    limit=RATE_LIMITS["auth_register"]["limit"],
    window=RATE_LIMITS["auth_register"]["window"],
    endpoint_type="auth_register"
)

auth_reset_limit = enhanced_rate_limit(
    limit=RATE_LIMITS["auth_reset"]["limit"],
    window=RATE_LIMITS["auth_reset"]["window"],
    endpoint_type="auth_reset"
)

api_general_limit = enhanced_rate_limit(
    limit=RATE_LIMITS["api_general"]["limit"],
    window=RATE_LIMITS["api_general"]["window"],
    endpoint_type="api_general"
)

api_heavy_limit = enhanced_rate_limit(
    limit=RATE_LIMITS["api_heavy"]["limit"],
    window=RATE_LIMITS["api_heavy"]["window"],
    endpoint_type="api_heavy"
)
