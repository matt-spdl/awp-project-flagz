<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FormError from '../../components/FormError.vue'
import { useAuth } from '../../composables/useAuth'

const router = useRouter()
const route = useRoute()
const { login, isLoading } = useAuth()
const form = reactive({ username: '', password: '' })
const errorMessage = ref('')
const errorDetails = ref([])

async function submit() {
  errorMessage.value = ''
  errorDetails.value = []
  try {
    await login(form)
    await router.push(typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard')
  } catch (error) {
    errorMessage.value = error.message
    errorDetails.value = error.details || []
  }
}
</script>

<template>
  <section>
    <h1>Log in</h1>
    <FormError :message="errorMessage" :details="errorDetails" />
    <form @submit.prevent="submit">
      <div>
        <label for="login-username">Username</label>
        <input id="login-username" v-model.trim="form.username" name="username" autocomplete="username" required />
      </div>
      <div>
        <label for="login-password">Password</label>
        <input id="login-password" v-model="form.password" type="password" name="password" autocomplete="current-password" required />
      </div>
      <button type="submit" :disabled="isLoading">{{ isLoading ? 'Logging in...' : 'Log in' }}</button>
    </form>
    <p>Don't have an account? <RouterLink to="/register">Register</RouterLink></p>
  </section>
</template>
