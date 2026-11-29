<script setup>
import { computed, reactive, ref } from 'vue'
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
// Only used for the icon and the label of the button.
// The input type itself is switched by the Bootstrap Toggler (see the template)
const showPassword = ref(false)

// Same rules as the backend (schema.password), checked while the user types
const passwordRequirements = computed(() => [
  { label: '8 characters or more', valid: form.password.length >= 8 },
  { label: 'One uppercase letter', valid: /[A-Z]/.test(form.password) },
  { label: 'One lowercase letter', valid: /[a-z]/.test(form.password) },
  { label: 'One number', valid: /[0-9]/.test(form.password) },
  { label: 'One special character', valid: /[^A-Za-z0-9]/.test(form.password) },
])

// The 72 limit comes from bcrypt. It is rare, so we only talk about it when it happens
const passwordTooLong = computed(() => form.password.length > 72)

// Level shown by the Bootstrap strength meter, based on how many rules are met
const strengthLevels = ['weak', 'fair', 'good', 'strong']
const strength = computed(() => {
  if (!form.password) return null
  if (passwordTooLong.value) return 'weak'

  const validCount = passwordRequirements.value.filter((rule) => rule.valid).length
  if (validCount <= 2) return 'weak'
  if (validCount === 3) return 'fair'
  if (validCount === 4) return 'good'
  return 'strong'
})

const passwordsMatch = computed(() => form.confirmPassword === form.password)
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
          <div class="password-field">
            <input
              id="register-password"
              v-model="form.password"
              type="password"
              data-bs-attribute="type"
              data-bs-value="password"
              name="password"
              autocomplete="new-password"
              aria-describedby="password-rules"
              required
            />
            <!-- Bootstrap Toggler: each click removes or puts back type="password" on both fields -->
            <button
              type="button"
              class="password-toggle"
              data-bs-toggle="toggler"
              data-bs-target="#register-password, #register-confirm-password"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              :aria-pressed="showPassword"
              @click="showPassword = !showPassword"
            >
              <!-- Eye icon, crossed out when the password is visible -->
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
                <line v-if="showPassword" x1="3" y1="3" x2="21" y2="21" />
              </svg>
            </button>
          </div>

          <!-- Strength meter: the classes come from Bootstrap 6 -->
          <div class="strength" :data-bs-strength="strength">
            <div
              v-for="(level, index) in strengthLevels"
              :key="level"
              class="strength-segment"
              :class="{ active: strength && index <= strengthLevels.indexOf(strength) }"
            ></div>
          </div>

          <ul id="password-rules" class="password-rules">
            <li
              v-for="rule in passwordRequirements"
              :key="rule.label"
              :class="{ 'is-valid': rule.valid }"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="3"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <polyline v-if="rule.valid" points="20 6 9 17 4 12" />
                <circle v-else cx="12" cy="12" r="4" />
              </svg>
              {{ rule.label }}
            </li>
          </ul>
          <p v-if="passwordTooLong" class="text-error field-hint">
            The password can't be longer than 72 characters.
          </p>
        </div>
        <div>
          <label for="register-confirm-password">Confirm password</label>
          <input
            id="register-confirm-password"
            v-model="form.confirmPassword"
            type="password"
            data-bs-attribute="type"
            data-bs-value="password"
            name="confirmPassword"
            autocomplete="new-password"
            required
          />
          <p
            v-if="form.confirmPassword"
            class="field-hint"
            :class="passwordsMatch ? 'is-valid' : 'text-error'"
          >
            {{ passwordsMatch ? 'Passwords match' : "Passwords don't match yet" }}
          </p>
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

.password-field {
  position: relative;
}

.password-field input {
  padding-right: 48px;
}

.password-toggle {
  position: absolute;
  top: 50%;
  right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  color: var(--color-muted);
  background: none;
  border: none;
  border-radius: 8px;
  transform: translateY(-50%);
  cursor: pointer;
}

.password-toggle:hover {
  color: var(--color-ink);
  background-color: var(--color-soft);
}

.strength {
  margin-top: 2px;
}

.password-rules {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px 16px;
  margin: 2px 0 0;
  padding: 0;
  list-style: none;
}

.password-rules li {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  color: var(--color-muted);
  transition: color 0.15s ease;
}

.password-rules li.is-valid {
  color: var(--color-success-dark);
}

.field-hint {
  width: auto;
  margin: 0;
  font-size: 0.8rem;
  text-align: left;
}

.field-hint.is-valid {
  color: var(--color-success-dark);
}

.field-hint.text-error {
  color: var(--color-error-dark);
}

@media (max-width: 400px) {
  .password-rules {
    grid-template-columns: 1fr;
  }
}
</style>
