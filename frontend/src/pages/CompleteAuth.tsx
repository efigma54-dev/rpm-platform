import React, { useState } from 'react'
import CompleteFirebaseAuth from '@/components/auth/CompleteFirebaseAuth'
import { FirebaseUser } from '@/lib/firebase'

export default function CompleteAuth() {
  const [user, setUser] = useState<FirebaseUser | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const handleAuthSuccess = (userData: FirebaseUser) => {
    console.log('Authentication successful:', userData)
    setUser(userData)
    setError(null)
    setLoading(false)
  }

  const handleAuthError = (error: any) => {
    console.error('Authentication error:', error)
    setError(error.message || 'Authentication failed')
    setLoading(false)
  }

  const handleAuthStateChange = (firebaseUser: FirebaseUser | null) => {
    setUser(firebaseUser)
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading authentication...</p>
        </div>
      </div>
    )
  }

  if (user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
        <div className="max-w-2xl w-full space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome to RPM Platform</h1>
            <p className="text-lg text-gray-600">You are successfully authenticated!</p>
          </div>

          <div className="bg-white p-8 rounded-lg shadow-lg">
            <div className="flex items-center space-x-4 mb-6">
              {user.photoURL && (
                <img
                  src={user.photoURL}
                  alt="Profile"
                  className="w-16 h-16 rounded-full"
                />
              )}
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{user.displayName}</h2>
                <p className="text-gray-600">{user.email}</p>
                {user.phoneNumber && (
                  <p className="text-gray-600">{user.phoneNumber}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-semibold text-green-800 mb-2">Authentication Status</h3>
                <div className="space-y-1">
                  <p className="text-sm text-green-700">✅ User ID: {user.uid}</p>
                  <p className="text-sm text-green-700">✅ Email Verified: {user.emailVerified ? 'Yes' : 'No'}</p>
                  <p className="text-sm text-green-700">✅ Session Active</p>
                </div>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-blue-800 mb-2">Account Details</h3>
                <div className="space-y-1">
                  <p className="text-sm text-blue-700">📧 Email: {user.email}</p>
                  <p className="text-sm text-blue-700">📱 Phone: {user.phoneNumber || 'Not set'}</p>
                  <p className="text-sm text-blue-700">👤 Name: {user.displayName || 'Not set'}</p>
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="font-semibold text-gray-900 mb-4">Available Actions</h3>
              <div className="grid grid-cols-2 gap-4">
                <button className="py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                  View Profile
                </button>
                <button className="py-2 px-4 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">
                  Dashboard
                </button>
                <button className="py-2 px-4 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors">
                  Settings
                </button>
                <button className="py-2 px-4 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors">
                  Help
                </button>
              </div>
            </div>
          </div>

          <div className="text-center">
            <button
              onClick={() => {
                setUser(null)
                setLoading(true)
              }}
              className="text-blue-600 hover:text-blue-800 underline"
            >
              Sign out and try different method
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">RPM Platform</h1>
          <p className="text-lg text-gray-600">Complete Firebase Authentication</p>
          <p className="text-sm text-gray-500 mt-2">
            Choose your preferred authentication method
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Authentication Error</h3>
                <div className="mt-2 text-sm text-red-700">{error}</div>
              </div>
            </div>
          </div>
        )}

        <CompleteFirebaseAuth
          onSuccess={handleAuthSuccess}
          onError={handleAuthError}
          onAuthStateChange={handleAuthStateChange}
        />

        <div className="text-center">
          <div className="border-t pt-6">
            <h3 className="text-sm font-medium text-gray-900 mb-4">Test Information</h3>
            <div className="text-xs text-gray-600 space-y-1">
              <p><strong>Google:</strong> Works with any Google account</p>
              <p><strong>Phone:</strong> Use test numbers +15555215554 (123456) or +15555215555 (654321)</p>
              <p><strong>Email:</strong> Creates mock user for testing</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
