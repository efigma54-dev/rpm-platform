export const APP_NAME = 'MediPulse'
export const APP_VERSION = '1.0.0'

export const VITALS_REFRESH_INTERVAL = 5000  // ms
export const ALERTS_REFRESH_INTERVAL = 10000 // ms
export const STATS_REFRESH_INTERVAL  = 30000 // ms

export const VITAL_UNITS = {
  heart_rate:       'bpm',
  spo2:             '%',
  systolic_bp:      'mmHg',
  diastolic_bp:     'mmHg',
  temperature:      '°C',
  respiratory_rate: '/min',
} as const

export const VITAL_LABELS = {
  heart_rate:       'Heart Rate',
  spo2:             'SpO₂',
  systolic_bp:      'Systolic BP',
  diastolic_bp:     'Diastolic BP',
  temperature:      'Temperature',
  respiratory_rate: 'Respiratory Rate',
} as const

export const VITAL_NORMAL_RANGES = {
  heart_rate:       { min: 60,   max: 100,  unit: 'bpm'  },
  spo2:             { min: 95,   max: 100,  unit: '%'    },
  systolic_bp:      { min: 90,   max: 120,  unit: 'mmHg' },
  diastolic_bp:     { min: 60,   max: 80,   unit: 'mmHg' },
  temperature:      { min: 36.1, max: 37.2, unit: '°C'   },
  respiratory_rate: { min: 12,   max: 18,   unit: '/min' },
} as const

export const ROUTES = {
  HOME:      '/',
  LOGIN:     '/login',
  DASHBOARD: '/dashboard',
  PATIENTS:  '/patients',
  PATIENT:   '/patients/:id',
  ALERTS:    '/alerts',
  REPORTS:   '/reports',
  SETTINGS:  '/settings',
  PROFILE:   '/profile',
} as const
