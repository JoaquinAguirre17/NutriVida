import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext.js'
import { apiFetch } from '../utils/api.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    let active = true

    async function restoreSession() {
      try {
        const response = await apiFetch('/api/auth/me')
        if (response.status !== 401) {
          const result = await response.json()
          if (response.status === 403) {
            if (active) setAuthError(result.message || 'Tu cuenta está pausada o vencida.')
            return
          }
          if (!response.ok) throw new Error(result.message || 'No se pudo validar la sesión.')
          if (active) setUser(result.user)
        } else if (active) {
          localStorage.removeItem('nutrivida_token')
        }
      } catch (error) {
        if (active) setAuthError(error.message || 'No se pudo conectar con el servidor.')
      } finally {
        if (active) setLoading(false)
      }
    }

    restoreSession()
    return () => { active = false }
  }, [])

  const authenticate = useCallback(async (endpoint, credentials) => {
    setAuthError('')
    const response = await apiFetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.message || 'No se pudo iniciar la sesión.')
    if (result.token) localStorage.setItem('nutrivida_token', result.token)
    setUser(result.user)
    return result.user
  }, [])

  const login = useCallback((credentials) => authenticate('/api/auth/login', credentials), [authenticate])
  const register = useCallback((details) => authenticate('/api/auth/register', details), [authenticate])

  const logout = useCallback(async () => {
    setAuthError('')
    const response = await apiFetch('/api/auth/logout', { method: 'POST' })
    const result = await response.json()
    if (!response.ok) throw new Error(result.message || 'No se pudo cerrar la sesión.')
    localStorage.removeItem('nutrivida_token')
    setUser(null)
  }, [])

  const updateProfile = useCallback(async (details) => {
    setAuthError('')
    const response = await apiFetch('/api/auth/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(details),
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.message || 'No se pudo actualizar el perfil.')
    setUser(result.user)
    return result.user
  }, [])

  const updatePassword = useCallback(async (details) => {
    const response = await apiFetch('/api/auth/password', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(details),
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.message || 'No se pudo actualizar la contraseña.')
    return result
  }, [])

  const value = useMemo(
    () => ({ user, loading, authError, login, register, logout, updateProfile, updatePassword }),
    [user, loading, authError, login, register, logout, updateProfile, updatePassword],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
