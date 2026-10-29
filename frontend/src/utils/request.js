const API_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api').replace(/\/$/, '')

async function request(path, options = {}) {
  const token = localStorage.getItem('awp_auth_token')
  const headers = { ...options.headers }

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const fetchOptions = {
    ...options,
    headers,
  }

  if (options.body !== undefined) {
    fetchOptions.body = JSON.stringify(options.body)
  }

  let response
  try {
    response = await fetch(`${API_URL}${path}`, fetchOptions)
  } catch {
    const error = new Error('The server is unavailable. Please try again later.')
    error.code = 'NETWORK_ERROR'
    error.details = []
    throw error
  }

  const result = await response.json().catch(() => null)

  if (!response.ok || result?.success === false) {
    const apiError = result?.error || {}
    const error = new Error(apiError.message || 'An unexpected error occurred.')
    error.code = apiError.code || 'API_ERROR'
    error.details = apiError.details || []
    throw error
  }

  return result?.data
}

export { request }
