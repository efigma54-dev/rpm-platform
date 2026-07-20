import React, { useState } from 'react'
import { RecaptchaVerifier, PhoneAuthProvider, signInWithPhoneNumber, getAuth } from 'firebase/auth'
import { firebaseService } from '@/lib/firebase'

interface PhoneLoginProps {
  onSuccess?: (user: any) => void
  onError?: (error: any) => void
  className?: string
}

const COUNTRIES = [
  { code: 'US', name: 'United States', dialCode: '+1', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', dialCode: '+44', flag: '🇬🇧' },
  { code: 'IN', name: 'India', dialCode: '+91', flag: '🇮🇳' },
  { code: 'CA', name: 'Canada', dialCode: '+1', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', dialCode: '+61', flag: '🇦🇺' },
  { code: 'DE', name: 'Germany', dialCode: '+49', flag: '🇩🇪' },
  { code: 'FR', name: 'France', dialCode: '+33', flag: '🇫🇷' },
  { code: 'JP', name: 'Japan', dialCode: '+81', flag: '🇯🇵' },
  { code: 'CN', name: 'China', dialCode: '+86', flag: '🇨🇳' },
  { code: 'BR', name: 'Brazil', dialCode: '+55', flag: '🇧🇷' },
  { code: 'MX', name: 'Mexico', dialCode: '+52', flag: '🇲🇽' },
  { code: 'ES', name: 'Spain', dialCode: '+34', flag: '🇪🇸' },
  { code: 'IT', name: 'Italy', dialCode: '+39', flag: '🇮🇹' },
  { code: 'RU', name: 'Russia', dialCode: '+7', flag: '🇷🇺' },
  { code: 'KR', name: 'South Korea', dialCode: '+82', flag: '🇰🇷' },
  { code: 'ZA', name: 'South Africa', dialCode: '+27', flag: '🇿🇦' },
  { code: 'AE', name: 'UAE', dialCode: '+971', flag: '🇦🇪' },
  { code: 'SG', name: 'Singapore', dialCode: '+65', flag: '🇸🇬' },
  { code: 'HK', name: 'Hong Kong', dialCode: '+852', flag: '🇭🇰' },
  { code: 'NL', name: 'Netherlands', dialCode: '+31', flag: '🇳🇱' }
]

export default function PhoneLogin({ onSuccess, onError, className = '' }: PhoneLoginProps) {
  const [phoneNumber, setPhoneNumber] = useState('')
  const [verificationCode, setVerificationCode] = useState('')
  const [verificationId, setVerificationId] = useState('')
  const [showCodeInput, setShowCodeInput] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]) // Default to US
  const [showCountryDropdown, setShowCountryDropdown] = useState(false)

  const getFullPhoneNumber = () => {
    const cleanNumber = phoneNumber.replace(/\D/g, '')
    return `${selectedCountry.dialCode}${cleanNumber}`
  }

  const validatePhoneNumber = () => {
    const cleanNumber = phoneNumber.replace(/\D/g, '')
    const minLength = selectedCountry.code === 'US' || selectedCountry.code === 'CA' ? 10 : 7
    return cleanNumber.length >= minLength
  }

  const handleSendCode = async () => {
    if (!phoneNumber) {
      onError?.({ message: 'Please enter a phone number' })
      return
    }

    if (!validatePhoneNumber()) {
      onError?.({ message: `Please enter a valid ${selectedCountry.name} phone number` })
      return
    }

    setIsLoading(true)
    try {
      const fullPhoneNumber = getFullPhoneNumber()
      const result = await firebaseService.signInWithPhone(fullPhoneNumber, 'recaptcha-container')

      if (result.verificationId) {
        setVerificationId(result.verificationId)
        setShowCodeInput(true)
      } else {
        onError?.(result.error)
      }
    } catch (error) {
      onError?.(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerifyCode = async () => {
    if (!verificationCode) {
      onError?.({ message: 'Please enter verification code' })
      return
    }

    setIsLoading(true)
    try {
      const result = await firebaseService.verifyPhoneCode(verificationId, verificationCode)

      if (result.user) {
        // Send token to backend for verification
        const response = await fetch('/api/firebase/auth/verify-token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            id_token: result.user.accessToken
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

  const resetForm = () => {
    setPhoneNumber('')
    setVerificationCode('')
    setVerificationId('')
    setShowCodeInput(false)
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <div id="recaptcha-container" className="hidden" />

      {!showCodeInput ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number
            </label>
            <div className="flex space-x-2">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                  className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  disabled={isLoading}
                >
                  <span>{selectedCountry.flag}</span>
                  <span className="text-sm font-medium">{selectedCountry.dialCode}</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {showCountryDropdown && (
                  <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-gray-300 rounded-md shadow-lg z-10 max-h-60 overflow-y-auto">
                    {COUNTRIES.map((country) => (
                      <button
                        key={country.code}
                        type="button"
                        onClick={() => {
                          setSelectedCountry(country)
                          setShowCountryDropdown(false)
                        }}
                        className="w-full flex items-center space-x-3 px-3 py-2 hover:bg-gray-100 text-left"
                      >
                        <span>{country.flag}</span>
                        <span className="text-sm font-medium">{country.dialCode}</span>
                        <span className="text-sm text-gray-600">{country.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder={selectedCountry.code === 'US' || selectedCountry.code === 'CA' ? '(555) 123-4567' : '12345678'}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isLoading}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Format: {selectedCountry.code === 'US' || selectedCountry.code === 'CA' ? '10 digits' : 'Local number format'}
            </p>
          </div>

          <button
            onClick={handleSendCode}
            disabled={isLoading || !phoneNumber}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Send Verification Code'
            )}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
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
          </div>

          <button
            onClick={handleVerifyCode}
            disabled={isLoading || !verificationCode}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Verify Code'
            )}
          </button>

          <button
            onClick={resetForm}
            disabled={isLoading}
            className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            Change Phone Number
          </button>
        </div>
      )}
    </div>
  )
}
