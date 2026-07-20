# RPM Platform API Documentation

## Overview

The RPM (Remote Patient Monitoring) Platform API provides endpoints for managing patient data, monitoring vital signs, and handling healthcare provider interactions.

## Base URL

```
Development: http://localhost:8000/api
Production: https://api.rpm-platform.com/api
```

## Authentication

All API requests (except public endpoints) require authentication using JWT tokens.

### Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

## API Endpoints

### Authentication

#### POST /auth/login
Login user and return JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user123",
      "email": "user@example.com",
      "role": "patient|doctor|nurse|admin",
      "name": "John Doe"
    }
  }
}
```

#### POST /auth/register
Register new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "role": "patient|doctor|nurse"
}
```

#### POST /auth/refresh
Refresh JWT token.

**Request Body:**
```json
{
  "refreshToken": "refresh_token_here"
}
```

### Patients

#### GET /patients
Get list of patients (requires doctor/nurse role).

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Number of results per page (default: 20)
- `search`: Search term for patient names
- `status`: Filter by patient status

**Response:**
```json
{
  "success": true,
  "data": {
    "patients": [
      {
        "id": "patient123",
        "name": "John Doe",
        "email": "john@example.com",
        "status": "active",
        "lastCheckIn": "2024-01-15T10:30:00Z",
        "vitals": {
          "heartRate": 72,
          "bloodPressure": "120/80",
          "oxygenLevel": 98
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "pages": 8
    }
  }
}
```

#### GET /patients/:id
Get patient details by ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "patient123",
    "name": "John Doe",
    "email": "john@example.com",
    "dateOfBirth": "1980-01-15",
    "gender": "male",
    "phone": "+1234567890",
    "address": "123 Main St, City, State",
    "emergencyContact": {
      "name": "Jane Doe",
      "phone": "+1234567890",
      "relationship": "spouse"
    },
    "medicalHistory": [
      {
        "condition": "Hypertension",
        "diagnosedDate": "2020-01-15",
        "status": "active"
      }
    ],
    "vitals": {
      "heartRate": 72,
      "bloodPressure": "120/80",
      "oxygenLevel": 98,
      "temperature": 98.6
    }
  }
}
```

#### POST /patients
Create new patient (requires doctor role).

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "dateOfBirth": "1980-01-15",
  "gender": "male",
  "phone": "+1234567890",
  "address": "123 Main St, City, State",
  "emergencyContact": {
    "name": "Jane Doe",
    "phone": "+1234567890",
    "relationship": "spouse"
  }
}
```

#### PUT /patients/:id
Update patient information (requires doctor role).

#### DELETE /patients/:id
Delete patient (requires admin role).

### Vitals Monitoring

#### GET /patients/:id/vitals
Get patient vital signs history.

**Query Parameters:**
- `startDate`: Start date (ISO 8601 format)
- `endDate`: End date (ISO 8601 format)
- `type`: Vital type (heartRate, bloodPressure, oxygenLevel, temperature)

**Response:**
```json
{
  "success": true,
  "data": {
    "vitals": [
      {
        "id": "vital123",
        "type": "heartRate",
        "value": 72,
        "unit": "bpm",
        "timestamp": "2024-01-15T10:30:00Z",
        "deviceId": "device123"
      }
    ]
  }
}
```

#### POST /patients/:id/vitals
Add new vital signs reading.

**Request Body:**
```json
{
  "type": "heartRate",
  "value": 72,
  "unit": "bpm",
  "deviceId": "device123",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### GET /patients/:id/vitals/latest
Get latest vital signs for patient.

### Alerts

#### GET /alerts
Get list of alerts.

**Query Parameters:**
- `severity`: Alert severity (low, medium, high, critical)
- `status`: Alert status (active, resolved, acknowledged)
- `patientId`: Filter by patient ID

**Response:**
```json
{
  "success": true,
  "data": {
    "alerts": [
      {
        "id": "alert123",
        "patientId": "patient123",
        "type": "high_heart_rate",
        "severity": "high",
        "message": "Heart rate exceeds normal range",
        "timestamp": "2024-01-15T10:30:00Z",
        "status": "active",
        "vitals": {
          "heartRate": 120,
          "normalRange": "60-100"
        }
      }
    ]
  }
}
```

#### POST /alerts/:id/acknowledge
Acknowledge alert (requires healthcare provider role).

#### POST /alerts/:id/resolve
Resolve alert (requires healthcare provider role).

### Appointments

#### GET /appointments
Get list of appointments.

**Query Parameters:**
- `patientId`: Filter by patient ID
- `doctorId`: Filter by doctor ID
- `startDate`: Start date
- `endDate`: End date
- `status`: Appointment status (scheduled, completed, cancelled)

#### POST /appointments
Schedule new appointment.

**Request Body:**
```json
{
  "patientId": "patient123",
  "doctorId": "doctor123",
  "dateTime": "2024-01-20T14:30:00Z",
  "duration": 30,
  "type": "consultation",
  "notes": "Regular checkup"
}
```

#### PUT /appointments/:id
Update appointment details.

#### DELETE /appointments/:id
Cancel appointment.

### Reports

#### GET /reports/patients/:id
Generate patient report.

**Query Parameters:**
- `type`: Report type (summary, detailed, vitals)
- `startDate`: Start date
- `endDate`: End date

#### GET /reports/analytics
Get analytics data (requires admin role).

**Query Parameters:**
- `type`: Analytics type (patients, appointments, alerts)
- `period`: Time period (day, week, month, year)

## WebSocket Events

### Real-time Vitals Monitoring

Connect to WebSocket for real-time vital signs updates:

```javascript
const ws = new WebSocket('ws://localhost:8000/ws/vitals');

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Vitals update:', data);
};
```

**Events:**
- `vital_update`: New vital reading
- `alert_triggered`: New alert triggered
- `patient_status_change`: Patient status updated

## Error Handling

All API errors return consistent error format:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "field": "email",
      "reason": "Invalid email format"
    }
  }
}
```

### Error Codes

- `AUTHENTICATION_REQUIRED`: Authentication required
- `AUTHORIZATION_FAILED`: Insufficient permissions
- `VALIDATION_ERROR`: Input validation failed
- `RESOURCE_NOT_FOUND`: Resource not found
- `RATE_LIMIT_EXCEEDED`: Too many requests
- `SERVER_ERROR`: Internal server error

## Rate Limiting

API requests are rate limited:
- 100 requests per 15 minutes per IP
- 1000 requests per hour per authenticated user

## SDK Examples

### JavaScript/TypeScript

```typescript
import { RPMClient } from '@rpm-platform/sdk';

const client = new RPMClient({
  baseURL: 'http://localhost:8000/api',
  token: 'your-jwt-token'
});

// Get patients
const patients = await client.patients.list();

// Add vital reading
await client.vitals.create('patient123', {
  type: 'heartRate',
  value: 72,
  unit: 'bpm'
});
```

### Python

```python
from rpm_sdk import RPMClient

client = RPMClient(
    base_url='http://localhost:8000/api',
    token='your-jwt-token'
)

# Get patients
patients = client.patients.list()

# Add vital reading
client.vitals.create('patient123', {
    'type': 'heartRate',
    'value': 72,
    'unit': 'bpm'
})
```

## Testing

### API Testing with Postman

Import the Postman collection from `docs/postman-collection.json` to test all endpoints.

### Automated Testing

Run the API test suite:

```bash
npm run test:api
```

## Support

For API support and questions:
- Email: api-support@rpm-platform.com
- Documentation: https://docs.rpm-platform.com
- Status Page: https://status.rpm-platform.com
