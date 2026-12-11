const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '' : 'https://nutrividaback.onrender.com')
).replace(/\/$/, '')

export function apiUrl(path) {
  return `${API_BASE_URL}${path}`
}

export function apiFetch(path, options = {}) {
  const token = localStorage.getItem('nutrivida_token')
  const headers = new Headers(options.headers || {})
  if (token) headers.set('Authorization', `Bearer ${token}`)

  return fetch(apiUrl(path), {
    ...options,
    headers,
    credentials: 'include',
  })
}
