<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { clearSession, currentUser } from '../composables/auth.js'
import { request } from '../utils/request.js'
import FormError from '../components/FormError.vue'

const router = useRouter()
const toast = useToast()

const isLoading = ref(false)
const errorMessage = ref('')
const errorDetails = ref([])

const form = reactive({
  username: currentUser.value?.username || '',
  display_name: currentUser.value?.display_name || '',
  password: '',
  currentPassword: '',
  delete_currentPassword: '',
})

const passwordRequirements = computed(() => [
  { label: 'At least 8 characters', valid: form.password.length >= 8 },
  { label: 'No more than 72 characters', valid: form.password.length <= 72 },
  { label: 'An uppercase letter', valid: /[A-Z]/.test(form.password) },
  { label: 'A lowercase letter', valid: /[a-z]/.test(form.password) },
  { label: 'A number', valid: /[0-9]/.test(form.password) },
  { label: 'A special character', valid: /[^A-Za-z0-9]/.test(form.password) },
])

async function updateProfile(){
    errorMessage.value = ''
    errorDetails.value = []
    isLoading.value = true

    const body = {}
    if (form.display_name !== currentUser.value?.display_name) {
    body.display_name = form.display_name
    }
    if (form.username !== currentUser.value?.username) {
    body.username = form.username
    }
    if (form.password) {
    body.password = form.password
    body.current_password = form.currentPassword
    }
    if (Object.keys(body).length === 0){
      errorMessage.value = 'No changes to save.'
      isLoading.value = false
      return
    }
    try{
        const result = await request(`/users/${currentUser.value?.id}`, {
            method:'PATCH',
            body,
        })
        
        const updatedProfile = result.data
        currentUser.value.display_name = updatedProfile.display_name
        currentUser.value.username = updatedProfile.username
        localStorage.setItem('awp_auth_user', JSON.stringify(currentUser.value))

        toast.success('Profile updated successfully.')
    } catch(error){
        errorMessage.value = error.message
        errorDetails.value = error.details || []
    } finally {
        isLoading.value = false
    }
}

async function deleteAccount(){
    if (!confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
        return
    }
    try {
        await request(`/users/${currentUser.value?.id}`, {
            method: 'DELETE',
            body: { password: form.delete_currentPassword }
        })
        clearSession()
        toast.success('Account deleted successfully.')
        router.push('/login')
    } catch (error) {
        toast.error(`Failed to delete account: ${error.message}`)
    }
}
</script>

<template>
  <main class="profile-page">
    <section class="profile-edit">
        <h1>Edit Profile</h1>
        <FormError :message="errorMessage" :details="errorDetails" />

        <form @submit.prevent="updateProfile">
            <div class="form-group">
            <label for="username">Username:</label>
            <input type="text" id="username" v-model="form.username" />
            </div>

            <div class="form-group">
            <label for="display_name">Display Name:</label>
            <input type="text" id="display_name" v-model="form.display_name" />
            </div>

            <div class="form-group">
            <label for="password">New Password:</label>
            <input type="password" id="password" v-model="form.password" placeholder="Enter New Password"/>
            <ul v-if="form.password" class="password-requirements">
              <li
                v-for="requirement in passwordRequirements"
                :key="requirement.label"
                :class="{ 'is-valid': requirement.valid }"
              >
                <span aria-hidden="true">{{ requirement.valid ? '✓' : '○' }}</span>
                {{ requirement.label }}
              </li>
            </ul>
            <label for="current_password">Current Password:</label>
            <input type="password" id="current_password" v-model="form.currentPassword"/>
            </div>

            <button type="submit" class="button-primary button-full">{{ isLoading ? 'Updating...' : 'Update Profile' }}</button>
        </form>
    </section>
    <section class="profile-delete">
        <h1>Delete Account</h1>
        <p>Warning: This action is irreversible. Deleting your account will permanently remove all your data.</p>
        <form @submit.prevent="deleteAccount">
            <div class="form-group">
            <label for="current_password_delete">Please enter your current password to confirm:</label>
            <input type="password" id="current_password_delete" v-model="form.delete_currentPassword" />
            </div>
        </form>
        <button type="button" class="button-primary delete-button" @click="deleteAccount">Delete Account</button>
    </section>
  </main>
</template>

<style scoped>
.profile-page {
  box-sizing: border-box;
  min-height: calc(100vh - 72px);
  padding: 40px clamp(20px, 5vw, 64px);
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(280px, 0.85fr);
  align-items: start;
  gap: 28px;
  background: #f7f7f5;
}

.profile-page section {
  box-sizing: border-box;
  min-width: 0;
  padding: 28px;
  background: #fff;
  border: 2px solid #111827;
  border-radius: 16px;
  box-shadow: 4px 4px 0 #111827;
}

.profile-page h1 {
  margin: 0 0 24px;
  color: #111827;
  font-size: 1.65rem;
  font-weight: 800;
  line-height: 1.2;
}

.profile-page form {
  display: grid;
  gap: 20px;
}

.form-group {
  display: grid;
  gap: 8px;
}

.form-group label {
  color: #374151;
  font-size: 0.9rem;
  font-weight: 700;
}

.form-group input {
  box-sizing: border-box;
  width: 100%;
  min-height: 46px;
  padding: 10px 12px;
  color: #111827;
  background: #fff;
  border: 2px solid #111827;
  border-radius: 10px;
  font: inherit;
}

.form-group input:focus {
  outline: 3px solid #c4b5fd;
  outline-offset: 2px;
}

.password-requirements {
  display: grid;
  gap: 6px;
  margin: 0;
  padding: 12px 14px;
  list-style: none;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #fff;
}

.password-requirements li {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #6b7280;
  font-size: 0.85rem;
}

.password-requirements li.is-valid {
  color: #15803d;
}

.profile-delete p {
  margin: -8px 0 20px;
  color: #4b5563;
  line-height: 1.55;
}

/* A dangerous action: same button, but red */
.delete-button {
  margin-top: 16px;
  background-color: var(--danger-base);
}

@media (max-width: 760px) {
  .profile-page {
    min-height: calc(100vh - 64px);
    grid-template-columns: 1fr;
    gap: 20px;
    padding: 24px 16px;
  }

  .profile-page section {
    padding: 22px;
  }
}
</style>
