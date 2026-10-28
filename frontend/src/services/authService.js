import { request } from './apiClient'

export const authService = {
  login(credentials) {
    return request('/auth/login', { method: 'POST', body: credentials })
  },
  register(credentials) {
    return request('/auth/register', { method: 'POST', body: credentials })
  },
}
