<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { request } from '../../utils/request.js'
import PageHeader from '../../components/PageHeader.vue'
import FormError from '../../components/FormError.vue'

const toast = useToast()
const LIMIT = 15

const countries = ref([])
const meta = ref({ page: 1, limit: LIMIT, total: 0, totalPages: 1 })
const currentPage = ref(1)
const loading = ref(true)

const regions = ref([])
const searchQuery = ref('')
const selectedRegion = ref('')

const errorMessage = ref('')
const errorDetails = ref([])
const isAddModalOpen = ref(false)
const selectedCountry = ref(null)
const countryToDelete = ref(null)

const emptyForm = () => ({
  name: '',
  official_name: '',
  iso2: '',
  region: '',
  subregion: '',
  population: '',
  area_km2: '',
  flag_url_svg: '',
  description_short: '',
})

const countryForm = reactive(emptyForm())

const availableSubregions = computed(
  () => regions.value.find((r) => r.name === countryForm.region)?.subregions || [],
)

function clearErrors() {
  errorMessage.value = ''
  errorDetails.value = []
}

async function fetchCountries(page = 1) {
  loading.value = true
  try {
    const params = new URLSearchParams({ page, limit: LIMIT })
    if (searchQuery.value.trim()) params.set('q', searchQuery.value.trim())
    if (selectedRegion.value) params.set('region', selectedRegion.value)

    const result = await request(`/countries?${params}`)
    countries.value = result.data || []
    meta.value = result.meta || { page: 1, limit: LIMIT, total: 0, totalPages: 1 }
    currentPage.value = meta.value.page || page
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  searchQuery.value = ''
  selectedRegion.value = ''
  fetchCountries(1)
}

function openAddModal() {
  clearErrors()
  selectedCountry.value = null
  countryToDelete.value = null
  Object.assign(countryForm, emptyForm())
  isAddModalOpen.value = true
}

function openEditModal(country) {
  clearErrors()
  isAddModalOpen.value = false
  countryToDelete.value = null
  selectedCountry.value = country
  Object.assign(countryForm, {
    name: country.name || '',
    official_name: country.official_name || '',
    iso2: country.iso2 || '',
    region: country.region || '',
    subregion: country.subregion || '',
    population: country.population ?? '',
    area_km2: country.area_km2 ?? '',
    flag_url_svg: country.flag_url_svg || '',
    description_short: country.description_short || '',
  })
}

function openDeleteModal(country) {
  clearErrors()
  isAddModalOpen.value = false
  selectedCountry.value = null
  countryToDelete.value = country
}

async function saveCountry() {
  clearErrors()
  const body = {
    name: countryForm.name.trim(),
    iso2: countryForm.iso2.trim().toUpperCase(),
    official_name: countryForm.official_name.trim() || null,
    region: countryForm.region || null,
    subregion: countryForm.subregion || null,
    population: countryForm.population === '' ? null : Math.trunc(Number(countryForm.population)),
    area_km2: countryForm.area_km2 === '' ? null : Number(countryForm.area_km2),
    flag_url_svg: countryForm.flag_url_svg.trim() || null,
    description_short: countryForm.description_short.trim() || null,
  }

  try {
    const isEdit = Boolean(selectedCountry.value)
    await request(isEdit ? `/countries/${selectedCountry.value.id}` : '/countries', {
      method: isEdit ? 'PATCH' : 'POST',
      body,
    })
    toast.success(isEdit ? 'Country updated successfully.' : 'Country created successfully.')
    isAddModalOpen.value = false
    selectedCountry.value = null
    fetchCountries(currentPage.value)
  } catch (error) {
    errorMessage.value = error.message
    errorDetails.value = error.details || []
  }
}

async function deleteCountry() {
  clearErrors()
  try {
    await request(`/countries/${countryToDelete.value.id}`, { method: 'DELETE' })
    toast.success('Country deleted successfully.')
    countryToDelete.value = null
    fetchCountries(currentPage.value)
  } catch (error) {
    errorMessage.value = error.message
    errorDetails.value = error.details || []
  }
}

onMounted(async () => {
  fetchCountries(1)
  try {
    const { data } = await request('/countries/geography')
    regions.value = data.regions || []
  } catch {}
})
</script>

<template>
  <div class="container">
    <PageHeader title="Country administration" subtitle="Add, edit or delete countries.">
      <button type="button" class="btn-primary clickable" @click="openAddModal">
        + Add country
      </button>
    </PageHeader>

    <div class="d-flex flex-column gap-4">
      <section class="card">
        <form class="filters-form d-flex flex-wrap gap-2" @submit.prevent="fetchCountries(1)">
          <input
            v-model="searchQuery"
            type="search"
            class="flex-grow-1"
            placeholder="Search by country name, official name or ISO2 code..."
          />

          <select v-model="selectedRegion" @change="fetchCountries(1)">
            <option value="">All regions</option>
            <option v-for="region in regions" :key="region.name" :value="region.name">
              {{ region.name }}
            </option>
          </select>

          <button type="submit" class="btn-primary clickable">Search</button>
          <button type="button" class="btn-soft clickable" @click="resetFilters">Reset</button>
        </form>
      </section>

      <section class="card">
        <p v-if="loading" class="text-small">Loading countries...</p>
        <p v-else-if="countries.length === 0" class="text-small">No countries found.</p>

        <div v-else class="table-responsive">
          <table class="table align-middle mb-0">
            <thead>
              <tr>
                <th><h6>Flag</h6></th>
                <th><h6>Name</h6></th>
                <th><h6>ISO2</h6></th>
                <th><h6>Region</h6></th>
                <th><h6>Capital</h6></th>
                <th><h6>Population</h6></th>
                <th><h6>Actions</h6></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="country in countries" :key="country.id">
                <td>
                  <img
                    v-if="country.flag_url_svg"
                    :src="country.flag_url_svg"
                    :alt="country.name"
                    class="flag-thumb"
                  />
                  <span v-else>{{ country.flag_emoji || '-' }}</span>
                </td>
                <td class="fw-bold">{{ country.name }}</td>
                <td>{{ country.iso2 }}</td>
                <td>{{ country.region || 'N/A' }}</td>
                <td>{{ country.capitals?.[0]?.name || 'N/A' }}</td>
                <td>{{ country.population?.toLocaleString() || 'N/A' }}</td>
                <td>
                  <div class="d-flex gap-2">
                    <button
                      type="button"
                      class="btn-soft clickable"
                      @click="openEditModal(country)"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      class="btn-danger clickable"
                      @click="openDeleteModal(country)"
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
            class="btn-soft clickable"
            :disabled="currentPage <= 1"
            @click="fetchCountries(currentPage - 1)"
          >
            ← Previous
          </button>
          <span class="fw-bold">Page {{ currentPage }} / {{ meta.totalPages }}</span>
          <button
            type="button"
            class="btn-soft clickable"
            :disabled="currentPage >= meta.totalPages"
            @click="fetchCountries(currentPage + 1)"
          >
            Next →
          </button>
        </div>
      </section>
    </div>

    <div
      v-if="isAddModalOpen || selectedCountry"
      class="modal-overlay"
      @click.self="isAddModalOpen = false; selectedCountry = null"
    >
      <div class="modal-box card">
        <h2 class="card-title">
          {{ isAddModalOpen ? 'Add a new country' : `Edit country: ${selectedCountry?.name}` }}
        </h2>
        <FormError :message="errorMessage" :details="errorDetails" />

        <form class="d-flex flex-column gap-3" @submit.prevent="saveCountry">
          <div class="form-grid">
            <div class="d-flex flex-column gap-1">
              <label for="c_name" class="fw-bold">Name</label>
              <input id="c_name" v-model="countryForm.name" type="text" required />
            </div>

            <div class="d-flex flex-column gap-1">
              <label for="c_official_name" class="fw-bold">Official Name</label>
              <input id="c_official_name" v-model="countryForm.official_name" type="text" />
            </div>

            <div class="d-flex flex-column gap-1">
              <label for="c_iso2" class="fw-bold">ISO2 Code (2 letters)</label>
              <input id="c_iso2" v-model="countryForm.iso2" type="text" maxlength="2" required />
            </div>

            <div class="d-flex flex-column gap-1">
              <label for="c_flag_url" class="fw-bold">Flag SVG URL</label>
              <input id="c_flag_url" v-model="countryForm.flag_url_svg" type="url" />
            </div>

            <div class="d-flex flex-column gap-1">
              <label for="c_region" class="fw-bold">Region</label>
              <select
                id="c_region"
                v-model="countryForm.region"
                @change="countryForm.subregion = ''"
              >
                <option value="">Select region</option>
                <option v-for="region in regions" :key="region.name" :value="region.name">
                  {{ region.name }}
                </option>
              </select>
            </div>

            <div class="d-flex flex-column gap-1">
              <label for="c_subregion" class="fw-bold">Subregion</label>
              <select
                id="c_subregion"
                v-model="countryForm.subregion"
                :disabled="availableSubregions.length === 0"
              >
                <option value="">Select subregion</option>
                <option v-for="sub in availableSubregions" :key="sub" :value="sub">
                  {{ sub }}
                </option>
              </select>
            </div>

            <div class="d-flex flex-column gap-1">
              <label for="c_population" class="fw-bold">Population</label>
              <input id="c_population" v-model="countryForm.population" type="number" min="0" />
            </div>

            <div class="d-flex flex-column gap-1">
              <label for="c_area" class="fw-bold">Area (km²)</label>
              <input id="c_area" v-model="countryForm.area_km2" type="number" min="0" step="any" />
            </div>
          </div>

          <div class="d-flex flex-column gap-1">
            <label for="c_description_short" class="fw-bold">Short Description</label>
            <textarea
              id="c_description_short"
              v-model="countryForm.description_short"
              rows="3"
            ></textarea>
          </div>

          <div class="d-flex gap-2">
            <button type="submit" class="btn-primary clickable">
              {{ isAddModalOpen ? 'Create' : 'Save' }}
            </button>
            <button
              type="button"
              class="btn-soft clickable"
              @click="isAddModalOpen = false; selectedCountry = null"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="countryToDelete" class="modal-overlay" @click.self="countryToDelete = null">
      <div class="modal-box card">
        <h2 class="card-title">Delete country: {{ countryToDelete.name }}</h2>
        <p class="text-small">
          Are you sure you want to delete <strong>{{ countryToDelete.name }}</strong> ({{
            countryToDelete.iso2
          }})?
        </p>
        <FormError :message="errorMessage" :details="errorDetails" />

        <div class="d-flex gap-2">
          <button type="button" class="btn-danger clickable" @click="deleteCountry">
            Confirm delete
          </button>
          <button type="button" class="btn-soft clickable" @click="countryToDelete = null">
            Cancel
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
input,
select,
textarea,
button {
  padding: 8px 14px;
  border: var(--border);
  border-radius: var(--radius-small);
  font: inherit;
  background-color: var(--color-surface);
  color: var(--color-ink);
}

button {
  font-weight: 700;
}

.btn-primary {
  background-color: var(--primary-base);
  color: var(--primary-contrast);
}

.btn-soft {
  background-color: var(--color-soft);
}

.btn-danger {
  background-color: #dc2626;
  color: #ffffff;
}

.flag-thumb {
  width: 44px;
  height: 30px;
  object-fit: contain;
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
  max-width: 600px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  border: var(--border);
  box-shadow: var(--shadow);
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

@media (max-width: 768px) {
  .filters-form {
    flex-direction: column;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
