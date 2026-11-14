<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import FormError from '../../components/FormError.vue'
import { useToast } from 'vue-toastification'
import { setSession } from '../../composables/auth'
import { request } from '../../utils/request.js'

const router = useRouter()
const toast = useToast()
const isLoading = ref(false)
const form = reactive({ username: '', display_name: '', password: '', confirmPassword: '' })
const errorMessage = ref('')
const errorDetails = ref([])

async function submit() {
  errorMessage.value = ''
  errorDetails.value = []
  isLoading.value = true

  try {
    const session = await request('/auth/register', {
      method: 'POST',
      body: form,
    })

    setSession(session.data)
    toast.success('Account created. Welcome!')

    await router.push('/dashboard')
  } catch (error) {
    errorMessage.value = error.message
    errorDetails.value = error.details || []
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <section>
    <h1>Register</h1>
    <FormError :message="errorMessage" :details="errorDetails" />
    <form @submit.prevent="submit">
      <div>
        <label for="register-username">Username</label>
        <input
          id="register-username"
          v-model.trim="form.username"
          name="username"
          autocomplete="username"
          minlength="3"
          maxlength="50"
          required
        />
      </div>
      <div>
        <label for="register-display-name">Display name</label>
        <input
          id="register-display-name"
          v-model.trim="form.display_name"
          name="display_name"
          autocomplete="name"
          minlength="3"
          maxlength="100"
          required
        />
      </div>
      <div>
        <label for="register-password">Password</label>
        <input
          id="register-password"
          v-model="form.password"
          type="password"
          name="password"
          autocomplete="new-password"
          required
        />
      </div>
      <div>
        <label for="register-confirm-password">Confirm password</label>
        <input
          id="register-confirm-password"
          v-model="form.confirmPassword"
          type="password"
          name="confirmPassword"
          autocomplete="new-password"
          required
        />
      </div>
      <button type="submit" :disabled="isLoading">
        {{ isLoading ? 'Creating account...' : 'Create account' }}
      </button>
    </form>
    <p>Already have an account? <RouterLink to="/login">Log in</RouterLink></p>
  </section>
</template>
