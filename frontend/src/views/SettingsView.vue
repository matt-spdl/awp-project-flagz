<script setup>
import { reactive, ref } from 'vue'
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
  confirmPassword: '',
  delete_currentPassword: '',
})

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
    if (form.email && form.email !== currentUser.value?.email) {
    body.email = form.email
    }
    if (form.password) {
    body.password = form.password
    body.current_password = form.currentPassword
    }
    try{
        const updatedProfile = await request(`/users/${currentUser.value?.id}`, {
            method:'PATCH',
            body,
        })
        currentUser.value.display_name = updatedProfile.display_name
        currentUser.value.username = updatedProfile.username 
        currentUser.value.email = updatedProfile.email
        currentUser.value.password = updatedProfile.password
        currentUser.value.confirmPassword = updatedProfile.confirmPassword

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
            <label for="current_password">Current Password:</label>
            <input type="password" id="current_password" v-model="form.currentPassword"/>
            </div>

            <button type="submit" @submit.prevent="updateProfile">{{ isLoading ? 'Updating...' : 'Update Profile' }}</button>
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
        <button type="button" @click="deleteAccount">Delete Account</button>
    </section>
  </main>
</template>
