import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState
} from 'react'
import type { AuthResponse, AuthTokens, User } from '../types/api'
import { AUTH_STORAGE_KEY } from '../lib/api'

interface AuthState {
  user: User | null
  tokens: AuthTokens | null
}

interface AuthContextValue extends AuthState {
  isBootstrapping: boolean
  login: (payload: AuthResponse) => void
  logout: () => void
  updateUser: (user: User) => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const getInitialAuthState = (): AuthState => {
  if (typeof window === 'undefined') return { user: null, tokens: null }
  const cached = localStorage.getItem(AUTH_STORAGE_KEY)
  if (cached) {
    try {
      const parsed = JSON.parse(cached)
      return {
        user: parsed.user ?? null,
        tokens: parsed.tokens ?? null
      }
    } catch {
      localStorage.removeItem(AUTH_STORAGE_KEY)
    }
  }
  return { user: null, tokens: null }
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useState<AuthState>(() => getInitialAuthState())
  const isBootstrapping = false

  const persist = useCallback((payload: Partial<AuthState>) => {
    setState((prev) => {
      const next = { ...prev, ...payload }
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          AUTH_STORAGE_KEY,
          JSON.stringify({ user: next.user, tokens: next.tokens })
        )
      }
      return next
    })
  }, [])

  const login = useCallback(
    (payload: AuthResponse) => {
      persist({
        user: payload.user,
        tokens: {
          access_token: payload.access_token,
          refresh_token: payload.refresh_token
        }
      })
    },
    [persist]
  )

  const logout = useCallback(() => {
    setState({ user: null, tokens: null })
    if (typeof window !== 'undefined') {
      localStorage.removeItem(AUTH_STORAGE_KEY)
    }
  }, [])

  const updateUser = useCallback(
    (user: User) => {
      persist({ user })
    },
    [persist]
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      isBootstrapping,
      login,
      logout,
      updateUser
    }),
    [state, isBootstrapping, login, logout, updateUser]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuthContext = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider')
  return ctx
}

