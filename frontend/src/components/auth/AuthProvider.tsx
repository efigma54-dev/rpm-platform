import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { firebaseService, FirebaseUser } from '@/lib/firebase'

interface AuthContextType {
  user: FirebaseUser | null
  isLoading: boolean
  signInWithGoogle: () => Promise<void>
  signInWithPhone: (phone: string, code: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<FirebaseUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = firebaseService.onAuthStateChanged((user) => {
      setUser(user)
      setIsLoading(false)
    })

    return unsubscribe
  }, [])

  const signInWithGoogle = async () => {
    const result = await firebaseService.signInWithGoogle()
    if (result.user) {
      setUser(result.user)
    } else {
      throw new Error(result.error?.message || 'Google sign in failed')
    }
  }

  const signInWithPhone = async (phone: string, code: string) => {
    const verificationResult = await firebaseService.signInWithPhone(phone, 'recaptcha-container')
    if (!verificationResult.verificationId) {
      throw new Error(verificationResult.error?.message || 'Phone verification failed')
    }

    const result = await firebaseService.verifyPhoneCode(verificationResult.verificationId, code)
    if (result.user) {
      setUser(result.user)
    } else {
      throw new Error(result.error?.message || 'Phone sign in failed')
    }
  }

  const signOut = async () => {
    const result = await firebaseService.signOut()
    if (result.success) {
      setUser(null)
    } else {
      throw new Error(result.error?.message || 'Sign out failed')
    }
  }

  const value = {
    user,
    isLoading,
    signInWithGoogle,
    signInWithPhone,
    signOut
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
