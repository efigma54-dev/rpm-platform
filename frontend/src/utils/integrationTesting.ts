// Final system integration testing utilities
export interface IntegrationTestResult {
  testName: string;
  status: 'pass' | 'fail' | 'skip';
  duration: number;
  message: string;
  details?: any;
  timestamp: string;
}

export interface SystemIntegrationReport {
  overallStatus: 'pass' | 'fail' | 'partial';
  totalTests: number;
  passedTests: number;
  failedTests: number;
  skippedTests: number;
  totalDuration: number;
  testResults: IntegrationTestResult[];
  systemHealth: SystemHealthStatus;
  recommendations: string[];
}

export interface SystemHealthStatus {
  frontend: 'healthy' | 'unhealthy' | 'degraded';
  backend: 'healthy' | 'unhealthy' | 'degraded';
  database: 'healthy' | 'unhealthy' | 'degraded';
  externalServices: 'healthy' | 'unhealthy' | 'degraded';
  overall: 'healthy' | 'unhealthy' | 'degraded';
}

export class IntegrationTester {
  private static instance: IntegrationTester;
  private testResults: IntegrationTestResult[] = [];
  private startTime: number = 0;

  static getInstance(): IntegrationTester {
    if (!IntegrationTester.instance) {
      IntegrationTester.instance = new IntegrationTester();
    }
    return IntegrationTester.instance;
  }

  // Run comprehensive integration tests
  async runIntegrationTests(): Promise<SystemIntegrationReport> {
    console.log('🧪 Starting Final System Integration Tests');
    this.startTime = Date.now();
    this.testResults = [];

    try {
      // Frontend integration tests
      await this.testFrontendIntegration();

      // Backend integration tests
      await this.testBackendIntegration();

      // Database integration tests
      await this.testDatabaseIntegration();

      // External services integration tests
      await this.testExternalServicesIntegration();

      // End-to-end workflow tests
      await this.testEndToEndWorkflows();

      // Performance integration tests
      await this.testPerformanceIntegration();

      // Security integration tests
      await this.testSecurityIntegration();

      // Error handling and recovery tests
      await this.testErrorHandlingIntegration();

      // Generate report
      const report = this.generateReport();

      console.log('✅ Integration Tests Completed');
      console.log(`Overall Status: ${report.overallStatus}`);
      console.log(`Passed: ${report.passedTests}/${report.totalTests}`);

      return report;
    } catch (error) {
      console.error('❌ Integration tests failed:', error);
      throw error;
    }
  }

  // Test frontend integration
  private async testFrontendIntegration(): Promise<void> {
    const testSuite = 'Frontend Integration';

    await this.runTest(`${testSuite} - Component Rendering`, async () => {
      const components = ['HomePage', 'DashboardPage', 'SpecialistsPage', 'SignInPage', 'SignUpPage'];

      for (const component of components) {
        try {
          // Check if component can be rendered (simplified check)
          const element = document.querySelector(`[data-component="${component}"]`);
          if (!element) {
            throw new Error(`Component ${component} not found`);
          }
        } catch (error) {
          throw new Error(`Component rendering failed for ${component}: ${error}`);
        }
      }

      return { success: true, details: { components } };
    });

    await this.runTest(`${testSuite} - Navigation System`, async () => {
      const navigationLinks = document.querySelectorAll('nav a, button[onclick*="navigate"]');

      if (navigationLinks.length === 0) {
        throw new Error('No navigation elements found');
      }

      // Test navigation functionality
      let workingLinks = 0;
      for (const link of navigationLinks) {
        try {
          const href = link.getAttribute('href') || link.getAttribute('onclick');
          if (href && href !== '#' && href !== 'javascript:void(0)') {
            workingLinks++;
          }
        } catch (error) {
          // Continue checking other links
        }
      }

      if (workingLinks === 0) {
        throw new Error('No working navigation links found');
      }

      return { success: true, details: { totalLinks: navigationLinks.length, workingLinks } };
    });

    await this.runTest(`${testSuite} - State Management`, async () => {
      // Check if state management is working
      try {
        const stateElements = document.querySelectorAll('[data-state]');
        let stateWorking = false;

        for (const element of stateElements) {
          const stateKey = element.getAttribute('data-state');
          if (stateKey && localStorage.getItem(stateKey)) {
            stateWorking = true;
            break;
          }
        }

        if (!stateWorking) {
          throw new Error('State management not functioning');
        }

        return { success: true, details: { stateElements: stateElements.length } };
      } catch (error) {
        throw new Error(`State management test failed: ${error}`);
      }
    });

    await this.runTest(`${testSuite} - Responsive Design`, async () => {
      // Test responsive design at different viewport sizes
      const viewports = [
        { width: 375, height: 667, name: 'Mobile' },
        { width: 768, height: 1024, name: 'Tablet' },
        { width: 1200, height: 800, name: 'Desktop' }
      ];

      const results = [];

      for (const viewport of viewports) {
        try {
          // Simulate viewport change
          window.innerWidth = viewport.width;
          window.innerHeight = viewport.height;
          window.dispatchEvent(new Event('resize'));

          // Check if responsive elements adapt
          const responsiveElements = document.querySelectorAll('.responsive');
          const adaptedElements = Array.from(responsiveElements).filter(el => {
            const styles = window.getComputedStyle(el);
            return styles.display !== 'none';
          });

          results.push({
            viewport: viewport.name,
            adaptedElements: adaptedElements.length
          });
        } catch (error) {
          results.push({
            viewport: viewport.name,
            error: error
          });
        }
      }

      const failedViewports = results.filter(r => r.error).length;
      if (failedViewports > 0) {
        throw new Error(`${failedViewports} viewport tests failed`);
      }

      return { success: true, details: { viewports: results } };
    });
  }

  // Test backend integration
  private async testBackendIntegration(): Promise<void> {
    const testSuite = 'Backend Integration';

    await this.runTest(`${testSuite} - API Connectivity`, async () => {
      try {
        const response = await fetch('/api/health', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`API health check failed: ${response.status}`);
        }

        const data = await response.json();
        return { success: true, details: { status: data.status, responseTime: response.headers.get('x-response-time') } };
      } catch (error) {
        throw new Error(`API connectivity failed: ${error}`);
      }
    });

    await this.runTest(`${testSuite} - Authentication System`, async () => {
      try {
        // Test authentication endpoints
        const authEndpoints = ['/api/auth/login', '/api/auth/register', '/api/auth/refresh'];
        const results = [];

        for (const endpoint of authEndpoints) {
          try {
            const response = await fetch(endpoint, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                email: 'test@example.com',
                password: 'testpassword'
              }),
            });

            results.push({
              endpoint,
              status: response.status,
              available: response.status < 500
            });
          } catch (error) {
            results.push({
              endpoint,
              error: error
            });
          }
        }

        const availableEndpoints = results.filter(r => r.available).length;
        if (availableEndpoints === 0) {
          throw new Error('No authentication endpoints available');
        }

        return { success: true, details: { endpoints: results } };
      } catch (error) {
        throw new Error(`Authentication system test failed: ${error}`);
      }
    });

    await this.runTest(`${testSuite} - Data API Endpoints`, async () => {
      try {
        const dataEndpoints = [
          '/api/patients',
          '/api/appointments',
          '/api/reports',
          '/api/vitals'
        ];

        const results = [];

        for (const endpoint of dataEndpoints) {
          try {
            const response = await fetch(endpoint, {
              method: 'GET',
              headers: {
                'Authorization': 'Bearer test-token',
                'Content-Type': 'application/json',
              },
            });

            results.push({
              endpoint,
              status: response.status,
              available: response.status < 500
            });
          } catch (error) {
            results.push({
              endpoint,
              error: error
            });
          }
        }

        const availableEndpoints = results.filter(r => r.available).length;
        if (availableEndpoints === 0) {
          throw new Error('No data endpoints available');
        }

        return { success: true, details: { endpoints: results } };
      } catch (error) {
        throw new Error(`Data API test failed: ${error}`);
      }
    });
  }

  // Test database integration
  private async testDatabaseIntegration(): Promise<void> {
    const testSuite = 'Database Integration';

    await this.runTest(`${testSuite} - Database Connectivity`, async () => {
      try {
        const response = await fetch('/api/health/database', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`Database health check failed: ${response.status}`);
        }

        const data = await response.json();

        if (!data.connected) {
          throw new Error('Database not connected');
        }

        return { success: true, details: data };
      } catch (error) {
        throw new Error(`Database connectivity test failed: ${error}`);
      }
    });

    await this.runTest(`${testSuite} - Database Operations`, async () => {
      try {
        // Test basic CRUD operations
        const operations = ['read', 'write', 'update', 'delete'];
        const results = [];

        for (const operation of operations) {
          try {
            const response = await fetch(`/api/test/database/${operation}`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                test: true,
                operation: operation
              }),
            });

            results.push({
              operation,
              status: response.status,
              success: response.ok
            });
          } catch (error) {
            results.push({
              operation,
              error: error
            });
          }
        }

        const successfulOps = results.filter(r => r.success).length;
        if (successfulOps < operations.length / 2) {
          throw new Error('Too many database operations failed');
        }

        return { success: true, details: { operations: results } };
      } catch (error) {
        throw new Error(`Database operations test failed: ${error}`);
      }
    });

    await this.runTest(`${testSuite} - Database Performance`, async () => {
      try {
        const startTime = Date.now();

        const response = await fetch('/api/test/database/performance', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const responseTime = Date.now() - startTime;

        if (!response.ok) {
          throw new Error(`Database performance test failed: ${response.status}`);
        }

        const data = await response.json();

        if (data.averageQueryTime > 1000) { // 1 second threshold
          throw new Error('Database query performance too slow');
        }

        return { success: true, details: { responseTime, ...data } };
      } catch (error) {
        throw new Error(`Database performance test failed: ${error}`);
      }
    });
  }

  // Test external services integration
  private async testExternalServicesIntegration(): Promise<void> {
    const testSuite = 'External Services Integration';

    await this.runTest(`${testSuite} - Third-party APIs`, async () => {
      try {
        const externalServices = [
          { name: 'Email Service', endpoint: '/api/external/email' },
          { name: 'Payment Gateway', endpoint: '/api/external/payment' },
          { name: 'Analytics Service', endpoint: '/api/external/analytics' }
        ];

        const results = [];

        for (const service of externalServices) {
          try {
            const response = await fetch(service.endpoint, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
              },
            });

            results.push({
              service: service.name,
              status: response.status,
              available: response.status < 500
            });
          } catch (error) {
            results.push({
              service: service.name,
              error: error
            });
          }
        }

        const availableServices = results.filter(r => r.available).length;
        if (availableServices === 0) {
          throw new Error('No external services available');
        }

        return { success: true, details: { services: results } };
      } catch (error) {
        throw new Error(`Third-party APIs test failed: ${error}`);
      }
    });

    await this.runTest(`${testSuite} - WebSocket Connections`, async () => {
      try {
        // Test WebSocket connectivity
        const wsUrl = window.location.protocol === 'https:'
          ? `wss://${window.location.host}/ws`
          : `ws://${window.location.host}/ws`;

        return new Promise((resolve, reject) => {
          const ws = new WebSocket(wsUrl);

          const timeout = setTimeout(() => {
            ws.close();
            reject(new Error('WebSocket connection timeout'));
          }, 5000);

          ws.onopen = () => {
            clearTimeout(timeout);
            ws.close();
            resolve({ success: true, details: { websocketConnected: true } });
          };

          ws.onerror = (error) => {
            clearTimeout(timeout);
            reject(new Error(`WebSocket connection failed: ${error}`));
          };
        });
      } catch (error) {
        throw new Error(`WebSocket connection test failed: ${error}`);
      }
    });
  }

  // Test end-to-end workflows
  private async testEndToEndWorkflows(): Promise<void> {
    const testSuite = 'End-to-End Workflows';

    await this.runTest(`${testSuite} - User Registration Flow`, async () => {
      try {
        // Simulate user registration
        const registrationData = {
          name: 'Test User',
          email: 'test@example.com',
          password: 'testpassword123',
          role: 'patient'
        };

        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(registrationData),
        });

        if (response.status === 201 || response.status === 200) {
          return { success: true, details: { registrationCompleted: true } };
        } else if (response.status === 409) {
          return { success: true, details: { userExists: true } };
        } else {
          throw new Error(`Registration failed: ${response.status}`);
        }
      } catch (error) {
        throw new Error(`User registration flow test failed: ${error}`);
      }
    });

    await this.runTest(`${testSuite} - Patient Data Flow`, async () => {
      try {
        // Test patient data creation and retrieval
        const patientData = {
          name: 'Test Patient',
          email: 'patient@example.com',
          dateOfBirth: '1990-01-01',
          gender: 'male'
        };

        // Create patient
        const createResponse = await fetch('/api/patients', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer test-token',
          },
          body: JSON.stringify(patientData),
        });

        if (!createResponse.ok && createResponse.status !== 409) {
          throw new Error(`Patient creation failed: ${createResponse.status}`);
        }

        // Retrieve patient data
        const retrieveResponse = await fetch('/api/patients', {
          method: 'GET',
          headers: {
            'Authorization': 'Bearer test-token',
          },
        });

        if (!retrieveResponse.ok) {
          throw new Error(`Patient retrieval failed: ${retrieveResponse.status}`);
        }

        const patients = await retrieveResponse.json();

        return { success: true, details: { patientCount: patients.length || 0 } };
      } catch (error) {
        throw new Error(`Patient data flow test failed: ${error}`);
      }
    });

    await this.runTest(`${testSuite} - Vitals Monitoring Flow`, async () => {
      try {
        // Test vitals data submission and retrieval
        const vitalsData = {
          patientId: 'test-patient',
          type: 'heartRate',
          value: 72,
          unit: 'bpm',
          timestamp: new Date().toISOString()
        };

        // Submit vitals
        const submitResponse = await fetch('/api/vitals', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer test-token',
          },
          body: JSON.stringify(vitalsData),
        });

        if (!submitResponse.ok) {
          throw new Error(`Vitals submission failed: ${submitResponse.status}`);
        }

        // Retrieve vitals
        const retrieveResponse = await fetch('/api/vitals/test-patient', {
          method: 'GET',
          headers: {
            'Authorization': 'Bearer test-token',
          },
        });

        if (!retrieveResponse.ok) {
          throw new Error(`Vitals retrieval failed: ${retrieveResponse.status}`);
        }

        const vitals = await retrieveResponse.json();

        return { success: true, details: { vitalsCount: vitals.length || 0 } };
      } catch (error) {
        throw new Error(`Vitals monitoring flow test failed: ${error}`);
      }
    });
  }

  // Test performance integration
  private async testPerformanceIntegration(): Promise<void> {
    const testSuite = 'Performance Integration';

    await this.runTest(`${testSuite} - Page Load Performance`, async () => {
      try {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

        const metrics = {
          loadTime: navigation.loadEventEnd - navigation.fetchStart,
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.fetchStart,
          firstPaint: 0,
          firstContentfulPaint: 0,
        };

        // Get paint metrics
        const paintEntries = performance.getEntriesByType('paint');
        paintEntries.forEach((entry) => {
          if (entry.name === 'first-paint') {
            metrics.firstPaint = entry.startTime;
          } else if (entry.name === 'first-contentful-paint') {
            metrics.firstContentfulPaint = entry.startTime;
          }
        });

        // Check performance thresholds
        if (metrics.loadTime > 3000) {
          throw new Error(`Page load time too slow: ${metrics.loadTime}ms`);
        }

        if (metrics.firstContentfulPaint > 2000) {
          throw new Error(`First contentful paint too slow: ${metrics.firstContentfulPaint}ms`);
        }

        return { success: true, details: metrics };
      } catch (error) {
        throw new Error(`Page load performance test failed: ${error}`);
      }
    });

    await this.runTest(`${testSuite} - API Response Times`, async () => {
      try {
        const endpoints = ['/api/health', '/api/patients', '/api/vitals'];
        const responseTimes = [];

        for (const endpoint of endpoints) {
          const startTime = Date.now();

          try {
            const response = await fetch(endpoint, {
              method: 'GET',
              headers: {
                'Authorization': 'Bearer test-token',
              },
            });

            const responseTime = Date.now() - startTime;
            responseTimes.push({
              endpoint,
              responseTime,
              status: response.status
            });
          } catch (error) {
            responseTimes.push({
              endpoint,
              error: error
            });
          }
        }

        const validResponseTimes = responseTimes.filter(r => r.responseTime);
        const averageResponseTime = validResponseTimes.length > 0
          ? validResponseTimes.reduce((sum, r) => sum + r.responseTime!, 0) / validResponseTimes.length
          : 0;

        if (averageResponseTime > 1000) {
          throw new Error(`Average API response time too slow: ${averageResponseTime}ms`);
        }

        return { success: true, details: { responseTimes, averageResponseTime } };
      } catch (error) {
        throw new Error(`API response times test failed: ${error}`);
      }
    });
  }

  // Test security integration
  private async testSecurityIntegration(): Promise<void> {
    const testSuite = 'Security Integration';

    await this.runTest(`${testSuite} - Authentication Security`, async () => {
      try {
        // Test authentication with invalid credentials
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: 'invalid@example.com',
            password: 'invalidpassword'
          }),
        });

        if (response.status !== 401 && response.status !== 400) {
          throw new Error(`Authentication should fail with invalid credentials: ${response.status}`);
        }

        return { success: true, details: { invalidAuthRejected: true } };
      } catch (error) {
        throw new Error(`Authentication security test failed: ${error}`);
      }
    });

    await this.runTest(`${testSuite} - Authorization Security`, async () => {
      try {
        // Test access to protected endpoint without token
        const response = await fetch('/api/patients', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (response.status !== 401) {
          throw new Error(`Protected endpoint should require authentication: ${response.status}`);
        }

        return { success: true, details: { protectedEndpointSecured: true } };
      } catch (error) {
        throw new Error(`Authorization security test failed: ${error}`);
      }
    });

    await this.runTest(`${testSuite} - Input Validation Security`, async () => {
      try {
        // Test SQL injection protection
        const maliciousInput = "'; DROP TABLE users; --";

        const response = await fetch('/api/patients/search', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer test-token',
          },
          body: JSON.stringify({
            query: maliciousInput
          }),
        });

        // Should not crash the server
        if (response.status >= 500) {
          throw new Error(`Server vulnerable to SQL injection: ${response.status}`);
        }

        return { success: true, details: { inputValidationWorking: true } };
      } catch (error) {
        throw new Error(`Input validation security test failed: ${error}`);
      }
    });
  }

  // Test error handling and recovery
  private async testErrorHandlingIntegration(): Promise<void> {
    const testSuite = 'Error Handling Integration';

    await this.runTest(`${testSuite} - Network Error Handling`, async () => {
      try {
        // Test handling of network errors
        const response = await fetch('/api/non-existent-endpoint', {
          method: 'GET',
        });

        if (response.status !== 404) {
          throw new Error(`Expected 404 for non-existent endpoint: ${response.status}`);
        }

        return { success: true, details: { networkErrorHandled: true } };
      } catch (error) {
        throw new Error(`Network error handling test failed: ${error}`);
      }
    });

    await this.runTest(`${testSuite} - Server Error Handling`, async () => {
      try {
        // Test handling of server errors
        const response = await fetch('/api/test/error', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        // Server should handle errors gracefully
        if (response.status >= 500) {
          const errorData = await response.json();
          if (!errorData.message || !errorData.timestamp) {
            throw new Error('Server error response not properly formatted');
          }
        }

        return { success: true, details: { serverErrorHandled: true } };
      } catch (error) {
        throw new Error(`Server error handling test failed: ${error}`);
      }
    });
  }

  // Run individual test
  private async runTest(testName: string, testFunction: () => Promise<any>): Promise<void> {
    const startTime = Date.now();

    try {
      const result = await testFunction();

      this.testResults.push({
        testName,
        status: 'pass',
        duration: Date.now() - startTime,
        message: 'Test passed successfully',
        details: result,
        timestamp: new Date().toISOString(),
      });

      console.log(`✅ ${testName} - PASSED`);
    } catch (error) {
      this.testResults.push({
        testName,
        status: 'fail',
        duration: Date.now() - startTime,
        message: error instanceof Error ? error.message : 'Test failed',
        details: error,
        timestamp: new Date().toISOString(),
      });

      console.log(`❌ ${testName} - FAILED: ${error}`);
    }
  }

  // Generate integration test report
  private generateReport(): SystemIntegrationReport {
    const totalTests = this.testResults.length;
    const passedTests = this.testResults.filter(t => t.status === 'pass').length;
    const failedTests = this.testResults.filter(t => t.status === 'fail').length;
    const skippedTests = this.testResults.filter(t => t.status === 'skip').length;
    const totalDuration = Date.now() - this.startTime;

    // Calculate system health
    const systemHealth = this.calculateSystemHealth();

    // Generate recommendations
    const recommendations = this.generateRecommendations();

    // Determine overall status
    let overallStatus: 'pass' | 'fail' | 'partial';
    if (failedTests === 0) {
      overallStatus = 'pass';
    } else if (passedTests > failedTests) {
      overallStatus = 'partial';
    } else {
      overallStatus = 'fail';
    }

    return {
      overallStatus,
      totalTests,
      passedTests,
      failedTests,
      skippedTests,
      totalDuration,
      testResults: this.testResults,
      systemHealth,
      recommendations,
    };
  }

  // Calculate system health
  private calculateSystemHealth(): SystemHealthStatus {
    const frontendTests = this.testResults.filter(t => t.testName.includes('Frontend'));
    const backendTests = this.testResults.filter(t => t.testName.includes('Backend'));
    const databaseTests = this.testResults.filter(t => t.testName.includes('Database'));
    const externalTests = this.testResults.filter(t => t.testName.includes('External'));

    const getHealthStatus = (tests: IntegrationTestResult[]): 'healthy' | 'unhealthy' | 'degraded' => {
      const failedCount = tests.filter(t => t.status === 'fail').length;
      const totalCount = tests.length;

      if (failedCount === 0) return 'healthy';
      if (failedCount < totalCount / 2) return 'degraded';
      return 'unhealthy';
    };

    const frontend = getHealthStatus(frontendTests);
    const backend = getHealthStatus(backendTests);
    const database = getHealthStatus(databaseTests);
    const externalServices = getHealthStatus(externalTests);

    // Calculate overall health
    const healthArray = [frontend, backend, database, externalServices];
    const unhealthyCount = healthArray.filter(h => h === 'unhealthy').length;
    const degradedCount = healthArray.filter(h => h === 'degraded').length;

    let overall: 'healthy' | 'unhealthy' | 'degraded';
    if (unhealthyCount > 0) {
      overall = 'unhealthy';
    } else if (degradedCount > 0) {
      overall = 'degraded';
    } else {
      overall = 'healthy';
    }

    return {
      frontend,
      backend,
      database,
      externalServices,
      overall,
    };
  }

  // Generate recommendations
  private generateRecommendations(): string[] {
    const recommendations: string[] = [];
    const failedTests = this.testResults.filter(t => t.status === 'fail');

    if (failedTests.length > 0) {
      recommendations.push('Address all failed integration tests before deployment');

      // Specific recommendations based on failed tests
      failedTests.forEach(test => {
        if (test.testName.includes('API')) {
          recommendations.push('Review API connectivity and authentication');
        } else if (test.testName.includes('Database')) {
          recommendations.push('Check database connection and permissions');
        } else if (test.testName.includes('Performance')) {
          recommendations.push('Optimize application performance and response times');
        } else if (test.testName.includes('Security')) {
          recommendations.push('Review security configurations and access controls');
        }
      });
    }

    if (this.testResults.filter(t => t.status === 'pass').length > 0) {
      recommendations.push('Continue monitoring system health in production');
    }

    recommendations.push('Schedule regular integration tests as part of CI/CD pipeline');
    recommendations.push('Set up automated alerts for integration test failures');

    return recommendations;
  }
}

// Initialize and run integration tests
export const runIntegrationTests = async (): Promise<SystemIntegrationReport> => {
  const tester = IntegrationTester.getInstance();
  return await tester.runIntegrationTests();
};
