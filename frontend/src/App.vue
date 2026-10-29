<script setup>
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { clearSession, currentUser, isAuthenticated } from './composables/auth'
import Header from './components/Header.vue'

const router = useRouter()
const toast = useToast()

function logout() {
  clearSession()
  toast.success('Successfully logged out.')
  router.push('/login')
}
</script>

<template>
  <Header />
  <main>
    <RouterView />
  </main>
</template>
