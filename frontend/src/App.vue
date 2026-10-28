<script setup>
import { useAuth } from './composables/useAuth'

const { currentUser, isAuthenticated, logout } = useAuth()
</script>

<template>
  <header>
    <nav>
      <ul>
        <li><RouterLink to="/">AWP Assessment Platform</RouterLink></li>
        <template v-if="isAuthenticated">
          <li><RouterLink to="/dashboard">Dashboard</RouterLink></li>
          <li><RouterLink to="/quiz/setup">Quiz</RouterLink></li>
          <li><RouterLink to="/explore">Explore</RouterLink></li>
          <li>
            <span v-if="currentUser"
              >Signed in as {{ currentUser.display_name || currentUser.username }}</span
            >
          </li>
          <li><button type="button" @click="logout">Log out</button></li>
        </template>
        <template v-else>
          <li><RouterLink to="/login">Log in</RouterLink></li>
          <li><RouterLink to="/register">Register</RouterLink></li>
        </template>
      </ul>
    </nav>
  </header>

  <main>
    <RouterView />
  </main>
</template>
