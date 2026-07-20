/**
 * Supabase Authentication Store
 * Handles authentication state with Supabase auth system
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase, getCurrentUser, signInWithEmail, signUpWithEmail, signOut } from '@/lib/supabase'
import type { User, UserRole } from '@/types'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null

  // Actions
  initialize: () => Promise<void>
  login: (email: string, password: string) => Promise<boolean>
  signup: (email: string, password: string, fullName: string, role: UserRole) => Promise<boolean>
  logout: () => Promise<void>
  clearError: () => void
}

export const useSupabaseAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      initialize: async () => {
        try {
          set({ isLoading: true, error: null })

          const { user } = await getCurrentUser()

          if (user) {
            const userData: User = {
              id: user.id,
              user_id: user.id,
              email: user.email || '',
              full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || '',
              display_name: user.user_metadata?.full_name || user.email?.split('@')[0] || '',
              role: user.user_metadata?.role || 'patient',
              avatar_url: user.user_metadata?.avatar_url || null,
              phone: user.phone || null,
              phone_number: user.phone || null,
              email_verified: user.email_confirmed_at ? true : false,
              created_at: user.created_at || new Date().toISOString(),
            }

            set({
              user: userData,
              isAuthenticated: true,
              isLoading: false
            })
          } else {
            set({
              user: null,
              isAuthenticated: false,
              isLoading: false
            })
          }
        } catch (error) {
          console.error('Auth initialization error:', error)
          set({
            error: 'Failed to initialize authentication',
            isLoading: false
          })
        }
      },

      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true, error: null })

          const { data, error } = await signInWithEmail(email, password)

          if (error) {
            set({
              error: error.message || 'Login failed',
              isLoading: false
            })
            return false
          }

          if (data.user) {
            const userData: User = {
              id: data.user.id,
              user_id: data.user.id,
              email: data.user.email || '',
              full_name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || '',
              display_name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || '',
              role: data.user.user_metadata?.role || 'patient',
              avatar_url: data.user.user_metadata?.avatar_url || null,
              phone: data.user.phone || null,
              phone_number: data.user.phone || null,
              email_verified: data.user.email_confirmed_at ? true : false,
              created_at: data.user.created_at || new Date().toISOString(),
            }

            set({
              user: userData,
              isAuthenticated: true,
              isLoading: false
            })
            return true
          }

          return false
        } catch (error) {
          console.error('Login error:', error)
          set({
            error: 'Login failed',
            isLoading: false
          })
          return false
        }
      },

      signup: async (email: string, password: string, fullName: string, role: UserRole) => {
        try {
          set({ isLoading: true, error: null })

          const { data, error } = await signUpWithEmail(email, password, {
            full_name: fullName,
            role: role
          })

          if (error) {
            set({
              error: error.message || 'Signup failed',
              isLoading: false
            })
            return false
          }

          if (data.user) {
            const userData: User = {
              id: data.user.id,
              user_id: data.user.id,
              email: data.user.email || '',
              full_name: fullName,
              display_name: fullName,
              role: role,
              avatar_url: data.user.user_metadata?.avatar_url || null,
              phone: data.user.phone || null,
              phone_number: data.user.phone || null,
              email_verified: data.user.email_confirmed_at ? true : false,
              created_at: data.user.created_at || new Date().toISOString(),
            }

            set({
              user: userData,
              isAuthenticated: true,
              isLoading: false
            })
            return true
          }

          return false
        } catch (error) {
          console.error('Signup error:', error)
          set({
            error: 'Signup failed',
            isLoading: false
          })
          return false
        }
      },

      logout: async () => {
        try {
          set({ isLoading: true })
          await signOut()

          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null
          })
        } catch (error) {
          console.error('Logout error:', error)
          set({
            error: 'Logout failed',
            isLoading: false
          })
        }
      },

      clearError: () => {
        set({ error: null })
      }
    }),
    {
      name: 'supabase-auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

// Set up auth state listener
supabase.auth.onAuthStateChange((event, session) => {
  const store = useSupabaseAuthStore.getState()

  if (event === 'SIGNED_IN' && session?.user) {
    const userData: User = {
      id: session.user.id,
      user_id: session.user.id,
      email: session.user.email || '',
      full_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || '',
      display_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || '',
      role: session.user.user_metadata?.role || 'patient',
      avatar_url: session.user.user_metadata?.avatar_url || null,
      phone: session.user.phone || null,
      phone_number: session.user.phone || null,
      email_verified: session.user.email_confirmed_at ? true : false,
      created_at: session.user.created_at || new Date().toISOString(),
    }

    useSupabaseAuthStore.setState({
      user: userData,
      isAuthenticated: true,
      isLoading: false,
      error: null
    })
  } else if (event === 'SIGNED_OUT') {
    useSupabaseAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null
    })
  }
})
