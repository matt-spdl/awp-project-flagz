<script setup>
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { clearSession } from './composables/auth'
import Header from './components/Header.vue'

const router = useRouter()
const route = useRoute()
const toast = useToast()

function logout() {
  clearSession()
  toast.success('Successfully logged out.')
  router.push('/login')
}
</script>

<template>
  <Header v-if="route.name !== 'login' && route.name !== 'register'" />
  <main>
    <RouterView />
  </main>
</template>
