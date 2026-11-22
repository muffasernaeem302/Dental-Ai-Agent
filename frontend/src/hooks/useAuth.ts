import { useState, useEffect, useCallback } from 'react'
import { apiClient, type User } from '@/services'

interface UseAuthReturn {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  isError: boolean
  error: string | null
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  updateProfile: (user: User) => void
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(() => apiClient.getUser())
  const [isLoading, setIsLoading] = useState(true)
  const [isError, setIsError] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Check for existing session on mount
  useEffect(() => {
    const checkAuth = async () => {
      const savedUser = apiClient.getUser()
      if (savedUser) {
        setUser(savedUser)
      }

      if (!apiClient.isAuthenticated()) {
        setIsLoading(false)
        return
      }

      try {
        const response = await apiClient.getCurrentUser()
        if (response.success && response.data) {
          setUser(response.data)
        } else {
          // If token expired or invalid, clear it
          apiClient.logout()
          setUser(null)
        }
      } catch {
        // Network error - if we have savedUser, keep it for smooth offline/dev experience
        if (!savedUser) {
          apiClient.logout()
          setUser(null)
        }
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true)
    setError(null)
    setIsError(false)

    try {
      const response = await apiClient.login(email, password)
      if (response.success && response.data) {
        setUser(response.data.user)
        return { success: true }
      }

      // Offline / Demo Fallback if server is not reachable
      const isDemoCreds =
        (email === 'patient@demo.com' && password === 'demo123') ||
        (email === 'dentist@demo.com' && password === 'demo123')

      if (isDemoCreds && response.error?.includes('Unable to connect')) {
        const isDentist = email.includes('dentist')
        const mockUser: User = {
          id: isDentist ? 'd1' : 'p1',
          full_name: isDentist ? 'Dr. Sarah Chen' : 'Sarah Johnson',
          email,
          phone: isDentist ? '+1 (555) 987-6543' : '+1 (555) 123-4567',
          role: isDentist ? 'dentist' : 'patient',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
        apiClient.saveUser(mockUser)
        setUser(mockUser)
        return { success: true }
      }

      setError(response.error || 'Login failed')
      setIsError(true)
      return { success: false, error: response.error }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Login failed'
      setError(errorMsg)
      setIsError(true)
      return { success: false, error: errorMsg }
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    apiClient.logout()
    setUser(null)
    setError(null)
    setIsError(false)
    window.location.href = '/login'
  }, [])

  const updateProfile = useCallback((updatedUser: User) => {
    apiClient.saveUser(updatedUser)
    setUser(updatedUser)
  }, [])

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    isError,
    error,
    login,
    logout,
    updateProfile,
  }
}

// Helper function for role-based redirect after login
export function getRoleBasedRedirect(role: string): string {
  switch (role) {
    case 'patient':
      return '/patient'
    case 'dentist':
      return '/dentist'
    case 'receptionist':
      return '/receptionist'
    case 'admin':
      return '/admin'
    default:
      return '/'
  }
}

// Role check helpers
export function canAccessDentistDashboard(role: string): boolean {
  return ['dentist', 'admin'].includes(role)
}

export function canAccessAdminPanel(role: string): boolean {
  return role === 'admin'
}

export function canManagePatients(role: string): boolean {
  return ['admin', 'receptionist', 'dentist'].includes(role)
}
