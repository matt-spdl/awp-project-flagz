<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { clearSession } from './composables/auth'
import Header from './components/Header.vue'
import AppFooter from './components/AppFooter.vue'

const router = useRouter()
const route = useRoute()
const toast = useToast()

// The login and register pages have their own full screen layout: no header, no footer
const isAuthPage = computed(() => route.name === 'login' || route.name === 'register')

function logout() {
  clearSession()
  toast.success('Successfully logged out.')
  router.push('/login')
}
</script>

<template>
  <div class="app-layout">
    <Header v-if="!isAuthPage" />
    <main>
      <RouterView />
    </main>
    <AppFooter v-if="!isAuthPage" />
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

main {
  flex: 1;
  margin-bottom: 32px;
}
</style>
