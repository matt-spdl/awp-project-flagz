<script setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuth } from '../../composables/useAuth'

const router = useRouter()
const { register, isLoading } = useAuth()
const toast = useToast()
const form = reactive({ username: '', display_name: '', password: '', confirmPassword: '' })

async function submit() {
  try {
    await register(form)
    toast.success('Account created. Welcome!')
    await router.push('/dashboard')
  } catch (error) {
    toast.error(error.message)
  }
}
</script>

<template>
  <section>
    <h1>Register</h1>
    <form @submit.prevent="submit">
      <div>
        <label for="register-username">Username</label>
        <input id="register-username" v-model.trim="form.username" name="username" autocomplete="username" minlength="3" maxlength="50" required />
      </div>
      <div>
        <label for="register-display-name">Display name</label>
        <input id="register-display-name" v-model.trim="form.display_name" name="display_name" autocomplete="name" minlength="3" maxlength="100" required />
      </div>
      <div>
        <label for="register-password">Password</label>
        <input id="register-password" v-model="form.password" type="password" name="password" autocomplete="new-password" required />
      </div>
      <div>
        <label for="register-confirm-password">Confirm password</label>
        <input id="register-confirm-password" v-model="form.confirmPassword" type="password" name="confirmPassword" autocomplete="new-password" required />
      </div>
      <button type="submit" :disabled="isLoading">{{ isLoading ? 'Creating account...' : 'Create account' }}</button>
    </form>
    <p>Already have an account? <RouterLink to="/login">Log in</RouterLink></p>
  </section>
</template>
