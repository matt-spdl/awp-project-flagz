<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { clearSession, currentUser, isAuthenticated } from '../composables/auth'

const router = useRouter()
const toast = useToast()

const isDropdownOpen = ref(false)
const isMobileDropdownOpen = ref(false)
const isMobileMenuOpen = ref(false)

function toggleDropdown() {
  isDropdownOpen.value = !isDropdownOpen.value
}

function toggleMobileDropdown() {
  isMobileDropdownOpen.value = !isMobileDropdownOpen.value
}

function toggleMobileMenu() {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

function logout() {
  isDropdownOpen.value = false
  isMobileDropdownOpen.value = false
  isMobileMenuOpen.value = false
  clearSession()
  toast.success('Successfully logged out.')
  router.push('/login')
}

</script>

<template>
  <header>
    <nav class="navbar-custom">
      <div class="logo">
        Nom du site et logo
      </div>

      <div class="nav-links desktop-only">
        <template v-if="isAuthenticated">
          <RouterLink to="/dashboard">Dashboard</RouterLink>
          <RouterLink to="/quiz/setup">Play</RouterLink>
          <RouterLink to="/explore">Countries</RouterLink>
        </template>
      </div>

      <div class="user desktop-only">
        <template v-if="isAuthenticated">
          <div class="user-menu-container">
            <div class="user-trigger" @click="toggleDropdown">
              <div class="user-card">
                <div class="user-initial avatar">
                  {{ currentUser?.display_name?.charAt(0).toUpperCase() || '' }}
                </div>
              </div>
              <div class="user-info">
                <span v-if="currentUser">
                  {{ currentUser?.display_name || currentUser?.username }}
                </span>
              </div>
            </div>

            <div v-if="isDropdownOpen" class="dropdown-menu-custom">
              <RouterLink to="/settings" class="dropdown-item" @click="isDropdownOpen = false">Settings</RouterLink>
              <button type="button" class="dropdown-item logout-btn" @click="logout">Logout</button>
            </div>
          </div>
        </template>
        <template v-else>
          <RouterLink to="/login">Log in</RouterLink>
          <RouterLink to="/register">Register</RouterLink>
        </template>
      </div>

      
      <button class="mobile-toggler mobile-only" @click="toggleMobileMenu" aria-label="Toggle navigation">
        <span class="hamburger-icon">☰</span>
      </button>

      
      <div class="mobile-menu mobile-only" v-if="isMobileMenuOpen">
        <div class="nav-links">
          <template v-if="isAuthenticated">
            <RouterLink to="/dashboard" @click="isMobileMenuOpen = false">Dashboard</RouterLink>
            <RouterLink to="/quiz/setup" @click="isMobileMenuOpen = false">Play</RouterLink>
            <RouterLink to="/explore" @click="isMobileMenuOpen = false">Countries</RouterLink>
          </template>
        </div>

        <div class="user">
          <template v-if="isAuthenticated">
            <div class="user-menu-container">
              <div class="user-trigger" @click="toggleMobileDropdown">
                <div class="user-card">
                  <div class="user-initial avatar">
                    {{ currentUser?.display_name?.charAt(0).toUpperCase() || '' }}
                  </div>
                </div>
                <div class="user-info">
                  <span v-if="currentUser">
                    {{ currentUser?.display_name || currentUser?.username }}
                  </span>
                </div>
              </div>

              <div v-if="isMobileDropdownOpen" class="dropdown-menu-custom">
                <RouterLink to="/settings" class="dropdown-item" @click="isMobileDropdownOpen = false; isMobileMenuOpen = false">Settings</RouterLink>
                <button type="button" class="dropdown-item logout-btn" @click="logout">Logout</button>
              </div>
            </div>
          </template>
          <template v-else>
            <RouterLink to="/login" @click="isMobileMenuOpen = false">Log in</RouterLink>
            <RouterLink to="/register" @click="isMobileMenuOpen = false">Register</RouterLink>
          </template>
        </div>
      </div>
    </nav>
  </header>
</template>

<style scoped>
header {
  padding: 12px 24px;
  background-color: #fcfbf9;
  position: relative;
}

.navbar-custom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
}

.logo {
  font-weight: bold;
  font-size: 1.1rem;
}

.mobile-only {
  display: none;
}

.desktop-only {
  display: flex;
  align-items: center;
}

.nav-links {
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

.user-menu-container {
  position: relative;
}

.user-trigger {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.user-trigger:hover {
  background-color: #f3f0ea;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background-color: #d9f99d;
  color: #1a2e05;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.user-info {
  display: flex;
  flex-direction: column;
}

.dropdown-menu-custom {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  background-color: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  padding: 6px;
  display: flex;
  flex-direction: column;
  min-width: 160px;
  z-index: 100;
}

.dropdown-menu-custom .dropdown-item {
  text-decoration: none;
  color: #374151;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  text-align: left;
  background: none;
  border: none;
  width: 100%;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
  display: block;
}

.dropdown-menu-custom .dropdown-item:hover {
  background-color: #f3f4f6;
  color: #111827;
}

.dropdown-menu-custom .logout-btn {
  color: #dc2626;
}

.dropdown-menu-custom .logout-btn:hover {
  background-color: #fee2e2;
  color: #b91c1c;
}

@media (max-width: 991px) {
  .desktop-only {
    display: none;
  }

  .mobile-only {
    display: block;
  }

  .mobile-toggler {
    background: none;
    border: none;
    font-size: 1.5rem;
    cursor: pointer;
    color: #333;
  }

  .mobile-menu {
    position: absolute;
    top: 100%;
    left: 0;
    width: 100%;
    background-color: #fcfbf9;
    display: flex;
    flex-direction: column;
    padding: 20px;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    gap: 20px;
    box-sizing: border-box;
    z-index: 99;
  }

  .mobile-menu .nav-links {
    flex-direction: column;
    width: 100%;
  }

  .mobile-menu .user {
    width: 100%;
    justify-content: flex-start;
  }

  .mobile-menu .user-menu-container {
    width: 100%;
  }

  .mobile-menu .dropdown-menu-custom {
    position: static;
    width: 100%;
    box-shadow: none;
    border: none;
    background-color: #f3f0ea;
    margin-top: 8px;
  }
}
</style>