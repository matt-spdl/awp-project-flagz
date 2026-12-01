<script setup>
import logo from '../assets/images/flagz_logo.svg'
</script>

<template>
  <footer class="app-footer">
    <div class="container">
      <nav class="footer-links">
        <RouterLink to="/dashboard">Dashboard</RouterLink>
        <RouterLink to="/quiz/setup">Play</RouterLink>
        <RouterLink to="/explore">Countries</RouterLink>
        <RouterLink to="/settings">Settings</RouterLink>
      </nav>

      <img :src="logo" alt="Flagz" class="footer-logo" />

      <div class="footer-bottom">
        <span>Made by Louis, Thomas and Mattéo</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  padding-top: 32px;
  background-color: var(--color-surface);
}

.app-footer .container {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.footer-links a {
  font-weight: 700;
  color: var(--color-ink);
  text-decoration: none;
}

.footer-links a:hover {
  color: var(--primary-fg);
}

.footer-logo {
  opacity: 0.5;
  display: block;
  width: 100%;
  height: auto;
}

.footer-bottom {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 24px;
  font-size: var(--font-size-h6);
  color: var(--color-muted);
}
</style>
