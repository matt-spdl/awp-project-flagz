<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { request } from '../../utils/request.js'
import PageHeader from '../../components/PageHeader.vue'
import FormError from '../../components/FormError.vue'

const toast = useToast()
const LIMIT = 15

const users = ref([])
const meta = ref({ page: 1, limit: LIMIT, total: 0, totalPages: 1 })
const currentPage = ref(1)
const loading = ref(true)
const totalUsersCreated = ref(0)

const searchQuery = ref('')
const selectedRole = ref('')
const selectedLastLogin = ref('')

const errorMessage = ref('')
const errorDetails = ref([])
const selectedUser = ref(null)
const userToDelete = ref(null)
const adminPassword = ref('')
const editForm = reactive({ username: '', display_name: '', role: 'user' })

function clearErrors() {
  errorMessage.value = ''
  errorDetails.value = []
}

async function fetchUsers(page = 1) {
  loading.value = true
  try {
    const query = searchQuery.value.trim().toLowerCase()
    const params = new URLSearchParams({
      page: query ? 1 : page,
      limit: query ? 100 : LIMIT,
    })
    if (selectedRole.value) params.set('role', selectedRole.value)
    if (selectedLastLogin.value) params.set('last_login', selectedLastLogin.value)

    const result = await request(`/users?${params}`)

    if (!query && !selectedRole.value && !selectedLastLogin.value) {
      totalUsersCreated.value = result.meta?.total ?? 0
    }

    if (!query) {
      users.value = result.data || []
      meta.value = result.meta || { page: 1, limit: LIMIT, total: 0, totalPages: 1 }
      currentPage.value = meta.value.page || page
      return
    }

    const matched = (result.data || []).filter(
      (u) =>
        u.username.toLowerCase().includes(query) || u.display_name.toLowerCase().includes(query),
    )
    const total = matched.length
    const totalPages = Math.max(1, Math.ceil(total / LIMIT))
    users.value = matched.slice((page - 1) * LIMIT, page * LIMIT)
    meta.value = { page, limit: LIMIT, total, totalPages }
    currentPage.value = page
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  searchQuery.value = ''
  selectedRole.value = ''
  selectedLastLogin.value = ''
  fetchUsers(1)
}

function openEdit(user) {
  clearErrors()
  userToDelete.value = null
  selectedUser.value = user
  Object.assign(editForm, {
    username: user.username,
    display_name: user.display_name,
    role: user.role,
  })
}

function openDelete(user) {
  clearErrors()
  selectedUser.value = null
  userToDelete.value = user
  adminPassword.value = ''
}

async function updateUser() {
  clearErrors()
  const body = {}
  for (const key of ['username', 'display_name', 'role']) {
    if (editForm[key] !== selectedUser.value[key]) body[key] = editForm[key]
  }
  if (!Object.keys(body).length) {
    selectedUser.value = null
    return
  }

  try {
    await request(`/users/${selectedUser.value.id}`, { method: 'PATCH', body })
    toast.success('User updated successfully.')
    selectedUser.value = null
    fetchUsers(currentPage.value)
  } catch (error) {
    errorMessage.value = error.message
    errorDetails.value = error.details || []
  }
}

async function deleteUser() {
  clearErrors()
  try {
    await request(`/users/${userToDelete.value.id}`, {
      method: 'DELETE',
      body: { password: adminPassword.value },
    })
    toast.success('User deleted successfully.')
    userToDelete.value = null
    totalUsersCreated.value = Math.max(0, totalUsersCreated.value - 1)
    fetchUsers(currentPage.value)
  } catch (error) {
    errorMessage.value = error.message
    errorDetails.value = error.details || []
  }
}

function formatDate(d) {
  return d
    ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    : 'Never'
}

onMounted(() => fetchUsers(1))
</script>

<template>
  <div class="container">
    <PageHeader title="User administration" subtitle="Search, edit or delete user accounts.">
      <div class="total-stat-card card">
        <span class="text-small">Total users created</span>
        <h4>{{ totalUsersCreated }}</h4>
      </div>
    </PageHeader>

    <div class="d-flex flex-column gap-4">
      <section class="card">
        <form class="filters-form d-flex flex-wrap gap-2" @submit.prevent="fetchUsers(1)">
          <input
            v-model="searchQuery"
            type="search"
            class="form-control flex-grow-1"
            placeholder="Search by username or display name..."
          />

          <select v-model="selectedRole" class="form-select w-auto" @change="fetchUsers(1)">
            <option value="">All roles</option>
            <option value="user">user</option>
            <option value="admin">admin</option>
          </select>

          <select v-model="selectedLastLogin" class="form-select w-auto" @change="fetchUsers(1)">
            <option value="">All connections</option>
            <option value="logged_in">Already logged in</option>
            <option value="never">Never logged in</option>
          </select>

          <button type="submit" class="button-primary button-small">Search</button>
          <button type="button" class="button-secondary button-small" @click="resetFilters">
            Reset
          </button>
        </form>
      </section>

      <section class="card">
        <p v-if="loading" class="text-small">Loading users...</p>
        <p v-else-if="users.length === 0" class="text-small">No users found.</p>

        <div v-else class="table-responsive">
          <table class="table align-middle mb-0">
            <thead>
              <tr>
                <th><h6>Username</h6></th>
                <th><h6>Display Name</h6></th>
                <th><h6>Role</h6></th>
                <th><h6>Created At</h6></th>
                <th><h6>Last Login</h6></th>
                <th><h6>Quiz Stats</h6></th>
                <th><h6>Actions</h6></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in users" :key="user.id">
                <td class="fw-bold">{{ user.username }}</td>
                <td>{{ user.display_name }}</td>
                <td>{{ user.role }}</td>
                <td class="text-small text-nowrap">{{ formatDate(user.created_at) }}</td>
                <td class="text-small text-nowrap">{{ formatDate(user.last_login_at) }}</td>
                <td class="text-small text-nowrap">
                  <template v-if="user.stats">
                    {{ user.stats.quizzes_completed }}/{{ user.stats.quizzes_played }} quizzes ·
                    Avg:
                    {{ user.stats.average_score !== null ? `${user.stats.average_score}%` : '-' }} ·
                    {{ user.stats.mastered_countries }}/{{ user.stats.total_countries }} countries
                  </template>
                  <span v-else>-</span>
                </td>
                <td>
                  <div class="d-flex gap-2">
                    <button
                      type="button"
                      class="button-secondary button-small"
                      @click="openEdit(user)"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      class="button-secondary button-small btn-danger"
                      @click="openDelete(user)"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div
          v-if="meta.totalPages > 1"
          class="d-flex justify-content-center align-items-center gap-3 mt-4"
        >
          <button
            type="button"
            class="button-secondary button-small"
            :disabled="currentPage <= 1"
            @click="fetchUsers(currentPage - 1)"
          >
            ← Previous
          </button>
          <span class="fw-bold">Page {{ currentPage }} / {{ meta.totalPages }}</span>
          <button
            type="button"
            class="button-secondary button-small"
            :disabled="currentPage >= meta.totalPages"
            @click="fetchUsers(currentPage + 1)"
          >
            Next →
          </button>
        </div>
      </section>
    </div>

    <div v-if="selectedUser" class="modal-overlay" @click.self="selectedUser = null">
      <div class="modal-box card">
        <h2 class="card-title">Edit user: {{ selectedUser.username }}</h2>

        <div v-if="selectedUser.stats" class="user-stats-box mb-3">
          <div>
            <span class="text-small">Quizzes completed</span>
            <strong>
              {{ selectedUser.stats.quizzes_completed }} / {{ selectedUser.stats.quizzes_played }}
            </strong>
          </div>
          <div>
            <span class="text-small">Average score</span>
            <strong>
              {{
                selectedUser.stats.average_score !== null
                  ? `${selectedUser.stats.average_score}%`
                  : '-'
              }}
            </strong>
          </div>
          <div>
            <span class="text-small">Answered questions</span>
            <strong>{{ selectedUser.stats.answered_questions }}</strong>
          </div>
          <div>
            <span class="text-small">Mastered countries</span>
            <strong>
              {{ selectedUser.stats.mastered_countries }} / {{ selectedUser.stats.total_countries }}
            </strong>
          </div>
        </div>

        <FormError :message="errorMessage" :details="errorDetails" />

        <form class="d-flex flex-column gap-3" @submit.prevent="updateUser">
          <div class="d-flex flex-column gap-1">
            <label for="username" class="fw-bold">Username</label>
            <input
              id="username"
              v-model="editForm.username"
              type="text"
              class="form-control"
              required
            />
          </div>

          <div class="d-flex flex-column gap-1">
            <label for="display_name" class="fw-bold">Display Name</label>
            <input
              id="display_name"
              v-model="editForm.display_name"
              type="text"
              class="form-control"
              required
            />
          </div>

          <div class="d-flex flex-column gap-1">
            <label for="role" class="fw-bold">Role</label>
            <select id="role" v-model="editForm.role" class="form-select">
              <option value="user">user</option>
              <option value="admin">admin</option>
            </select>
          </div>

          <div class="d-flex gap-2">
            <button type="submit" class="button-primary button-small">Save</button>
            <button
              type="button"
              class="button-secondary button-small"
              @click="selectedUser = null"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="userToDelete" class="modal-overlay" @click.self="userToDelete = null">
      <div class="modal-box card">
        <h2 class="card-title">Delete user: {{ userToDelete.username }}</h2>
        <p class="text-small">Enter your admin password to confirm deletion.</p>
        <FormError :message="errorMessage" :details="errorDetails" />

        <form class="d-flex flex-column gap-3" @submit.prevent="deleteUser">
          <div class="d-flex flex-column gap-1">
            <label for="admin_password" class="fw-bold">Your password</label>
            <input
              id="admin_password"
              v-model="adminPassword"
              type="password"
              class="form-control"
              required
            />
          </div>

          <div class="d-flex gap-2">
            <button type="submit" class="button-secondary button-small btn-danger">
              Confirm delete
            </button>
            <button
              type="button"
              class="button-secondary button-small"
              @click="userToDelete = null"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.total-stat-card {
  --card-background: var(--primary-bg-subtle);
  padding: 12px 20px;
  border: var(--border);
  box-shadow: var(--shadow);
}

.form-control,
.form-select {
  border: var(--border);
  border-radius: var(--radius-small);
}

.btn-danger {
  background-color: #dc2626;
  color: #ffffff;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 1000;
}

.modal-box {
  width: 100%;
  max-width: 480px;
  max-height: calc(100vh - 32px);
  overflow-y: auto;
  border: var(--border);
  box-shadow: var(--shadow);
}

.user-stats-box {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  padding: 14px;
  background-color: var(--color-soft);
  border-radius: var(--radius-small);
}

.user-stats-box div {
  display: flex;
  flex-direction: column;
}

@media (max-width: 768px) {
  .filters-form {
    flex-direction: column;
  }

  .filters-form .form-select {
    width: 100% !important;
  }

  .user-stats-box {
    grid-template-columns: 1fr;
  }
}
</style>
