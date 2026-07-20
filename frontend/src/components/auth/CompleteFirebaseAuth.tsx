import React, { useState, useEffect } from 'react'
import { firebaseService, FirebaseUser } from '@/lib/firebase'

interface CompleteFirebaseAuthProps {
  onSuccess?: (user: FirebaseUser) => void
  onError?: (error: any) => void
  onAuthStateChange?: (user: FirebaseUser | null) => void
}

export default function CompleteFirebaseAuth({ 
  onSuccess, 
  onError, 
  onAuthStateChange 
}: CompleteFirebaseAuthProps) {
  const [user, setUser] = useState<FirebaseUser | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [authMethod, setAuthMethod] = useState<'google' | 'phone' | 'email'>('google')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [verificationCode, setVerificationCode] = useState('')
  const [verificationId, setVerificationId] = useState('')
  const [showCodeInput, setShowCodeInput] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')

  useEffect(() => {
    // Listen for auth state changes
    const unsubscribe = firebaseService.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser)
      onAuthStateChange?.(firebaseUser)
    })

    return () => unsubscribe()
  }, [onAuthStateChange])

  const handleGoogleSignIn = async () => {
    setIsLoading(true)
    try {
      const result = await firebaseService.signInWithGoogle()
      
      if (result.user) {
        // Send token to backend for verification
        const response = await fetch('/api/firebase/complete/verify-token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            id_token: result.user.accessToken,
            auth_provider: 'google'
          })
        })

        if (response.ok) {
          const data = await response.json()
          onSuccess?.(data.user)
        } else {
          const error = await response.json()
          onError?.(error)
        }
      } else {
        onError?.(result.error)
      }
    } catch (error) {
      onError?.(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handlePhoneSignIn = async () => {
    if (!showCodeInput) {
      // Send verification code
      setIsLoading(true)
      try {
        const response = await fetch('/api/firebase/complete/phone-signin', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            phone_number: phoneNumber
          })
        })

        if (response.ok) {
          setShowCodeInput(true)
        } else {
          const error = await response.json()
          onError?.(error)
        }
      } catch (error) {
        onError?.(error)
      } finally {
        setIsLoading(false)
      }
    } else {
      // Verify code
      setIsLoading(true)
      try {
        const response = await fetch('/api/firebase/complete/phone-signin', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            phone_number: phoneNumber,
            verification_code: verificationCode,
            verification_id: verificationId
          })
        })

        if (response.ok) {
          const data = await response.json()
          onSuccess?.(data.user)
        } else {
          const error = await response.json()
          onError?.(error)
        }
      } catch (error) {
        onError?.(error)
      } finally {
        setIsLoading(false)
      }
    }
  }

  const handleEmailSignIn = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/firebase/complete/create-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          display_name: displayName
        })
      })

      if (response.ok) {
        const data = await response.json()
        onSuccess?.(data.user)
      } else {
        const error = await response.json()
        onError?.(error)
      }
    } catch (error) {
      onError?.(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignOut = async () => {
    setIsLoading(true)
    try {
      await firebaseService.signOut()
      setUser(null)
    } catch (error) {
      onError?.(error)
    } finally {
      setIsLoading(false)
    }
  }

  const resetPhoneForm = () => {
    setPhoneNumber('')
    setVerificationCode('')
    setVerificationId('')
    setShowCodeInput(false)
  }

  if (user) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Welcome Back!</h2>
          
          {user.photoURL && (
            <img
              src={user.photoURL}
              alt="Profile"
              className="w-20 h-20 rounded-full mx-auto mb-4"
            />
          )}
          
          <div className="space-y-2">
            <p className="text-lg font-medium text-gray-900">{user.displayName}</p>
            <p className="text-sm text-gray-600">{user.email}</p>
            {user.phoneNumber && (
              <p className="text-sm text-gray-600">{user.phoneNumber}</p>
            )}
            <div className="flex justify-center space-x-4 text-sm">
              <span className={`px-2 py-1 rounded ${user.emailVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                {user.emailVerified ? 'Email Verified' : 'Email Not Verified'}
              </span>
              <span className="px-2 py-1 rounded bg-blue-100 text-blue-800">
                Authenticated
              </span>
            </div>
          </div>
          
          <button
            onClick={handleSignOut}
            disabled={isLoading}
            className="mt-6 w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
          >
            {isLoading ? 'Signing Out...' : 'Sign Out'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
        Sign In to RPM Platform
      </h2>

      {/* Auth Method Selector */}
      <div className="flex space-x-4 border-b border-gray-200 mb-6">
        <button
          onClick={() => setAuthMethod('google')}
          className={`pb-2 px-1 text-sm font-medium ${
            authMethod === 'google'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Google
        </button>
        <button
          onClick={() => setAuthMethod('phone')}
          className={`pb-2 px-1 text-sm font-medium ${
            authMethod === 'phone'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Phone
        </button>
        <button
          onClick={() => setAuthMethod('email')}
          className={`pb-2 px-1 text-sm font-medium ${
            authMethod === 'email'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Email
        </button>
      </div>

      {/* Google Authentication */}
      {authMethod === 'google' && (
        <div className="space-y-4">
          <button
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-white text-gray-900 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
            ) : (
              <>
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85 2.22c.81-1.23 2.31-2.06 3.81-2.06z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span className="font-medium">Continue with Google</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Phone Authentication */}
      {authMethod === 'phone' && (
        <div className="space-y-4">
          {!showCodeInput ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+1234567890"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isLoading}
              />
              <button
                onClick={handlePhoneSignIn}
                disabled={isLoading || !phoneNumber}
                className="mt-4 w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {isLoading ? 'Sending...' : 'Send Verification Code'}
              </button>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Verification Code
              </label>
              <input
                type="text"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                placeholder="Enter 6-digit code"
                maxLength={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isLoading}
              />
              <div className="mt-4 space-y-2">
                <button
                  onClick={handlePhoneSignIn}
                  disabled={isLoading || !verificationCode}
                  className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                >
                  {isLoading ? 'Verifying...' : 'Verify Code'}
                </button>
                <button
                  onClick={resetPhoneForm}
                  disabled={isLoading}
                  className="w-full py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  Change Phone Number
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Email Authentication */}
      {authMethod === 'email' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isLoading}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isLoading}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Display Name (Optional)
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your Name"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isLoading}
            />
          </div>
          
          <button
            onClick={handleEmailSignIn}
            disabled={isLoading || !email || !password}
            className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50"
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </div>
      )}
    </div>
  )
}
