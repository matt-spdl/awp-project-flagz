import { computed, ref } from 'vue'

const TOKEN_KEY = 'awp_auth_token'
const USER_KEY = 'awp_auth_user'

function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY))
  } catch {
    return null
  }
}

const currentUser = ref(getUser())
const isAuthenticated = computed(() => Boolean(currentUser.value))

function setSession({ token, ...user }) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  currentUser.value = user
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  currentUser.value = null
}

export {
  currentUser,
  isAuthenticated,
  getUser,
  setSession,
  clearSession,
}
