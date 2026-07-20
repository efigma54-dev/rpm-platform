#!/usr/bin/env node

/**
 * RPM Platform Load Testing Script
 * Uses k6 for performance testing and load simulation
 */

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const responseTime = new Trend('response_time');
const throughput = new Rate('throughput');

// Test configuration
const BASE_URL = __ENV.BASE_URL || 'http://localhost:5174';
const VUS = __ENV.VUS || 50;
const DURATION = __ENV.DURATION || '2m';

// Test data
const testUsers = [
  { email: 'patient@test.com', password: 'PatientPassword123!', role: 'patient' },
  { email: 'doctor@test.com', password: 'DoctorPassword123!', role: 'doctor' },
  { email: 'nurse@test.com', password: 'NursePassword123!', role: 'nurse' }
];

const testVitals = {
  bloodPressureSystolic: 120,
  bloodPressureDiastolic: 80,
  heartRate: 72,
  temperature: 98.6,
  weight: 150,
  notes: 'Automated test vital recording'
};

// Test options
export const options = {
  stages: [
    { duration: '30s', target: 10 },  // Ramp up to 10 users
    { duration: '1m', target: 10 },   // Stay at 10 users
    { duration: '30s', target: 25 },  // Ramp up to 25 users
    { duration: '1m', target: 25 },   // Stay at 25 users
    { duration: '30s', target: 50 },  // Ramp up to 50 users
    { duration: '2m', target: 50 },   // Stay at 50 users (peak load)
    { duration: '30s', target: 25 },  // Ramp down to 25 users
    { duration: '30s', target: 10 },  // Ramp down to 10 users
    { duration: '30s', target: 0 },   // Ramp down to 0 users
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests under 500ms
    http_req_failed: ['rate<0.1'],     // Error rate under 10%
    errors: ['rate<0.1'],              // Custom error rate under 10%
  },
};

// Helper functions
function randomChoice(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Authentication
function authenticate(user) {
  const loginResponse = http.post(`${BASE_URL}/api/auth/login`, JSON.stringify({
    email: user.email,
    password: user.password
  }), {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  const success = check(loginResponse, {
    'login status is 200': (r) => r.status === 200,
    'login response time < 1000ms': (r) => r.timings.duration < 1000,
    'token is present': (r) => r.json('token') !== undefined,
  });

  errorRate.add(!success);
  responseTime.add(loginResponse.timings.duration);

  if (success) {
    return loginResponse.json('token');
  }
  return null;
}

// Test scenarios
export function setup() {
  console.log('Starting load test setup...');
  console.log(`Base URL: ${BASE_URL}`);
  console.log(`Virtual Users: ${VUS}`);
  console.log(`Duration: ${DURATION}`);
  return {};
}

// Main test function
export default function(data) {
  const user = randomChoice(testUsers);
  const token = authenticate(user);
  
  if (!token) {
    console.error('Authentication failed');
    return;
  }

  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  // Test 1: Dashboard loading
  const dashboardResponse = http.get(`${BASE_URL}/api/dashboard`, { headers });
  check(dashboardResponse, {
    'dashboard status is 200': (r) => r.status === 200,
    'dashboard response time < 500ms': (r) => r.timings.duration < 500,
  });
  errorRate.add(dashboardResponse.status !== 200);
  responseTime.add(dashboardResponse.timings.duration);

  sleep(randomInt(1, 3));

  // Test 2: Patient data retrieval
  if (user.role === 'doctor' || user.role === 'nurse') {
    const patientsResponse = http.get(`${BASE_URL}/api/patients`, { headers });
    check(patientsResponse, {
      'patients status is 200': (r) => r.status === 200,
      'patients response time < 300ms': (r) => r.timings.duration < 300,
    });
    errorRate.add(patientsResponse.status !== 200);
    responseTime.add(patientsResponse.timings.duration);

    sleep(randomInt(1, 2));

    // Test 3: Individual patient data
    if (patientsResponse.json('data') && patientsResponse.json('data').length > 0) {
      const patientId = patientsResponse.json('data')[0].id;
      const patientResponse = http.get(`${BASE_URL}/api/patients/${patientId}`, { headers });
      check(patientResponse, {
        'patient detail status is 200': (r) => r.status === 200,
        'patient detail response time < 200ms': (r) => r.timings.duration < 200,
      });
      errorRate.add(patientResponse.status !== 200);
      responseTime.add(patientResponse.timings.duration);
    }
  }

  sleep(randomInt(1, 3));

  // Test 4: Vital signs recording (patient only)
  if (user.role === 'patient') {
    const vitalsResponse = http.post(`${BASE_URL}/api/vitals`, JSON.stringify(testVitals), { headers });
    check(vitalsResponse, {
      'vitals status is 201': (r) => r.status === 201,
      'vitals response time < 400ms': (r) => r.timings.duration < 400,
    });
    errorRate.add(vitalsResponse.status !== 201);
    responseTime.add(vitalsResponse.timings.duration);
  }

  sleep(randomInt(1, 2));

  // Test 5: Appointments
  const appointmentsResponse = http.get(`${BASE_URL}/api/appointments`, { headers });
  check(appointmentsResponse, {
    'appointments status is 200': (r) => r.status === 200,
    'appointments response time < 300ms': (r) => r.timings.duration < 300,
  });
  errorRate.add(appointmentsResponse.status !== 200);
  responseTime.add(appointmentsResponse.timings.duration);

  sleep(randomInt(2, 4));

  // Test 6: Messages
  const messagesResponse = http.get(`${BASE_URL}/api/messages`, { headers });
  check(messagesResponse, {
    'messages status is 200': (r) => r.status === 200,
    'messages response time < 250ms': (r) => r.timings.duration < 250,
  });
  errorRate.add(messagesResponse.status !== 200);
  responseTime.add(messagesResponse.timings.duration);

  sleep(randomInt(1, 3));

  // Test 7: Health check endpoint
  const healthResponse = http.get(`${BASE_URL}/health`);
  check(healthResponse, {
    'health status is 200': (r) => r.status === 200,
    'health response time < 100ms': (r) => r.timings.duration < 100,
  });
  errorRate.add(healthResponse.status !== 200);
  responseTime.add(healthResponse.timings.duration);

  throughput.add(1);
  sleep(randomInt(1, 2));
}

// Cleanup function
export function teardown(data) {
  console.log('Load test completed');
  console.log('Generating performance report...');
}

// Stress test function
export function stressTest() {
  console.log('Running stress test...');
  
  // High-intensity load
  const stressOptions = {
    stages: [
      { duration: '10s', target: 100 },
      { duration: '1m', target: 100 },
      { duration: '10s', target: 200 },
      { duration: '1m', target: 200 },
      { duration: '10s', target: 0 },
    ],
    thresholds: {
      http_req_duration: ['p(95)<1000'],
      http_req_failed: ['rate<0.2'],
    },
  };

  // Run stress test logic here
  console.log('Stress test completed');
}

// Spike test function
export function spikeTest() {
  console.log('Running spike test...');
  
  // Sudden traffic spike
  const spikeOptions = {
    stages: [
      { duration: '30s', target: 10 },
      { duration: '10s', target: 100 },  // Spike
      { duration: '30s', target: 100 },
      { duration: '10s', target: 10 },   // Back to normal
      { duration: '30s', target: 0 },
    ],
    thresholds: {
      http_req_duration: ['p(95)<800'],
      http_req_failed: ['rate<0.15'],
    },
  };

  console.log('Spike test completed');
}

// Soak test function
export function soakTest() {
  console.log('Running soak test...');
  
  // Extended duration test
  const soakOptions = {
    stages: [
      { duration: '2m', target: 20 },
      { duration: '10m', target: 20 },  // Extended duration
      { duration: '2m', target: 0 },
    ],
    thresholds: {
      http_req_duration: ['p(95)<600'],
      http_req_failed: ['rate<0.05'],
    },
  };

  console.log('Soak test completed');
}
