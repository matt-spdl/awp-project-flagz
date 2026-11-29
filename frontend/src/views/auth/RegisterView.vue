<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import FormError from '../../components/FormError.vue'
import { useToast } from 'vue-toastification'
import { setSession } from '../../composables/auth'
import { request } from '../../utils/request.js'
import logo from '../../assets/images/flagz_logo.svg'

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
    <aside class="auth-brand-panel logo-pattern">
      <div class="brand-copy">
        <img :src="logo" alt="Flagz" class="brand-logo" />
      </div>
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
        <button type="submit" class="button-primary button-full" :disabled="isLoading">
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

.auth-brand-panel.logo-pattern::before {
  height: 600vmax;
}

.brand-copy {
  width: min(100%, 460px);
  text-align: center;
}

.brand-logo {
  display: block;
  width: min(100%, 300px);
  height: auto;
  margin: 0 auto;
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
