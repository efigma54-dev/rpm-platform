/**
 * Authentication Service - Comprehensive auth handling
 * Supports Google OAuth, Phone authentication, and Email/Password
 */
import { supabase } from './supabase'

export interface AuthResult {
  success: boolean
  error?: string
  user?: any
}

export interface PhoneAuthResult {
  success: boolean
  error?: string
  verificationId?: string
}

class AuthService {
  /**
   * Sign in with Google OAuth
   */
  async signInWithGoogle(): Promise<AuthResult> {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      })

      if (error) {
        console.error('Google sign-in error:', error)
        return { success: false, error: error.message }
      }

      return { success: true, user: null } // OAuth redirects, user will be set via auth state change
    } catch (err) {
      console.error('Google sign-in exception:', err)
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to sign in with Google'
      }
    }
  }

  /**
   * Sign in with phone number
   */
  async signInWithPhone(phoneNumber: string): Promise<PhoneAuthResult> {
    try {
      const { data, error } = await supabase.auth.signInWithOtp({
        phone: phoneNumber,
        options: {
          channel: 'sms',
          shouldCreateUser: true,
        },
      })

      if (error) {
        console.error('Phone sign-in error:', error)
        return { success: false, error: error.message }
      }

      return {
        success: true,
        verificationId: 'verification_sent' // OTP sent successfully
      }
    } catch (err) {
      console.error('Phone sign-in exception:', err)
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to send verification code'
      }
    }
  }

  /**
   * Verify phone OTP
   */
  async verifyPhoneOTP(phoneNumber: string, token: string): Promise<AuthResult> {
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: phoneNumber,
        token,
        type: 'sms',
      })

      if (error) {
        console.error('Phone OTP verification error:', error)
        return { success: false, error: error.message }
      }

      return { success: true, user: data.user }
    } catch (err) {
      console.error('Phone OTP verification exception:', err)
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to verify phone number'
      }
    }
  }

  /**
   * Sign in with email and password
   */
  async signInWithEmail(email: string, password: string): Promise<AuthResult> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        console.error('Email sign-in error:', error)
        // Map common Supabase error statuses/messages to UX-friendly text
        const status = (error as any)?.status
        const msg = (error as any)?.message || String(error)

        if (status === 401 || /invalid credential|invalid password|invalid login/i.test(msg)) {
          return { success: false, error: 'Incorrect email or password.' }
        }

        if (status >= 500) {
          return { success: false, error: 'Server error. Try again later.' }
        }

        if (/network|fetch|failed to fetch|ENOTFOUND|getaddrinfo/i.test(msg)) {
          return { success: false, error: 'Backend unavailable. Please check your connection or try later.' }
        }

        return { success: false, error: msg }
      }

      // Defensive: ensure user exists
      if (!data || !data.user) {
        return { success: false, error: 'Authentication failed. No session returned.' }
      }

      return { success: true, user: data.user }
    } catch (err) {
      console.error('Email sign-in exception:', err)
      const message = err instanceof Error ? err.message : String(err)
      if (/network|fetch|ENOTFOUND|getaddrinfo/i.test(message)) {
        return { success: false, error: 'Backend unavailable. Please check your connection or try later.' }
      }
      return {
        success: false,
        error: message || 'Failed to sign in with email'
      }
    }
  }

  /**
   * Sign up with email and password
   */
  async signUpWithEmail(email: string, password: string, fullName: string): Promise<AuthResult> {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role: 'patient', // Default role for new users
          },
        },
      })

      if (error) {
        console.error('Email sign-up error:', error)
        return { success: false, error: error.message }
      }

      return { success: true, user: data.user }
    } catch (err) {
      console.error('Email sign-up exception:', err)
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to sign up with email'
      }
    }
  }

  /**
   * Sign out
   */
  async signOut(): Promise<AuthResult> {
    try {
      const { error } = await supabase.auth.signOut()

      if (error) {
        console.error('Sign-out error:', error)
        return { success: false, error: error.message }
      }

      return { success: true }
    } catch (err) {
      console.error('Sign-out exception:', err)
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to sign out'
      }
    }
  }

  /**
   * Get current session
   */
  async getCurrentSession() {
    try {
      const { data: { session }, error } = await supabase.auth.getSession()

      if (error) {
        console.error('Get session error:', error)
        return null
      }

      return session
    } catch (err) {
      console.error('Get session exception:', err)
      return null
    }
  }

  /**
   * Get current user
   */
  async getCurrentUser() {
    try {
      const { data: { user }, error } = await supabase.auth.getUser()

      if (error) {
        console.error('Get user error:', error)
        return null
      }

      return user
    } catch (err) {
      console.error('Get user exception:', err)
      return null
    }
  }

  /**
   * Reset password
   */
  async resetPassword(email: string): Promise<AuthResult> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })

      if (error) {
        console.error('Reset password error:', error)
        return { success: false, error: error.message }
      }

      return { success: true }
    } catch (err) {
      console.error('Reset password exception:', err)
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to reset password'
      }
    }
  }

  /**
   * Update user metadata
   */
  async updateUserMetadata(metadata: Record<string, any>): Promise<AuthResult> {
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: metadata,
      })

      if (error) {
        console.error('Update metadata error:', error)
        return { success: false, error: error.message }
      }

      return { success: true, user: data.user }
    } catch (err) {
      console.error('Update metadata exception:', err)
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to update user metadata'
      }
    }
  }

  /**
   * Listen to auth state changes
   */
  onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback)
  }
}

export const authService = new AuthService()

// Phone number validation
export function isValidPhoneNumber(phone: string): boolean {
  // Remove all non-digit characters
  const cleanPhone = phone.replace(/\D/g, '')

  // Check if it's a valid phone number (10-15 digits)
  return cleanPhone.length >= 10 && cleanPhone.length <= 15
}

// Format phone number for display
export function formatPhoneNumber(phone: string): string {
  const cleanPhone = phone.replace(/\D/g, '')

  if (cleanPhone.length === 10) {
    return `(${cleanPhone.slice(0, 3)}) ${cleanPhone.slice(3, 6)}-${cleanPhone.slice(6)}`
  } else if (cleanPhone.length > 10) {
    return `+${cleanPhone.slice(0, cleanPhone.length - 10)} (${cleanPhone.slice(-10, -7)}) ${cleanPhone.slice(-7, -4)}-${cleanPhone.slice(-4)}`
  }

  return phone
}

// Email validation
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Password validation
export function isValidPassword(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long')
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter')
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter')
  }

  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number')
  }

  return {
    valid: errors.length === 0,
    errors
  }
}
