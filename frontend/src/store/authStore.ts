import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, UserRole } from '@/types'
import { authService } from '@/lib/auth'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'

export const DEMO_USERS: Record<string, { password: string; user: User }> = {
  'doctor@medipulse.dev': {
    password: 'demo1234',
    user: {
      id: 'demo-doctor-1',
      user_id: 'demo-doctor-1',
      email: 'doctor@medipulse.dev',
      full_name: 'Dr. Aisha Mehta',
      display_name: 'Dr. Aisha Mehta',
      role: 'doctor',
      created_at: new Date().toISOString(),
    },
  },
  'nurse@medipulse.dev': {
    password: 'demo1234',
    user: {
      id: 'demo-nurse-1',
      user_id: 'demo-nurse-1',
      email: 'nurse@medipulse.dev',
      full_name: 'Nurse Rahul Verma',
      display_name: 'Nurse Rahul Verma',
      role: 'nurse',
      created_at: new Date().toISOString(),
    },
  },
  'patient@medipulse.dev': {
    password: 'demo1234',
    user: {
      id: 'p1',
      user_id: 'p1',
      email: 'patient@medipulse.dev',
      full_name: 'Raj Patel',
      display_name: 'Raj Patel',
      role: 'patient',
      created_at: new Date().toISOString(),
    },
  },
  'admin@medipulse.dev': {
    password: 'demo1234',
    user: {
      id: 'demo-admin-1',
      user_id: 'demo-admin-1',
      email: 'admin@medipulse.dev',
      full_name: 'Admin User',
      display_name: 'Admin User',
      role: 'admin',
      created_at: new Date().toISOString(),
    },
  },
}


function profileFromSupabaseUser(user: NonNullable<Awaited<ReturnType<typeof supabase.auth.getUser>>['data']['user']>): User {
  return {
    id: user.id,
    user_id: user.id,
    email: user.email ?? '',
    full_name: user.user_metadata?.full_name ?? user.email ?? '',
    display_name: user.user_metadata?.full_name ?? user.email ?? '',
    role: (user.user_metadata?.role as UserRole) ?? 'doctor',
    created_at: user.created_at,
  }
}

function clearAuthStorage() {
  const storages = [window.localStorage, window.sessionStorage]

  for (const storage of storages) {
    if (!storage) continue

    const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index)).filter(
      (key): key is string => Boolean(key)
    )

    for (const key of keys) {
      if (key === 'rpm-auth-v2' || key === 'supabase-auth-storage' || key.includes('supabase') || key.includes('sb:')) {
        storage.removeItem(key)
      }
    }
  }
}

interface AuthState {
  user: User | null
  session: unknown | null
  isLoading: boolean
  isAuthenticated: boolean
  loginError: string | null
  setUser: (user: User | null) => void
  signIn: (email: string, password: string) => Promise<{ error?: string }>
  signInWithGoogle: () => Promise<{ error?: string }>
  signInWithPhone: (phone: string) => Promise<{ error?: string; verificationId?: string }>
  verifyPhoneOTP: (phone: string, token: string) => Promise<{ error?: string }>
  signUp: (email: string, password: string, fullName: string) => Promise<{ error?: string }>
  signOut: () => Promise<void>
  initialize: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      session: null,
      isLoading: true,
      isAuthenticated: false,
      loginError: null,

      setUser: (user) => set({ user, isAuthenticated: !!user }),

      signIn: async (email, password) => {
        set({ isLoading: true, loginError: null })

        // Always try demo mode first
        const demo = DEMO_USERS[email.toLowerCase().trim()]
        if (demo && demo.password === password) {
          await new Promise(r => setTimeout(r, 500)) // realistic delay
          set({ user: demo.user, isAuthenticated: true, isLoading: false })
          return {}
        }

        if (isSupabaseConfigured()) {
          const result = await authService.signInWithEmail(email, password)
          if (!result.success) {
            set({ isLoading: false, loginError: result.error })
            return { error: result.error }
          }

          if (result.user) {
            set({ user: profileFromSupabaseUser(result.user), isAuthenticated: true, isLoading: false })
          } else {
            set({ isLoading: false })
          }
          return {}
        }

        // Wrong demo credentials
        const msg = 'Invalid email or password. Use demo credentials shown below.'
        set({ isLoading: false, loginError: msg })
        return { error: msg }
      },

      signInWithGoogle: async () => {
        set({ isLoading: true, loginError: null })

        if (!isSupabaseConfigured()) {
          const msg = 'Google Sign-In requires Supabase configuration'
          set({ isLoading: false, loginError: msg })
          return { error: msg }
        }

        const result = await authService.signInWithGoogle()
        if (!result.success) {
          set({ isLoading: false, loginError: result.error })
          return { error: result.error }
        }

        set({ isLoading: false })
        return {}
      },

      signInWithPhone: async (phone: string) => {
        set({ isLoading: true, loginError: null })

        if (!isSupabaseConfigured()) {
          const msg = 'Phone Sign-In requires Supabase configuration'
          set({ isLoading: false, loginError: msg })
          return { error: msg }
        }

        const result = await authService.signInWithPhone(phone)
        if (!result.success) {
          set({ isLoading: false, loginError: result.error })
          return { error: result.error }
        }

        set({ isLoading: false })
        return { verificationId: result.verificationId }
      },

      verifyPhoneOTP: async (phone: string, token: string) => {
        set({ isLoading: true, loginError: null })

        if (!isSupabaseConfigured()) {
          const msg = 'Phone verification requires Supabase configuration'
          set({ isLoading: false, loginError: msg })
          return { error: msg }
        }

        const result = await authService.verifyPhoneOTP(phone, token)
        if (!result.success) {
          set({ isLoading: false, loginError: result.error })
          return { error: result.error }
        }

        if (result.user) {
          const profile = profileFromSupabaseUser(result.user)
          set({ user: { ...profile, email: profile.email || phone }, isAuthenticated: true, isLoading: false })
        } else {
          set({ isLoading: false })
        }
        return {}
      },

      signUp: async (email: string, password: string, fullName: string) => {
        set({ isLoading: true, loginError: null })

        if (!isSupabaseConfigured()) {
          const msg = 'Sign up requires Supabase configuration'
          set({ isLoading: false, loginError: msg })
          return { error: msg }
        }

        const result = await authService.signUpWithEmail(email, password, fullName)
        if (!result.success) {
          set({ isLoading: false, loginError: result.error })
          return { error: result.error }
        }

        set({ isLoading: false })
        return {}
      },

      signOut: async () => {
        set({ isLoading: true, loginError: null })

        try {
          if (isSupabaseConfigured()) {
            await authService.signOut()
          }
        } catch (error) {
          console.warn('Supabase sign-out warning:', error)
        }

        clearAuthStorage()

        set({ user: null, session: null, isAuthenticated: false, isLoading: false })
      },


      initialize: async () => {
        set({ isLoading: true })
        if (isSupabaseConfigured()) {
          try {
            const { data: { session } } = await supabase.auth.getSession()
            if (session) {
              set({ session, user: profileFromSupabaseUser(session.user), isAuthenticated: true })
            }
          } catch (_) {
            // Keep demo mode resilient if Supabase is unavailable during local development.
          }
        }
        set({ isLoading: false })
      },
    }),
    {
      name: 'rpm-auth-v2',
      partialize: (s) => ({ user: s.user, isAuthenticated: s.isAuthenticated }),
    }
  )
)

// Ensure a single centralized Supabase auth listener updates the store for sign-in/sign-out, OAuth redirects, and token refresh events.
supabase.auth.onAuthStateChange((event, session) => {
  const setState = useAuthStore.setState

  if (event === 'SIGNED_IN' && session?.user) {
    setState({
      user: profileFromSupabaseUser(session.user),
      isAuthenticated: true,
      isLoading: false,
      loginError: null,
    })
  } else if (event === 'SIGNED_OUT') {
    setState({ user: null, isAuthenticated: false, isLoading: false, loginError: null })
  } else if (event === 'TOKEN_REFRESHED' && session?.user) {
    setState({ user: profileFromSupabaseUser(session.user), isAuthenticated: true })
  }
})

