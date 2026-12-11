const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '' : 'https://nutrividaback.onrender.com')
).replace(/\/$/, '')

export function apiUrl(path) {
  return `${API_BASE_URL}${path}`
}

export function apiFetch(path, options = {}) {
  return fetch(apiUrl(path), {
    ...options,
    credentials: 'include',
  })
}
