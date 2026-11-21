<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import FormError from '../../components/FormError.vue'
import { useToast } from 'vue-toastification'
import { setSession } from '../../composables/auth'
import { request } from '../../utils/request.js'
import earthImage from '../../assets/earth.png'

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
  <div class="auth-page">
    <aside class="auth-brand-panel">
      <div class="brand-copy">
        <p class="brand-kicker">THE COUNTRY ATLAS</p>
        <h1>Atlas</h1>
        <p class="brand-tagline">Explore the world, one flag at a time.</p>
      </div>
      <img :src="earthImage" alt="Illustration de la planète Terre" class="earth-illustration" />
    </aside>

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
  </div>
</template>

<style scoped>
.auth-page {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  min-height: 100vh;
}

.auth-brand-panel {
  box-sizing: border-box;
  min-height: 100vh;
  padding: 48px clamp(28px, 6vw, 88px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  background: #e7deff;
}

.brand-copy {
  width: min(100%, 460px);
  text-align: center;
}

.brand-copy p {
  width: 100%;
}

.brand-kicker {
  margin: 0 0 8px;
  color: #6d28d9;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.12em;
}

.brand-copy h1 {
  margin: 0;
  color: #111827;
  font-size: clamp(3.5rem, 6vw, 5.5rem);
  font-weight: 900;
  letter-spacing: -0.07em;
  line-height: 0.95;
}

.brand-tagline {
  margin: 16px 0 0;
  color: #374151;
  font-size: 1.05rem;
}

.earth-illustration {
  display: block;
  width: min(100%, 350px);
  margin-top: 28px;
  overflow: visible;
  transform: translate(3.5%, 9%);
}

section {
  box-sizing: border-box;
  width: 100%;
  min-height: 100vh;
  padding: 40px clamp(24px, 7vw, 96px);
  display: flex;
  flex-direction: column;
  justify-content: center;
  color: #111827;
  background: #f7f7f5;
}

h1 {
  margin: 0 0 24px;
  font-size: 2rem;
  font-weight: 800;
  line-height: 1.2;
}

form {
  display: grid;
  gap: 16px;
  width: min(100%, 420px);
}

form > div {
  display: grid;
  gap: 8px;
}

label {
  font-size: 0.9rem;
  font-weight: 700;
}

input {
  box-sizing: border-box;
  width: 100%;
  padding: 12px 14px;
  color: #111827;
  background: #fff;
  border: 2px solid #111827;
  border-radius: 12px;
  font: inherit;
}

input:focus {
  outline: 3px solid #c4b5fd;
  outline-offset: 2px;
}

button[type='submit'] {
  min-height: 48px;
  padding: 10px 16px;
  color: #fff;
  background: #6c44e4;
  border: 2px solid #111827;
  border-radius: 12px;
  box-shadow: 3px 3px 0 #111827;
  font: inherit;
  font-weight: 800;
  cursor: pointer;
  transition:
    transform 0.1s ease,
    box-shadow 0.1s ease;
}

button[type='submit']:hover:not(:disabled) {
  transform: translate(-1px, -1px);
  box-shadow: 4px 4px 0 #111827;
}

button[type='submit']:active:not(:disabled) {
  transform: translate(2px, 2px);
  box-shadow: 1px 1px 0 #111827;
}

button[type='submit']:disabled {
  cursor: wait;
  opacity: 0.65;
}

p {
  width: min(100%, 420px);
  margin: 22px 0 0;
  color: #4b5563;
  font-size: 0.95rem;
  text-align: center;
}

a {
  color: #6d28d9;
  font-weight: 700;
  text-decoration-thickness: 2px;
  text-underline-offset: 3px;
}

a:hover {
  color: #3f238f;
}

a:focus-visible {
  outline: 3px solid #c4b5fd;
  outline-offset: 3px;
  border-radius: 2px;
}

@media (max-width: 640px) {
  .auth-page {
    display: block;
    min-height: 100vh;
  }

  .auth-brand-panel {
    display: none;
  }

  section {
    width: 100%;
    min-height: 100vh;
    padding: 32px 24px;
  }
}
</style>
