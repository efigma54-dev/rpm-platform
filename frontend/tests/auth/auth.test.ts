import { describe, it, expect, vi, beforeEach } from 'vitest'
import { firebaseService } from '@/lib/firebase'

// Mock Firebase modules
vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(() => ({ name: 'test-app' })),
  getApps: vi.fn(() => []),
}))

vi.mock('firebase/auth', () => {
  const GoogleAuthProviderMock = vi.fn(function (this: any) {
    this.addScope = vi.fn()
    return this
  })

  const PhoneAuthProviderMock = vi.fn(function (this: any) {
    this.verifyPhoneNumber = vi.fn((phoneNumber: string) => {
      if (phoneNumber === 'invalid') {
        return Promise.reject(new Error('Invalid phone number'))
      }
      return Promise.resolve('test-verification-id')
    })
    this.credential = vi.fn(() => ({}))
    return this
  })
  // @ts-ignore
  PhoneAuthProviderMock.credential = vi.fn(() => ({}))

  const RecaptchaVerifierMock = vi.fn(function (this: any) {
    return this
  })

  return {
    getAuth: vi.fn(() => ({ currentUser: null })),
    GoogleAuthProvider: GoogleAuthProviderMock,
    RecaptchaVerifier: RecaptchaVerifierMock,
    signInWithPopup: vi.fn(() => Promise.resolve({
      user: {
        uid: 'test-uid',
        email: 'test@example.com',
        displayName: 'Test User',
        phoneNumber: '+1234567890',
        photoURL: 'https://example.com/photo.jpg',
        emailVerified: true,
        getIdToken: vi.fn(() => Promise.resolve('test-token'))
      }
    })),
    signInWithPhoneNumber: vi.fn(() => Promise.resolve({ verificationId: 'test-verification-id' })),
    PhoneAuthProvider: PhoneAuthProviderMock,
    signInWithCredential: vi.fn(() => Promise.resolve({
      user: {
        uid: 'test-uid',
        email: 'test@example.com',
        displayName: 'Test User',
        phoneNumber: '+1234567890',
        photoURL: 'https://example.com/photo.jpg',
        emailVerified: true,
        getIdToken: vi.fn(() => Promise.resolve('test-token'))
      }
    })),
    signOut: vi.fn(() => Promise.resolve()),
    onAuthStateChanged: vi.fn(() => vi.fn(() => {}))
  }
})

vi.mock('firebase/analytics', () => ({
  getAnalytics: vi.fn(() => ({}))
}))

describe('FirebaseService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('signInWithGoogle', () => {
    it('should successfully sign in with Google', async () => {
      const result = await firebaseService.signInWithGoogle()
      
      expect(result.user).not.toBeNull()
      expect(result.user?.uid).toBe('test-uid')
      expect(result.user?.email).toBe('test@example.com')
      expect(result.error).toBeNull()
    })

    it('should handle sign in errors', async () => {
      const { signInWithPopup } = await import('firebase/auth')
      vi.mocked(signInWithPopup).mockRejectedValueOnce(new Error('Auth failed'))
      
      const result = await firebaseService.signInWithGoogle()
      
      expect(result.user).toBeNull()
      expect(result.error).not.toBeNull()
      expect(result.error?.message).toBe('Auth failed')
    })
  })

  describe('signInWithPhone', () => {
    it('should successfully send verification code', async () => {
      const result = await firebaseService.signInWithPhone('+1234567890', 'recaptcha-container')
      
      expect(result.verificationId).toBe('test-verification-id')
      expect(result.error).toBeNull()
    })

    it('should handle phone auth errors', async () => {
      const { signInWithPhoneNumber } = await import('firebase/auth')
      vi.mocked(signInWithPhoneNumber).mockRejectedValueOnce(new Error('Invalid phone number'))
      
      const result = await firebaseService.signInWithPhone('invalid', 'recaptcha-container')
      
      expect(result.verificationId).toBeNull()
      expect(result.error).not.toBeNull()
    })
  })

  describe('verifyPhoneCode', () => {
    it('should successfully verify phone code', async () => {
      const result = await firebaseService.verifyPhoneCode('test-verification-id', '123456')
      
      expect(result.user).not.toBeNull()
      expect(result.user?.uid).toBe('test-uid')
      expect(result.error).toBeNull()
    })

    it('should handle verification errors', async () => {
      const { signInWithCredential } = await import('firebase/auth')
      vi.mocked(signInWithCredential).mockRejectedValueOnce(new Error('Invalid code'))
      
      const result = await firebaseService.verifyPhoneCode('test-verification-id', '000000')
      
      expect(result.user).toBeNull()
      expect(result.error).not.toBeNull()
    })
  })

  describe('signOut', () => {
    it('should successfully sign out', async () => {
      const result = await firebaseService.signOut()
      
      expect(result.success).toBe(true)
      expect(result.error).toBeNull()
    })

    it('should handle sign out errors', async () => {
      const { signOut } = await import('firebase/auth')
      vi.mocked(signOut).mockRejectedValueOnce(new Error('Sign out failed'))
      
      const result = await firebaseService.signOut()
      
      expect(result.success).toBe(false)
      expect(result.error).not.toBeNull()
    })
  })

  describe('getCurrentUser', () => {
    it('should return null when no user is signed in', () => {
      const user = firebaseService.getCurrentUser()
      
      expect(user).toBeNull()
    })
  })

  describe('getIdToken', () => {
    it('should return null when no user is signed in', async () => {
      const token = await firebaseService.getIdToken()
      
      expect(token).toBeNull()
    })
  })
})
