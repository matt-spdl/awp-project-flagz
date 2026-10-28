import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { authService } from '../services/authService'
import { authStorage } from '../services/authStorage'

const currentUser = ref(authStorage.getUser())
const isLoading = ref(false)

export function useAuth() {
  const router = useRouter()

  async function login(credentials) {
    isLoading.value = true
    try {
      const session = await authService.login(credentials)
      authStorage.setSession(session)
      currentUser.value = authStorage.getUser()
      return session
    } finally {
      isLoading.value = false
    }
  }

  async function register(credentials) {
    isLoading.value = true
    try {
      const session = await authService.register(credentials)
      authStorage.setSession(session)
      currentUser.value = authStorage.getUser()
      return session
    } finally {
      isLoading.value = false
    }
  }

  function logout() {
    authStorage.clear()
    currentUser.value = null
    router.push('/login')
  }

  return { currentUser, isAuthenticated: computed(() => Boolean(currentUser.value)), isLoading, login, register, logout }
}
