const API_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api').replace(/\/$/, '')

async function request(path, options = {}) {
  const { body, headers = {}, ...fetchOptions } = options
  const token = localStorage.getItem('awp_auth_token')

  let response

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...fetchOptions,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    })
  } catch {
    const error = new Error('The server is unavailable. Please try again later.')
    error.details = []
    throw error
  }

  const result = await response.json().catch(() => null)

  if (!response.ok || result?.success === false) {
    const error = new Error(result?.error?.message || 'An unexpected error occurred.')
    error.details = result?.error?.details || []
    throw error
  }

  return result?.data
}

export { request }
