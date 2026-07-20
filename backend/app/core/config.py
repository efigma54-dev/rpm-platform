"""
Configuration settings for RPM Platform
Secure configuration management with validation
"""
import secrets
from typing import List, Optional
from pydantic_settings import BaseSettings
from pydantic import Field, ConfigDict, field_validator
from functools import lru_cache


class Settings(BaseSettings):
    """
    Application settings with security defaults
    """
    
    model_config = ConfigDict(
        extra="ignore",
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False
    )
    
    # Application Settings
    app_name: str = Field(default="RPM Platform API", description="Application name")
    app_version: str = Field(default="1.0.0", description="Application version")
    app_env: str = Field(default="development", description="Environment (development/staging/production)")
    debug: bool = Field(default=False, description="Debug mode")
    
    # Additional Application Settings (from .env)
    environment: str = Field(default="development", description="Environment alias")
    api_v1_str: str = Field(default="/api/v1", description="API v1 prefix")
    cors_origins: str = Field(default="[]", description="CORS origins as JSON string")
    
    # Security Settings
    secret_key: str = Field(default="dev-secret-key-change-in-production-32-chars-min", description="Secret key for JWT tokens")
    algorithm: str = Field(default="HS256", description="JWT algorithm")
    access_token_expire_minutes: int = Field(default=30, description="Access token expiration in minutes")
    refresh_token_expire_days: int = Field(default=7, description="Refresh token expiration in days")
    
    # Database Settings
    database_url: Optional[str] = Field(default=None, description="Database connection URL")
    
    # Supabase Settings
    supabase_url: str = Field(default="https://demo.supabase.co", description="Supabase project URL")
    supabase_service_key: Optional[str] = Field(default=None, description="Supabase service role key")
    supabase_service_role_key: Optional[str] = Field(default=None, description="Supabase service role key (alias)")
    supabase_jwt_secret: str = Field(default="demo-jwt-secret", description="Supabase JWT secret")
    
    # Firebase Settings
    firebase_project_id: Optional[str] = Field(default=None, description="Firebase project ID")
    firebase_private_key: Optional[str] = Field(default=None, description="Firebase private key")
    firebase_client_email: Optional[str] = Field(default=None, description="Firebase client email")
    firebase_web_api_key: Optional[str] = Field(default=None, description="Firebase web API key")
    
    # Additional Firebase Settings (from .env)
    firebase_private_key_id: Optional[str] = Field(default=None, description="Firebase private key ID")
    firebase_client_id: Optional[str] = Field(default=None, description="Firebase client ID")
    firebase_auth_uri: Optional[str] = Field(default=None, description="Firebase auth URI")
    firebase_token_uri: Optional[str] = Field(default=None, description="Firebase token URI")
    firebase_auth_provider_x509_cert_url: Optional[str] = Field(default=None, description="Firebase auth provider X509 cert URL")
    firebase_client_x509_cert_url: Optional[str] = Field(default=None, description="Firebase client X509 cert URL")
    
    # Authentication Settings
    firebase_google_client_id: Optional[str] = Field(default=None, description="Google OAuth client ID")
    firebase_google_client_secret: Optional[str] = Field(default=None, description="Google OAuth client secret")
    firebase_phone_auth_enabled: bool = Field(default=True, description="Phone authentication enabled")
    firebase_recaptcha_site_key: Optional[str] = Field(default=None, description="reCAPTCHA site key")
    firebase_recaptcha_secret_key: Optional[str] = Field(default=None, description="reCAPTCHA secret key")
    
    # AI Settings
    groq_api_key: Optional[str] = Field(default=None, description="Groq API key")
    
    # CORS Settings
    allowed_origins: List[str] = Field(
        default=["http://localhost:5173", "http://localhost:5174"],
        description="Allowed CORS origins"
    )
    
    # Rate Limiting
    rate_limit_requests: int = Field(default=100, description="Rate limit requests per window")
    rate_limit_window: int = Field(default=60, description="Rate limit window in seconds")
    
    # Logging
    log_level: str = Field(default="INFO", description="Logging level")
    
    # Monitoring
    sentry_dsn: Optional[str] = Field(default=None, description="Sentry DSN for error tracking")
    
    # Redis (Optional)
    redis_url: Optional[str] = Field(default=None, description="Redis connection URL")
    
    @field_validator("allowed_origins", mode="before")
    @classmethod
    def parse_allowed_origins(cls, v):
        """Parse allowed origins from string or list"""
        if isinstance(v, str):
            return [origin.strip() for origin in v.split(",")]
        return v
    
    @field_validator("app_env")
    @classmethod
    def validate_app_env(cls, v):
        """Validate app environment"""
        allowed_envs = ["development", "staging", "production"]
        if v not in allowed_envs:
            raise ValueError(f"app_env must be one of {allowed_envs}")
        return v
    
    @field_validator("secret_key")
    @classmethod
    def validate_secret_key(cls, v):
        """Validate secret key length"""
        if len(v) < 32:
            raise ValueError("Secret key must be at least 32 characters long")
        return v
    
    @field_validator("log_level")
    @classmethod
    def validate_log_level(cls, v):
        """Validate log level"""
        allowed_levels = ["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"]
        if v.upper() not in allowed_levels:
            raise ValueError(f"log_level must be one of {allowed_levels}")
        return v.upper()
    
    @field_validator("firebase_private_key")
    @classmethod
    def validate_firebase_private_key(cls, v):
        """Validate Firebase private key format"""
        if v and not v.startswith("-----BEGIN PRIVATE KEY-----"):
            raise ValueError("firebase_private_key must be a valid PEM formatted private key")
        return v
    
            
    @property
    def is_production(self) -> bool:
        """Check if running in production"""
        return self.app_env == "production"
    
    @property
    def is_development(self) -> bool:
        """Check if running in development"""
        return self.app_env == "development"
    
    def get_cors_origins(self) -> List[str]:
        """Get CORS origins based on environment"""
        if self.is_production:
            # Add production domains
            production_origins = [
                "https://rpm-platform.vercel.app",
                "https://rpm-platform.com",
                "https://www.rpm-platform.com"
            ]
            return list(set(self.allowed_origins + production_origins))
        return self.allowed_origins
    
    def get_database_url(self) -> str:
        """Get database URL with fallback"""
        if self.database_url:
            return self.database_url
        elif self.supabase_url:
            # Use Supabase as database
            return f"{self.supabase_url}/rest/v1"
        else:
            raise ValueError("Database URL not configured")


@lru_cache()
def get_settings() -> Settings:
    """
    Get cached settings instance
    """
    return Settings()


# Global settings instance
settings = get_settings()

# Generate secure secret key if not provided
if not settings.secret_key or settings.secret_key == "your-secret-key-for-jwt-tokens-min-32-characters":
    import logging
    logging.warning("Using auto-generated secret key - set SECRET_KEY in production!")
    settings.secret_key = secrets.token_urlsafe(64)
