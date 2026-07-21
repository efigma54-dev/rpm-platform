// Production environment configuration and setup utilities
export interface ProductionEnvironment {
  name: string;
  type: 'staging' | 'production';
  region: string;
  domain: string;
  apiEndpoint: string;
  database: DatabaseConfig;
  redis: RedisConfig;
  storage: StorageConfig;
  monitoring: MonitoringConfig;
  security: SecurityConfig;
  scaling: ScalingConfig;
}

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password?: string;
  ssl: boolean;
  poolSize: number;
  backupEnabled: boolean;
  backupRetention: number; // days
}

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  ssl: boolean;
  cluster: boolean;
  keyPrefix: string;
  ttl: number; // default TTL in seconds
}

export interface StorageConfig {
  type: 's3' | 'gcs' | 'azure';
  bucket: string;
  region: string;
  encryption: boolean;
  versioning: boolean;
  lifecycle: boolean;
  cdn: {
    enabled: boolean;
    domain: string;
    cacheTtl: number;
  };
}

export interface MonitoringConfig {
  enabled: boolean;
  endpoint: string;
  apiKey: string;
  logs: {
    enabled: boolean;
    level: 'debug' | 'info' | 'warn' | 'error';
    retention: number; // days
  };
  metrics: {
    enabled: boolean;
    interval: number; // seconds
    retention: number; // days
  };
  alerts: {
    enabled: boolean;
    channels: string[];
    thresholds: Record<string, number>;
  };
}

export interface SecurityConfig {
  ssl: {
    enabled: boolean;
    certificate: string;
    privateKey: string;
    protocol: string;
  };
  firewall: {
    enabled: boolean;
    rules: FirewallRule[];
  };
  authentication: {
    jwtSecret: string;
    tokenExpiry: number;
    refreshExpiry: number;
  };
  encryption: {
    algorithm: string;
    key: string;
  };
}

export interface FirewallRule {
  port: number;
  protocol: 'tcp' | 'udp';
  source: string;
  action: 'allow' | 'deny';
  description: string;
}

export interface ScalingConfig {
  autoScaling: boolean;
  minInstances: number;
  maxInstances: number;
  targetCPU: number; // percentage
  targetMemory: number; // percentage
  scaleUpCooldown: number; // seconds
  scaleDownCooldown: number; // seconds
}

export class ProductionEnvironmentManager {
  private static instance: ProductionEnvironmentManager;
  private environments: Map<string, ProductionEnvironment> = new Map();
  private currentEnvironment: ProductionEnvironment | null = null;

  static getInstance(): ProductionEnvironmentManager {
    if (!ProductionEnvironmentManager.instance) {
      ProductionEnvironmentManager.instance = new ProductionEnvironmentManager();
    }
    return ProductionEnvironmentManager.instance;
  }

  // Initialize production environments
  initialize(): void {
    console.log('🏗️ Initializing Production Environment Manager');

    // Define staging environment
    const stagingEnvironment: ProductionEnvironment = {
      name: 'staging',
      type: 'staging',
      region: 'us-east-1',
      domain: 'staging.rpm-platform.com',
      apiEndpoint: 'https://api.staging.rpm-platform.com',
      database: {
        host: 'staging-db.rpm-platform.com',
        port: 5432,
        database: 'rpm_staging',
        username: 'rpm_staging_user',
        ssl: true,
        poolSize: 10,
        backupEnabled: true,
        backupRetention: 7,
      },
      redis: {
        host: 'staging-redis.rpm-platform.com',
        port: 6379,
        ssl: true,
        cluster: false,
        keyPrefix: 'rpm:staging:',
        ttl: 3600,
      },
      storage: {
        type: 's3',
        bucket: 'rpm-staging-storage',
        region: 'us-east-1',
        encryption: true,
        versioning: true,
        lifecycle: true,
        cdn: {
          enabled: true,
          domain: 'cdn.staging.rpm-platform.com',
          cacheTtl: 3600,
        },
      },
      monitoring: {
        enabled: true,
        endpoint: 'https://monitoring.staging.rpm-platform.com',
        apiKey: 'staging-monitoring-key',
        logs: {
          enabled: true,
          level: 'info',
          retention: 30,
        },
        metrics: {
          enabled: true,
          interval: 60,
          retention: 90,
        },
        alerts: {
          enabled: true,
          channels: ['email', 'slack'],
          thresholds: {
            error_rate: 5, // percentage
            response_time: 2000, // milliseconds
            cpu_usage: 80, // percentage
            memory_usage: 85, // percentage
          },
        },
      },
      security: {
        ssl: {
          enabled: true,
          certificate: 'staging-cert.pem',
          privateKey: 'staging-key.pem',
          protocol: 'TLSv1.3',
        },
        firewall: {
          enabled: true,
          rules: [
            { port: 80, protocol: 'tcp', source: '0.0.0.0/0', action: 'allow', description: 'HTTP' },
            { port: 443, protocol: 'tcp', source: '0.0.0.0/0', action: 'allow', description: 'HTTPS' },
            { port: 22, protocol: 'tcp', source: '10.0.0.0/8', action: 'allow', description: 'SSH (internal only)' },
          ],
        },
        authentication: {
          jwtSecret: 'staging-jwt-secret-key',
          tokenExpiry: 3600, // 1 hour
          refreshExpiry: 86400, // 24 hours
        },
        encryption: {
          algorithm: 'AES-256-GCM',
          key: 'staging-encryption-key',
        },
      },
      scaling: {
        autoScaling: true,
        minInstances: 2,
        maxInstances: 5,
        targetCPU: 70,
        targetMemory: 75,
        scaleUpCooldown: 300,
        scaleDownCooldown: 600,
      },
    };

    // Define production environment
    const productionEnvironment: ProductionEnvironment = {
      name: 'production',
      type: 'production',
      region: 'us-east-1',
      domain: 'rpm-platform.com',
      apiEndpoint: 'https://api.rpm-platform.com',
      database: {
        host: 'prod-db.rpm-platform.com',
        port: 5432,
        database: 'rpm_production',
        username: 'rpm_prod_user',
        ssl: true,
        poolSize: 20,
        backupEnabled: true,
        backupRetention: 30,
      },
      redis: {
        host: 'prod-redis.rpm-platform.com',
        port: 6379,
        ssl: true,
        cluster: true,
        keyPrefix: 'rpm:prod:',
        ttl: 7200,
      },
      storage: {
        type: 's3',
        bucket: 'rpm-production-storage',
        region: 'us-east-1',
        encryption: true,
        versioning: true,
        lifecycle: true,
        cdn: {
          enabled: true,
          domain: 'cdn.rpm-platform.com',
          cacheTtl: 7200,
        },
      },
      monitoring: {
        enabled: true,
        endpoint: 'https://monitoring.rpm-platform.com',
        apiKey: 'prod-monitoring-key',
        logs: {
          enabled: true,
          level: 'warn',
          retention: 90,
        },
        metrics: {
          enabled: true,
          interval: 30,
          retention: 365,
        },
        alerts: {
          enabled: true,
          channels: ['email', 'slack', 'sms', 'pagerduty'],
          thresholds: {
            error_rate: 2, // percentage
            response_time: 1000, // milliseconds
            cpu_usage: 70, // percentage
            memory_usage: 80, // percentage
          },
        },
      },
      security: {
        ssl: {
          enabled: true,
          certificate: 'prod-cert.pem',
          privateKey: 'prod-key.pem',
          protocol: 'TLSv1.3',
        },
        firewall: {
          enabled: true,
          rules: [
            { port: 80, protocol: 'tcp', source: '0.0.0.0/0', action: 'allow', description: 'HTTP (redirect to HTTPS)' },
            { port: 443, protocol: 'tcp', source: '0.0.0.0/0', action: 'allow', description: 'HTTPS' },
            { port: 22, protocol: 'tcp', source: '10.0.0.0/8', action: 'allow', description: 'SSH (internal only)' },
          ],
        },
        authentication: {
          jwtSecret: 'prod-jwt-secret-key',
          tokenExpiry: 1800, // 30 minutes
          refreshExpiry: 604800, // 7 days
        },
        encryption: {
          algorithm: 'AES-256-GCM',
          key: 'prod-encryption-key',
        },
      },
      scaling: {
        autoScaling: true,
        minInstances: 3,
        maxInstances: 20,
        targetCPU: 60,
        targetMemory: 70,
        scaleUpCooldown: 180,
        scaleDownCooldown: 300,
      },
    };

    this.environments.set('staging', stagingEnvironment);
    this.environments.set('production', productionEnvironment);

    console.log('✅ Production environments configured');
    console.log(`- Staging: ${stagingEnvironment.domain}`);
    console.log(`- Production: ${productionEnvironment.domain}`);
  }

  // Get environment configuration
  getEnvironment(name: string): ProductionEnvironment | null {
    return this.environments.get(name) || null;
  }

  // Set current environment
  setCurrentEnvironment(name: string): boolean {
    const env = this.environments.get(name);
    if (env) {
      this.currentEnvironment = env;
      console.log(`🔄 Switched to ${name} environment`);
      return true;
    }
    return false;
  }

  // Get current environment
  getCurrentEnvironment(): ProductionEnvironment | null {
    return this.currentEnvironment;
  }

  // Generate environment configuration files
  generateConfigFiles(environmentName: string): {
    dockerCompose: string;
    nginx: string;
    env: string;
  } {
    const env = this.environments.get(environmentName);
    if (!env) {
      throw new Error(`Environment ${environmentName} not found`);
    }

    // Generate docker-compose.yml
    const dockerCompose = this.generateDockerCompose(env);

    // Generate nginx.conf
    const nginx = this.generateNginxConfig(env);

    // Generate .env file
    const envFile = this.generateEnvFile(env);

    return {
      dockerCompose,
      nginx,
      env: envFile,
    };
  }

  // Generate docker-compose configuration
  private generateDockerCompose(env: ProductionEnvironment): string {
    return `version: '3.8'

services:
  frontend:
    image: rpm-platform/frontend:latest
    restart: unless-stopped
    environment:
      - NODE_ENV=${env.type}
      - VITE_API_URL=${env.apiEndpoint}
      - VITE_ENVIRONMENT=${env.type}
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - backend
    networks:
      - rpm-network

  backend:
    image: rpm-platform/backend:latest
    restart: unless-stopped
    environment:
      - NODE_ENV=${env.type}
      - DATABASE_URL=postgresql://${env.database.username}@${env.database.host}:${env.database.port}/${env.database.database}
      - REDIS_URL=redis://${env.redis.host}:${env.redis.port}
      - JWT_SECRET=${env.security.authentication.jwtSecret}
      - ENCRYPTION_KEY=${env.security.encryption.key}
    depends_on:
      - postgres
      - redis
    networks:
      - rpm-network

  postgres:
    image: postgres:15-alpine
    restart: unless-stopped
    environment:
      - POSTGRES_DB=${env.database.database}
      - POSTGRES_USER=${env.database.username}
      - POSTGRES_PASSWORD=${env.database.password}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backups:/backups
    networks:
      - rpm-network

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    command: redis-server --requirepass ${env.redis.password}
    volumes:
      - redis_data:/data
    networks:
      - rpm-network

  nginx:
    image: nginx:alpine
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - frontend
      - backend
    networks:
      - rpm-network

volumes:
  postgres_data:
  redis_data:

networks:
  rpm-network:
    driver: bridge`;
  }

  // Generate nginx configuration
  private generateNginxConfig(env: ProductionEnvironment): string {
    return `events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # SSL configuration
    ssl_protocols ${env.security.ssl.protocol};
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=login:10m rate=1r/s;

    upstream backend {
        server backend:8000;
    }

    server {
        listen 80;
        server_name ${env.domain};
        return 301 https://$server_name$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name ${env.domain};

        ssl_certificate /etc/nginx/ssl/${env.security.ssl.certificate};
        ssl_certificate_key /etc/nginx/ssl/${env.security.ssl.privateKey};

        # Frontend
        location / {
            root /usr/share/nginx/html;
            index index.html index.htm;
            try_files $uri $uri/ /index.html;
            
            # Cache static assets
            location ~* \\.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
                expires 1y;
                add_header Cache-Control "public, immutable";
            }
        }

        # API
        location /api/ {
            limit_req zone=api burst=20 nodelay;
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            
            # CORS headers
            add_header Access-Control-Allow-Origin "https://${env.domain}";
            add_header Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS";
            add_header Access-Control-Allow-Headers "DNT,User-Agent,X-Requested-With,If-Modified-Since,Cache-Control,Content-Type,Range,Authorization";
        }

        # Login endpoint - stricter rate limiting
        location /api/auth/login {
            limit_req zone=login burst=5 nodelay;
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Health check
        location /health {
            access_log off;
            return 200 "healthy\\n";
            add_header Content-Type text/plain;
        }
    }
}`;
  }

  // Generate environment file
  private generateEnvFile(env: ProductionEnvironment): string {
    return `# Environment Configuration
NODE_ENV=${env.type}
ENVIRONMENT=${env.type}

# API Configuration
API_URL=${env.apiEndpoint}
API_ENDPOINT=${env.apiEndpoint}

# Database Configuration
DATABASE_HOST=${env.database.host}
DATABASE_PORT=${env.database.port}
DATABASE_NAME=${env.database.database}
DATABASE_USER=${env.database.username}
DATABASE_SSL=${env.database.ssl}
DATABASE_POOL_SIZE=${env.database.poolSize}

# Redis Configuration
REDIS_HOST=${env.redis.host}
REDIS_PORT=${env.redis.port}
REDIS_SSL=${env.redis.ssl}
REDIS_CLUSTER=${env.redis.cluster}
REDIS_KEY_PREFIX=${env.redis.keyPrefix}
REDIS_TTL=${env.redis.ttl}

# Storage Configuration
STORAGE_TYPE=${env.storage.type}
STORAGE_BUCKET=${env.storage.bucket}
STORAGE_REGION=${env.storage.region}
STORAGE_ENCRYPTION=${env.storage.encryption}
STORAGE_VERSIONING=${env.storage.versioning}

# CDN Configuration
CDN_ENABLED=${env.storage.cdn.enabled}
CDN_DOMAIN=${env.storage.cdn.domain}
CDN_CACHE_TTL=${env.storage.cdn.cacheTtl}

# Monitoring Configuration
MONITORING_ENABLED=${env.monitoring.enabled}
MONITORING_ENDPOINT=${env.monitoring.endpoint}
MONITORING_API_KEY=${env.monitoring.apiKey}
LOG_LEVEL=${env.monitoring.logs.level}
METRICS_INTERVAL=${env.monitoring.metrics.interval}

# Security Configuration
JWT_SECRET=${env.security.authentication.jwtSecret}
JWT_EXPIRY=${env.security.authentication.tokenExpiry}
REFRESH_EXPIRY=${env.security.authentication.refreshExpiry}
ENCRYPTION_ALGORITHM=${env.security.encryption.algorithm}
ENCRYPTION_KEY=${env.security.encryption.key}

# SSL Configuration
SSL_ENABLED=${env.security.ssl.enabled}
SSL_CERTIFICATE=${env.security.ssl.certificate}
SSL_PRIVATE_KEY=${env.security.ssl.privateKey}
SSL_PROTOCOL=${env.security.ssl.protocol}

# Scaling Configuration
AUTO_SCALING=${env.scaling.autoScaling}
MIN_INSTANCES=${env.scaling.minInstances}
MAX_INSTANCES=${env.scaling.maxInstances}
TARGET_CPU=${env.scaling.targetCPU}
TARGET_MEMORY=${env.scaling.targetMemory}`;
  }

  // Validate environment configuration
  validateEnvironment(env: ProductionEnvironment): {
    valid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate required fields
    if (!env.domain) errors.push('Domain is required');
    if (!env.apiEndpoint) errors.push('API endpoint is required');
    if (!env.database.host) errors.push('Database host is required');
    if (!env.redis.host) errors.push('Redis host is required');

    // Validate security configuration
    if (!env.security.ssl.enabled) warnings.push('SSL should be enabled in production');
    if (!env.security.firewall.enabled) warnings.push('Firewall should be enabled');
    if (!env.security.authentication.jwtSecret) errors.push('JWT secret is required');
    if (env.security.authentication.tokenExpiry > 3600 && env.type === 'production') {
      warnings.push('JWT token expiry should be less than 1 hour in production');
    }

    // Validate monitoring configuration
    if (!env.monitoring.enabled) warnings.push('Monitoring should be enabled in production');
    if (!env.monitoring.alerts.enabled) warnings.push('Alerts should be enabled in production');

    // Validate scaling configuration
    if (env.scaling.minInstances < 1) errors.push('Minimum instances must be at least 1');
    if (env.scaling.maxInstances < env.scaling.minInstances) {
      errors.push('Maximum instances must be greater than minimum instances');
    }
    if (env.scaling.targetCPU > 90) warnings.push('Target CPU usage should be below 90%');

    // Validate database configuration
    if (env.database.poolSize < 5) warnings.push('Database pool size should be at least 5');
    if (!env.database.backupEnabled) warnings.push('Database backup should be enabled');
    if (env.database.backupRetention < 7) warnings.push('Backup retention should be at least 7 days');

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  // Get environment status
  getEnvironmentStatus(name: string): {
    status: 'healthy' | 'unhealthy' | 'unknown';
    checks: Array<{
      name: string;
      status: 'pass' | 'fail' | 'unknown';
      message: string;
    }>;
  } {
    const env = this.environments.get(name);
    if (!env) {
      return {
        status: 'unknown',
        checks: [{ name: 'Environment', status: 'unknown', message: 'Environment not found' }],
      };
    }

    const checks: Array<{ name: string; status: 'pass' | 'fail' | 'unknown'; message: string }> = [];
    const overallStatus: 'healthy' | 'unhealthy' | 'unknown' = 'healthy';

    // Check database connectivity
    checks.push({
      name: 'Database',
      status: 'unknown', // Would need actual health check
      message: 'Database connectivity check pending',
    });

    // Check Redis connectivity
    checks.push({
      name: 'Redis',
      status: 'unknown', // Would need actual health check
      message: 'Redis connectivity check pending',
    });

    // Check API endpoint
    checks.push({
      name: 'API Endpoint',
      status: 'unknown', // Would need actual health check
      message: 'API endpoint check pending',
    });

    // Check SSL certificate
    checks.push({
      name: 'SSL Certificate',
      status: 'unknown', // Would need actual certificate check
      message: 'SSL certificate check pending',
    });

    return {
      status: overallStatus,
      checks,
    };
  }

  // List all environments
  listEnvironments(): string[] {
    return Array.from(this.environments.keys());
  }

  // Update environment configuration
  updateEnvironment(name: string, updates: Partial<ProductionEnvironment>): boolean {
    const env = this.environments.get(name);
    if (!env) return false;

    const updatedEnv = { ...env, ...updates };
    this.environments.set(name, updatedEnv);

    if (this.currentEnvironment?.name === name) {
      this.currentEnvironment = updatedEnv;
    }

    console.log(`📝 Environment ${name} updated`);
    return true;
  }
}

// Initialize production environment manager
export const initializeProductionEnvironment = (): ProductionEnvironmentManager => {
  const manager = ProductionEnvironmentManager.getInstance();
  manager.initialize();
  return manager;
};
