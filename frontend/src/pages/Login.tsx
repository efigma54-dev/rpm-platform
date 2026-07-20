import React, { useState } from 'react'
import { useAuth } from '@/components/auth/AuthProvider'
import GoogleLogin from '@/components/auth/GoogleLogin'
import PhoneLogin from '@/components/auth/PhoneLogin'
import { Eye, EyeOff, Mail, Lock, Phone, X } from 'lucide-react'

export default function Login() {
  const { user, signInWithGoogle, signInWithPhone } = useAuth()
  const [authMethod, setAuthMethod] = useState<'google' | 'phone'>('google')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGoogleSuccess = (userData: any) => {
    console.log('Google login successful:', userData)
    setError(null)
  }

  const handleGoogleError = (error: any) => {
    console.error('Google login error:', error)
    setError(error.message || 'Google login failed')
  }

  const handlePhoneSuccess = (userData: any) => {
    console.log('Phone login successful:', userData)
    setError(null)
  }

  const handlePhoneError = (error: any) => {
    console.error('Phone login error:', error)
    setError(error.message || 'Phone login failed')
  }

  if (user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">Welcome Back!</h2>
            <p className="mt-2 text-sm text-gray-600">
              You are logged in as {user.displayName || user.email}
            </p>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-md">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                {user.photoURL && (
                  <img
                    src={user.photoURL}
                    alt="Profile"
                    className="w-12 h-12 rounded-full"
                  />
                )}
                <div>
                  <p className="font-medium text-gray-900">{user.displayName}</p>
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-green-600">✓ Email Verified</span>
                <span className="text-blue-600">✓ Phone: {user.phoneNumber || 'Not set'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">Sign in to RPM Platform</h2>
          <p className="mt-2 text-sm text-gray-600">
            Choose your preferred authentication method
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <X className="h-5 w-5 text-red-400" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Authentication Error</h3>
                <div className="mt-2 text-sm text-red-700">{error}</div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white p-8 rounded-lg shadow-md">
          <div className="space-y-6">
            {/* Auth Method Selector */}
            <div className="flex space-x-4 border-b border-gray-200">
              <button
                onClick={() => setAuthMethod('google')}
                className={`pb-2 px-1 text-sm font-medium ${authMethod === 'google'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                Google
              </button>
              <button
                onClick={() => setAuthMethod('phone')}
                className={`pb-2 px-1 text-sm font-medium ${authMethod === 'phone'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                Phone Number
              </button>
            </div>

            {/* Google Authentication */}
            {authMethod === 'google' && (
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-4">
                    Sign in with your Google account
                  </p>
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    className="w-full"
                  />
                </div>
              </div>
            )}

            {/* Phone Authentication */}
            {authMethod === 'phone' && (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-4">
                    Sign in with your phone number
                  </p>
                  <PhoneLogin
                    onSuccess={handlePhoneSuccess}
                    onError={handlePhoneError}
                  />
                </div>
              </div>
            )}

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>

            {/* Alternative Auth Options */}
            <div className="grid grid-cols-2 gap-3">
              <button className="flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85 2.22c.81-1.23 2.31-2.06 3.81-2.06z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Google
              </button>

              <button className="flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.1-.577-.069-.298-.2-.523-.411-.775-.401-.775-.401-1.626 0-3.194.812-4.161 1.447-.485.368-.993.647-1.561.795-.058.023-.119.035-.184.035-.307 0-.61-.363-1.092-.363-1.092 0-.27.208-.583.373-.964.293-.445.541-1.037.541-1.037 0-1.523-.502-1.523-1.523 0-.816.409-1.523 1.152-1.523.696 0 1.29-.425 1.523-1.178l1.438 1.438c.511.511 1.533.803 2.651.803 1.898 0 3.795-.789 5.162-2.165 1.367-1.376 2.165-3.23 2.165-5.34 0-1.798-.615-3.461-1.645-4.8l1.394-1.394c.394.394 1.025.615 1.676.615 1.375 0 2.697-.425 3.823-1.188.277-.354-.52-.762.52-1.215 0-1.391-.617-1.391-1.391 0-.785.461-1.447.945-1.447 1.019 0 1.842-.469 2.475-1.191l1.438 1.438c.511.511 1.533.803 2.651.803 1.898 0 3.795-.789 5.162-2.165 1.367-1.376 2.165-3.23 2.165-5.34 0-1.798-.615-3.461-1.645-4.8l1.394-1.394c.394.394 1.025.615 1.676.615 1.375 0 2.697-.425 3.823-1.188.277-.354-.52-.762.52-1.215 0-1.391-.617-1.391-1.391 0-.785.461-1.447.945-1.447 1.019 0 1.842-.469 2.475-1.191l1.438 1.438c.511.511 1.533.803 2.651.803 1.898 0 3.795-.789 5.162-2.165 1.367-1.376 2.165-3.23 2.165-5.34 0-1.798-.615-3.461-1.645-4.8l1.394-1.394c.394.394 1.025.615 1.676.615 1.375 0 2.697-.425 3.823-1.188.277-.354-.52-.762.52-1.215 0-1.391-.617-1.391-1.391 0-.785.461-1.447.945-1.447 1.019 0 1.842-.469 2.475-1.191l1.438 1.438c.511.511 1.533.803 2.651.803 1.898 0 3.795-.789 5.162-2.165 1.367-1.376 2.165-3.23 2.165-5.34 0-1.798-.615-3.461-1.645-4.8l1.394-1.394c.394.394 1.025.615 1.676.615 1.375 0 2.697-.425 3.823-1.188.277-.354-.52-.762.52-1.215 0-1.391-.617-1.391-1.391 0-.785.461-1.447.945-1.447 1.019 0 1.842-.469 2.475-1.191l1.438 1.438c.511.511 1.533.803 2.651.803z" />
                </svg>
                GitHub
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
