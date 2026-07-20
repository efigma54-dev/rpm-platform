/**
 * Firebase Configuration and Authentication Service
 */
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithPhoneNumber, signInWithCredential, RecaptchaVerifier, PhoneAuthProvider, User, signOut, onAuthStateChanged } from 'firebase/auth'
import { getAnalytics } from 'firebase/analytics'

// Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const analytics = getAnalytics(app)
const auth = getAuth(app)

// Google Provider
const googleProvider = new GoogleAuthProvider()
googleProvider.addScope('email')
googleProvider.addScope('profile')

export interface FirebaseUser {
  uid: string
  email: string | null
  displayName: string | null
  photoURL: string | null
  emailVerified: boolean
  phoneNumber: string | null
  accessToken?: string
}

export interface AuthError {
  code: string
  message: string
}

class FirebaseService {
  private static instance: FirebaseService
  public auth = auth
  public googleProvider = googleProvider

  private constructor() { }

  public static getInstance(): FirebaseService {
    if (!FirebaseService.instance) {
      FirebaseService.instance = new FirebaseService()
    }
    return FirebaseService.instance
  }

  // Google Sign In
  async signInWithGoogle(): Promise<{ user: FirebaseUser | null; error: AuthError | null }> {
    try {
      const result = await signInWithPopup(auth, googleProvider)
      const user = result.user

      const firebaseUser: FirebaseUser = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        emailVerified: user.emailVerified,
        phoneNumber: user.phoneNumber,
        accessToken: await user.getIdToken()
      }

      return { user: firebaseUser, error: null }
    } catch (error: any) {
      const authError: AuthError = {
        code: error.code,
        message: error.message
      }
      return { user: null, error: authError }
    }
  }

  // Phone Number Sign In
  async signInWithPhone(phoneNumber: string, recaptchaContainer: string): Promise<{ verificationId: string | null; error: AuthError | null }> {
    try {
      const recaptchaVerifier = new RecaptchaVerifier(auth, recaptchaContainer, {
        size: 'invisible',
        callback: () => { },
        'expired-callback': () => { }
      })

      const phoneAuthProvider = new PhoneAuthProvider(auth)
      const verificationId = await phoneAuthProvider.verifyPhoneNumber(phoneNumber, recaptchaVerifier)

      return { verificationId, error: null }
    } catch (error: any) {
      const authError: AuthError = {
        code: error.code,
        message: error.message
      }
      return { verificationId: null, error: authError }
    }
  }

  // Verify Phone Code
  async verifyPhoneCode(verificationId: string, code: string): Promise<{ user: FirebaseUser | null; error: AuthError | null }> {
    try {
      const phoneCredential = PhoneAuthProvider.credential(verificationId, code)
      const result = await signInWithCredential(auth, phoneCredential)
      const user = result.user

      const firebaseUser: FirebaseUser = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        emailVerified: user.emailVerified,
        phoneNumber: user.phoneNumber,
        accessToken: await user.getIdToken()
      }

      return { user: firebaseUser, error: null }
    } catch (error: any) {
      const authError: AuthError = {
        code: error.code,
        message: error.message
      }
      return { user: null, error: authError }
    }
  }

  // Sign Out
  async signOut(): Promise<{ success: boolean; error: AuthError | null }> {
    try {
      await signOut(auth)
      return { success: true, error: null }
    } catch (error: any) {
      const authError: AuthError = {
        code: error.code,
        message: error.message
      }
      return { success: false, error: authError }
    }
  }

  // Get Current User
  getCurrentUser(): FirebaseUser | null {
    const user = auth.currentUser
    if (!user) return null

    return {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      emailVerified: user.emailVerified,
      phoneNumber: user.phoneNumber
    }
  }

  // Get ID Token
  async getIdToken(): Promise<string | null> {
    try {
      const user = auth.currentUser
      if (!user) return null
      return await user.getIdToken()
    } catch (error: any) {
      console.error('Error getting ID token:', error)
      return null
    }
  }

  // Auth State Observer
  onAuthStateChanged(callback: (user: FirebaseUser | null) => void) {
    return onAuthStateChanged(auth, (user) => {
      if (user) {
        const firebaseUser: FirebaseUser = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          emailVerified: user.emailVerified,
          phoneNumber: user.phoneNumber
        }
        callback(firebaseUser)
      } else {
        callback(null)
      }
    })
  }

  // Refresh Token
  async refreshToken(): Promise<string | null> {
    try {
      const user = auth.currentUser
      if (!user) return null
      return await user.getIdToken(true)
    } catch (error: any) {
      console.error('Error refreshing token:', error)
      return null
    }
  }
}

export const firebaseService = FirebaseService.getInstance()
export { app, auth, analytics }
