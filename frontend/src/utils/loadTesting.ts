// Load testing utilities for performance validation
export interface LoadTestConfig {
  concurrentUsers: number;
  duration: number; // in seconds
  rampUpTime: number; // in seconds
  endpoint: string;
  requests: LoadTestRequest[];
}

export interface LoadTestRequest {
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  weight: number; // relative frequency
  headers?: Record<string, string>;
  body?: any;
}

export interface LoadTestResult {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  p95ResponseTime: number;
  p99ResponseTime: number;
  requestsPerSecond: number;
  errors: Array<{
    type: string;
    count: number;
    message: string;
  }>;
}

export class LoadTestRunner {
  private config: LoadTestConfig;
  private results: LoadTestResult;
  private startTime: number = 0;
  private endTime: number = 0;

  constructor(config: LoadTestConfig) {
    this.config = config;
    this.results = {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      averageResponseTime: 0,
      minResponseTime: Infinity,
      maxResponseTime: 0,
      p95ResponseTime: 0,
      p99ResponseTime: 0,
      requestsPerSecond: 0,
      errors: [],
    };
  }

  async runLoadTest(): Promise<LoadTestResult> {
    console.log(`Starting load test: ${this.config.concurrentUsers} concurrent users for ${this.config.duration}s`);

    this.startTime = Date.now();
    const promises: Promise<void>[] = [];
    const userDelay = this.config.rampUpTime / this.config.concurrentUsers;

    // Start users gradually
    for (let i = 0; i < this.config.concurrentUsers; i++) {
      setTimeout(() => {
        promises.push(this.simulateUser());
      }, i * userDelay * 1000);
    }

    // Wait for all users to complete
    await Promise.all(promises);
    this.endTime = Date.now();

    this.calculateMetrics();
    return this.results;
  }

  private async simulateUser(): Promise<void> {
    const endTime = this.startTime + (this.config.duration * 1000);

    while (Date.now() < endTime) {
      const request = this.selectRandomRequest();

      try {
        const responseTime = await this.executeRequest(request);
        this.recordSuccess(responseTime);
      } catch (error) {
        this.recordError(error);
      }

      // Random delay between requests (1-3 seconds)
      await this.delay(Math.random() * 2000 + 1000);
    }
  }

  private selectRandomRequest(): LoadTestRequest {
    const totalWeight = this.config.requests.reduce((sum, req) => sum + req.weight, 0);
    let random = Math.random() * totalWeight;

    for (const request of this.config.requests) {
      random -= request.weight;
      if (random <= 0) {
        return request;
      }
    }

    return this.config.requests[0];
  }

  private async executeRequest(request: LoadTestRequest): Promise<number> {
    const startTime = Date.now();

    const options: RequestInit = {
      method: request.method,
      headers: {
        'Content-Type': 'application/json',
        ...request.headers,
      },
    };

    if (request.body && (request.method === 'POST' || request.method === 'PUT')) {
      options.body = JSON.stringify(request.body);
    }

    const response = await fetch(`${this.config.endpoint}${request.path}`, options);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return Date.now() - startTime;
  }

  private recordSuccess(responseTime: number): void {
    this.results.totalRequests++;
    this.results.successfulRequests++;
    this.results.minResponseTime = Math.min(this.results.minResponseTime, responseTime);
    this.results.maxResponseTime = Math.max(this.results.maxResponseTime, responseTime);
  }

  private recordError(error: any): void {
    this.results.totalRequests++;
    this.results.failedRequests++;

    const errorType = error.name || 'UnknownError';
    const existingError = this.results.errors.find(e => e.type === errorType);

    if (existingError) {
      existingError.count++;
    } else {
      this.results.errors.push({
        type: errorType,
        count: 1,
        message: error.message || 'Unknown error',
      });
    }
  }

  private calculateMetrics(): void {
    const duration = (this.endTime - this.startTime) / 1000;
    this.results.requestsPerSecond = this.results.totalRequests / duration;

    // Calculate percentiles (simplified)
    // In a real implementation, you'd collect all response times and calculate percentiles
    this.results.p95ResponseTime = this.results.maxResponseTime * 0.95;
    this.results.p99ResponseTime = this.results.maxResponseTime * 0.99;
    this.results.averageResponseTime = (this.results.minResponseTime + this.results.maxResponseTime) / 2;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Predefined load test scenarios
export const LOAD_TEST_SCENARIOS = {
  // Light load: 10 users for 2 minutes
  light: {
    concurrentUsers: 10,
    duration: 120,
    rampUpTime: 30,
    endpoint: 'http://localhost:5173',
    requests: [
      { path: '/', method: 'GET' as const, weight: 40 },
      { path: '/specialists', method: 'GET' as const, weight: 20 },
      { path: '/signup', method: 'GET' as const, weight: 15 },
      { path: '/signin', method: 'GET' as const, weight: 15 },
      { path: '/dashboard', method: 'GET' as const, weight: 10 },
    ],
  },

  // Medium load: 50 users for 5 minutes
  medium: {
    concurrentUsers: 50,
    duration: 300,
    rampUpTime: 60,
    endpoint: 'http://localhost:5173',
    requests: [
      { path: '/', method: 'GET' as const, weight: 30 },
      { path: '/specialists', method: 'GET' as const, weight: 20 },
      { path: '/dashboard', method: 'GET' as const, weight: 25 },
      { path: '/patients', method: 'GET' as const, weight: 15 },
      { path: '/appointments', method: 'GET' as const, weight: 10 },
    ],
  },

  // Heavy load: 100 users for 10 minutes
  heavy: {
    concurrentUsers: 100,
    duration: 600,
    rampUpTime: 120,
    endpoint: 'http://localhost:5173',
    requests: [
      { path: '/', method: 'GET' as const, weight: 25 },
      { path: '/dashboard', method: 'GET' as const, weight: 30 },
      { path: '/patients', method: 'GET' as const, weight: 20 },
      { path: '/appointments', method: 'GET' as const, weight: 15 },
      { path: '/reports', method: 'GET' as const, weight: 10 },
    ],
  },
};

// Performance benchmarking
export class PerformanceBenchmark {
  static async runBenchmark(scenario: keyof typeof LOAD_TEST_SCENARIOS): Promise<LoadTestResult> {
    const config = LOAD_TEST_SCENARIOS[scenario];
    const runner = new LoadTestRunner(config);

    console.log(`Running ${scenario} load test...`);
    const result = await runner.runLoadTest();

    console.log(`Load test completed for ${scenario}:`);
    console.log(`Total requests: ${result.totalRequests}`);
    console.log(`Success rate: ${((result.successfulRequests / result.totalRequests) * 100).toFixed(2)}%`);
    console.log(`Average response time: ${result.averageResponseTime}ms`);
    console.log(`Requests per second: ${result.requestsPerSecond.toFixed(2)}`);

    return result;
  }

  static evaluatePerformance(result: LoadTestResult): {
    grade: 'A' | 'B' | 'C' | 'D' | 'F';
    issues: string[];
    recommendations: string[];
  } {
    const issues: string[] = [];
    const recommendations: string[] = [];
    let score = 100;

    // Success rate evaluation
    const successRate = (result.successfulRequests / result.totalRequests) * 100;
    if (successRate < 95) {
      issues.push(`Low success rate: ${successRate.toFixed(2)}%`);
      recommendations.push('Investigate server errors and optimize error handling');
      score -= 20;
    }

    // Response time evaluation
    if (result.averageResponseTime > 1000) {
      issues.push(`High average response time: ${result.averageResponseTime}ms`);
      recommendations.push('Optimize database queries and implement caching');
      score -= 15;
    }

    if (result.p95ResponseTime > 2000) {
      issues.push(`High 95th percentile response time: ${result.p95ResponseTime}ms`);
      recommendations.push('Identify and optimize slow endpoints');
      score -= 10;
    }

    // Throughput evaluation
    if (result.requestsPerSecond < 10) {
      issues.push(`Low throughput: ${result.requestsPerSecond.toFixed(2)} RPS`);
      recommendations.push('Scale horizontally and optimize resource usage');
      score -= 15;
    }

    // Error evaluation
    if (result.errors.length > 0) {
      issues.push(`${result.errors.length} different error types encountered`);
      recommendations.push('Fix application errors and improve error handling');
      score -= 10;
    }

    // Grade calculation
    let grade: 'A' | 'B' | 'C' | 'D' | 'F';
    if (score >= 90) grade = 'A';
    else if (score >= 80) grade = 'B';
    else if (score >= 70) grade = 'C';
    else if (score >= 60) grade = 'D';
    else grade = 'F';

    return { grade, issues, recommendations };
  }
}

// Run performance tests
export const runPerformanceTests = async (): Promise<void> => {
  console.log('🚀 Starting Performance Tests');

  try {
    // Run light load test
    const lightResult = await PerformanceBenchmark.runBenchmark('light');
    const lightEvaluation = PerformanceBenchmark.evaluatePerformance(lightResult);

    console.log('\n📊 Light Load Test Results:');
    console.log(`Grade: ${lightEvaluation.grade}`);
    if (lightEvaluation.issues.length > 0) {
      console.log('Issues:', lightEvaluation.issues);
      console.log('Recommendations:', lightEvaluation.recommendations);
    }

    // Run medium load test
    const mediumResult = await PerformanceBenchmark.runBenchmark('medium');
    const mediumEvaluation = PerformanceBenchmark.evaluatePerformance(mediumResult);

    console.log('\n📊 Medium Load Test Results:');
    console.log(`Grade: ${mediumEvaluation.grade}`);
    if (mediumEvaluation.issues.length > 0) {
      console.log('Issues:', mediumEvaluation.issues);
      console.log('Recommendations:', mediumEvaluation.recommendations);
    }

    // Summary
    console.log('\n✅ Performance Tests Completed');
    console.log(`Light Load: ${lightEvaluation.grade} (${lightResult.requestsPerSecond.toFixed(2)} RPS)`);
    console.log(`Medium Load: ${mediumEvaluation.grade} (${mediumResult.requestsPerSecond.toFixed(2)} RPS)`);

  } catch (error) {
    console.error('❌ Performance tests failed:', error);
  }
};
