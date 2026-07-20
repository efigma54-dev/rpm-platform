/**
 * Validation utilities for the MediPulse RPM Platform
 * Provides common validation functions for forms and data
 */

export interface ValidationResult {
  isValid: boolean
  errors: string[]
  message?: string
}

export interface ValidationRule {
  field: string
  required?: boolean
  minLength?: number
  maxLength?: number
  pattern?: RegExp
  custom?: (value: any) => string | null
}

/**
 * Validates a single field against validation rules
 */
export function validateField(value: any, rules: ValidationRule[]): ValidationResult {
  const errors: string[] = []
  
  for (const rule of rules) {
    if (rule.required && (!value || value === '' || value === null || value === undefined)) {
      errors.push(`${rule.field} is required`)
      continue
    }
    
    if (rule.minLength && value && value.length < rule.minLength) {
      errors.push(`${rule.field} must be at least ${rule.minLength} characters`)
      continue
    }
    
    if (rule.maxLength && value && value.length > rule.maxLength) {
      errors.push(`${rule.field} must be no more than ${rule.maxLength} characters`)
      continue
    }
    
    if (rule.pattern && value && !rule.pattern.test(value)) {
      errors.push(`${rule.field} format is invalid`)
      continue
    }
    
    if (rule.custom && value) {
      const customError = rule.custom(value)
      if (customError) {
        errors.push(customError)
        continue
      }
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    message: errors.length > 0 ? errors.join(', ') : undefined
  }
}

/**
 * Validates email format
 */
export function validateEmail(email: string): ValidationResult {
  const emailRegex = /^[^\s@]+([^\s@]+\.)+[^\s@]+\.[^\s@]+$/
  const isValid = emailRegex.test(email)
  
  return {
    isValid: isValid,
    errors: isValid ? [] : ['Please enter a valid email address'],
    message: isValid ? undefined : 'Please enter a valid email address'
  }
}

/**
 * Validates phone number format
 */
export function validatePhone(phone: string): ValidationResult {
  const phoneRegex = /^\+?[\d\s\-\(\)]{7,}$/
  const isValid = phoneRegex.test(phone.replace(/\s/g, ''))
  
  return {
    isValid: isValid,
    errors: isValid ? [] : ['Please enter a valid phone number'],
    message: isValid ? undefined : 'Please enter a valid phone number'
  }
}

/**
 * Validates patient ID format
 */
export function validatePatientId(patientId: string): ValidationResult {
  const patientIdRegex = /^P\d{4,}$/
  const isValid = patientIdRegex.test(patientId)
  
  return {
    isValid: isValid,
    errors: isValid ? [] : ['Please enter a valid patient ID (e.g., P1234)'],
    message: isValid ? undefined : 'Please enter a valid patient ID (e.g., P1234)'
  }
}

/**
 * Validates vital signs range
 */
export function validateVitalRange(value: number, vitalType: string): ValidationResult {
  const ranges = {
    heart_rate: { min: 40, max: 200, unit: 'bpm' },
    spo2: { min: 70, max: 100, unit: '%' },
    systolic_bp: { min: 80, max: 200, unit: 'mmHg' },
    diastolic_bp: { min: 40, max: 120, unit: 'mmHg' },
    temperature: { min: 35, max: 42, unit: '°C' },
    respiratory_rate: { min: 10, max: 30, unit: 'breaths/min' }
  }
  
  const range = ranges[vitalType as keyof typeof ranges]
  if (!range) {
    return {
      isValid: false,
      errors: ['Unknown vital type'],
      message: 'Unknown vital type'
    }
  }
  
  const isValid = value >= range.min && value <= range.max
  
  return {
    isValid,
    errors: isValid ? [] : [`${vitalType.replace('_', ' ')} must be between ${range.min}-${range.max} ${range.unit}`],
    message: isValid ? undefined : `${vitalType.replace('_', ' ')} must be between ${range.min}-${range.max} ${range.unit}`
  }
}

/**
 * Comprehensive form validation
 */
export function validateForm(data: Record<string, any>, rules: Record<string, ValidationRule[]>): ValidationResult {
  const allErrors: string[] = []
  
  for (const [field, value] of Object.entries(data)) {
    const fieldRules = rules[field] || []
    const result = validateField(value, fieldRules)
    
    if (!result.isValid) {
      allErrors.push(...result.errors)
    }
  }
  
  return {
    isValid: allErrors.length === 0,
    errors: allErrors,
    message: allErrors.length > 0 ? `Please fix: ${allErrors.join(', ')}` : undefined
  }
}
