<script setup>
import { onMounted, ref } from 'vue'

const apiStatus = ref('pending')

onMounted(async () => {
  try {
    const response = await fetch('/api/health')
    apiStatus.value = response.ok ? 'ok' : 'error'
  } catch {
    apiStatus.value = 'error'
  }
})
</script>

<template>
  <main>
    <h1>AWP Assessment Platform</h1>
    <p>Frontend Vite + Vue prêt.</p>
    <p>Statut API backend (URL relative /api/health): {{ apiStatus }}</p>
  </main>
</template>
