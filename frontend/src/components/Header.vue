<script setup>
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { clearSession, currentUser, isAuthenticated } from '../composables/auth'

const router = useRouter()
const toast = useToast()


function logout() {
  clearSession()
  toast.success('Successfully logged out.')
  router.push('/login')
}
</script>

<template>
  <header>
    <nav>
      <div class="logo">
        Nom du site et logo
      </div>

      <div class="nav-links">
        <template v-if="isAuthenticated">
          <RouterLink to="/dashboard">Dashboard</RouterLink>
          <RouterLink to="/quiz/setup">Play</RouterLink>
          <RouterLink to="/explore">Countries</RouterLink>
          <RouterLink to="/settings">Settings</RouterLink>
        </template>
      </div>

      <div class="user">
        <template v-if="isAuthenticated">
          <div class="user-card">
            <div class="user-initial">
              {{ currentUser.display_name.charAt(0).toUpperCase() }}
            </div>
          </div>
          <div class="user-info">
            <span v-if="currentUser">
              {{ currentUser.display_name || currentUser.username }}
            </span>
          </div>
          <button type="button" @click="logout">Logout</button>
        </template>
        <template v-else>
          <RouterLink to="/login">Log in</RouterLink>
          <RouterLink to="/register">Register</RouterLink>
        </template>
      </div>
    </nav>
  </header>
</template>

<style scoped>
header {
  padding : 12px 24px;
  background-color: #fcfbf9;
}

nav{
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
}

.nav links {
  display: flex;
  gap: 16px;
}

.nav-links a {
  text-decoration: none;
  color: #555;
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 500;
  transition: background-color 0.2s, color 0.2s;
}

.nav-links a.router-link-active {
  background-color: #ede9fe;
  color: #6d28d9;
}

.user {
  display: flex;
  align-items: center;
  gap: 12px;
}

.profile-card {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 12px; /* Coins arrondis (ou 50% pour un cercle parfait) */
  background-color: #d9f99d; /* Vert lime comme le modèle */
  color: #1a2e05;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.profile-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 600;
  font-size: 0.9rem;
}

.user-role {
  font-size: 0.75rem;
  color: #777;
}
</style>