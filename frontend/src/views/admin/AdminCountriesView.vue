<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { request } from '../../utils/request.js'
import PageHeader from '../../components/PageHeader.vue'
import FormError from '../../components/FormError.vue'

const toast = useToast()
const LIMIT = 15

const TEXT_FIELDS = [
  { key: 'name', label: 'Name *', required: true },
  { key: 'iso2', label: 'ISO2 (2 letters) *', required: true, maxlength: 2 },
  { key: 'official_name', label: 'Official Name' },
  { key: 'government_type', label: 'Government Type' },
  { key: 'flag_emoji', label: 'Flag Emoji', maxlength: 10 },
  { key: 'flag_url_svg', label: 'Flag SVG URL', type: 'url' },
  { key: 'languages_text', label: 'Languages (comma-separated)' },
  { key: 'timezones_text', label: 'Timezones (e.g. UTC+01:00)' },
  { key: 'demonym_f', label: 'Demonym (Feminine)' },
  { key: 'demonym_m', label: 'Demonym (Masculine)' },
  { key: 'official_website', label: 'Official Website URL', type: 'url' },
  { key: 'wikipedia_url', label: 'Wikipedia URL', type: 'url' },
  { key: 'google_maps_url', label: 'Google Maps URL', type: 'url' },
  { key: 'open_street_maps_url', label: 'OpenStreetMap URL', type: 'url' },
]

const NUMBER_FIELDS = [
  { key: 'latitude', label: 'Latitude (-90 to 90)', min: -90, max: 90, step: 'any' },
  { key: 'longitude', label: 'Longitude (-180 to 180)', min: -180, max: 180, step: 'any' },
  { key: 'population', label: 'Population', min: 0, step: 1, int: true },
  { key: 'area_km2', label: 'Area (km²)', min: 0, step: 'any' },
]

const TEXTAREA_FIELDS = [
  { key: 'description_short', label: 'Short Description' },
  { key: 'description', label: 'Description' },
  { key: 'flag_description', label: 'Flag Description' },
]

const MEMBERSHIP_KEYS = [
  'african_union', 'arab_league', 'asean', 'brics', 'commonwealth', 'eu',
  'eurozone', 'g20', 'g7', 'nato', 'oecd', 'opec', 'schengen', 'un',
]

const CAPITAL_ATTR_KEYS = [
  'primary', 'administrative', 'constitutional', 'executive', 'judicial', 'legislative',
]

const countries = ref([])
const meta = ref({ page: 1, limit: LIMIT, total: 0, totalPages: 1 })
const currentPage = ref(1)
const loading = ref(true)
const continents = ref([])
const regions = ref([])
const searchQuery = ref('')
const selectedContinent = ref('')

const errorMessage = ref('')
const errorDetails = ref([])
const isAddModalOpen = ref(false)
const selectedCountry = ref(null)
const countryToDelete = ref(null)
const countryForm = reactive({})

const availableSubregions = computed(
  () => regions.value.find((r) => r.name === countryForm.region)?.subregions || [],
)

function initForm(country = {}) {
  const cap = country.capitals?.[0] || {}
  const curr = country.currencies?.[0] || {}
  const dem = country.demonyms?.eng || country.demonyms || {}

  for (const f of [...TEXT_FIELDS, ...NUMBER_FIELDS, ...TEXTAREA_FIELDS]) {
    countryForm[f.key] = country[f.key] ?? ''
  }
  countryForm.region = country.region || ''
  countryForm.subregion = country.subregion || ''
  countryForm.landlocked = Boolean(country.landlocked)
  countryForm.continents = Array.isArray(country.continents) ? [...country.continents] : []
  countryForm.languages_text = (country.languages || []).map((l) => l?.name || l).join(', ')
  countryForm.timezones_text = (country.timezones || []).join(', ')
  countryForm.demonym_f = dem.f || ''
  countryForm.demonym_m = dem.m || ''
  countryForm.capital_name = cap.name || ''
  countryForm.capital_lat = cap.coordinates?.lat ?? ''
  countryForm.capital_lng = cap.coordinates?.lng ?? ''
  countryForm.capital_attributes = Object.fromEntries(
    CAPITAL_ATTR_KEYS.map((k) => [k, cap.attributes?.[k] ?? k === 'primary']),
  )
  countryForm.currency_code = curr.code || ''
  countryForm.currency_name = curr.name || ''
  countryForm.currency_symbol = curr.symbol || ''
  countryForm.memberships = Object.fromEntries(
    MEMBERSHIP_KEYS.map((k) => [k, Boolean(country.memberships?.[k])]),
  )
  countryForm.temperature_scale = country.units?.temperature_scale || 'Celsius'
  countryForm.measurement_system = country.units?.measurement_system || 'metric'
}
initForm()

async function fetchCountries(page = 1) {
  loading.value = true
  try {
    const params = new URLSearchParams({ page, limit: LIMIT })
    if (searchQuery.value.trim()) params.set('q', searchQuery.value.trim())
    if (selectedContinent.value) params.set('continent', selectedContinent.value)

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

function openModal(mode, country = null) {
  errorMessage.value = ''
  errorDetails.value = []
  isAddModalOpen.value = mode === 'add'
  selectedCountry.value = mode === 'edit' ? country : null
  countryToDelete.value = mode === 'delete' ? country : null
  if (mode !== 'delete') initForm(country || {})
}

function buildPayload() {
  const split = (s) => String(s || '').split(',').map((v) => v.trim()).filter(Boolean)
  const langs = split(countryForm.languages_text)
  const tzs = split(countryForm.timezones_text)

  const body = {
    region: countryForm.region || null,
    subregion: countryForm.subregion || null,
    continents: countryForm.continents.length ? countryForm.continents : null,
    landlocked: Boolean(countryForm.landlocked),
    languages: langs.length ? langs : null,
    timezones: tzs.length ? tzs : null,
    memberships: countryForm.memberships,
    units: {
      temperature_scale: countryForm.temperature_scale,
      measurement_system: countryForm.measurement_system,
    },
    capitals: countryForm.capital_name.trim()
      ? [{
          name: countryForm.capital_name.trim(),
          attributes: countryForm.capital_attributes,
          coordinates: {
            lat: Number(countryForm.capital_lat) || 0,
            lng: Number(countryForm.capital_lng) || 0,
          },
        }]
      : null,
    demonyms:
      countryForm.demonym_f.trim() && countryForm.demonym_m.trim()
        ? { f: countryForm.demonym_f.trim(), m: countryForm.demonym_m.trim() }
        : null,
    currencies:
      countryForm.currency_code.trim() && countryForm.currency_name.trim() && countryForm.currency_symbol.trim()
        ? [{
            code: countryForm.currency_code.trim().toUpperCase(),
            name: countryForm.currency_name.trim(),
            symbol: countryForm.currency_symbol.trim(),
          }]
        : null,
  }

  for (const f of [...TEXT_FIELDS, ...TEXTAREA_FIELDS]) {
    if (!['languages_text', 'timezones_text', 'demonym_f', 'demonym_m'].includes(f.key)) {
      body[f.key] = String(countryForm[f.key] || '').trim() || null
    }
  }
  body.iso2 = (body.iso2 || '').toUpperCase()

  for (const f of NUMBER_FIELDS) {
    const v = countryForm[f.key]
    body[f.key] = v === '' || v === null ? null : f.int ? Math.trunc(Number(v)) : Number(v)
  }
  return body
}

async function saveCountry() {
  try {
    const isEdit = Boolean(selectedCountry.value)
    await request(isEdit ? `/countries/${selectedCountry.value.id}` : '/countries', {
      method: isEdit ? 'PATCH' : 'POST',
      body: buildPayload(),
    })
    toast.success(isEdit ? 'Country updated successfully.' : 'Country created successfully.')
    openModal(null)
    fetchCountries(currentPage.value)
  } catch (error) {
    errorMessage.value = error.message
    errorDetails.value = error.details || []
  }
}

async function deleteCountry() {
  try {
    await request(`/countries/${countryToDelete.value.id}`, { method: 'DELETE' })
    toast.success('Country deleted successfully.')
    openModal(null)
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
    continents.value = data.continents || []
    regions.value = data.regions || []
  } catch {}
})
</script>

<template>
  <div class="container">
    <PageHeader title="Country administration" subtitle="Add, edit or delete countries.">
      <button type="button" class="button-primary" @click="openModal('add')">+ Add country</button>
    </PageHeader>

    <div class="d-flex flex-column gap-4">
      <section class="card">
        <form class="filters-form d-flex flex-wrap gap-2" @submit.prevent="fetchCountries(1)">
          <input
            v-model="searchQuery"
            type="search"
            class="form-control flex-grow-1"
            placeholder="Search by country name, official name or ISO2 code..."
          />
          <select v-model="selectedContinent" class="form-select w-auto" @change="fetchCountries(1)">
            <option value="">All continents</option>
            <option v-for="c in continents" :key="c.name" :value="c.name">
              {{ c.name }} ({{ c.country_count }})
            </option>
          </select>
          <button type="submit" class="button-primary button-small">Search</button>
          <button
            type="button"
            class="button-secondary button-small"
            @click="searchQuery = ''; selectedContinent = ''; fetchCountries(1)"
          >
            Reset
          </button>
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
                <th><h6>Continents</h6></th>
                <th><h6>Capital</h6></th>
                <th><h6>Population</h6></th>
                <th><h6>Actions</h6></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="country in countries" :key="country.id">
                <td>
                  <img v-if="country.flag_url_svg" :src="country.flag_url_svg" :alt="country.name" class="flag-thumb" />
                  <span v-else>{{ country.flag_emoji || '-' }}</span>
                </td>
                <td class="fw-bold">{{ country.name }}</td>
                <td>{{ country.iso2 }}</td>
                <td>{{ country.continents?.join(', ') || 'N/A' }}</td>
                <td>{{ country.capitals?.[0]?.name || 'N/A' }}</td>
                <td>{{ country.population?.toLocaleString() || 'N/A' }}</td>
                <td>
                  <div class="d-flex gap-2">
                    <RouterLink :to="`/countries/${country.id}`" class="button-secondary button-small">
                      View
                    </RouterLink>
                    <button type="button" class="button-secondary button-small" @click="openModal('edit', country)">
                      Edit
                    </button>
                    <button type="button" class="button-secondary button-small btn-danger" @click="openModal('delete', country)">
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="meta.totalPages > 1" class="d-flex justify-content-center align-items-center gap-3 mt-4">
          <button type="button" class="button-secondary button-small" :disabled="currentPage <= 1" @click="fetchCountries(currentPage - 1)">
            ← Previous
          </button>
          <span class="fw-bold">Page {{ currentPage }} / {{ meta.totalPages }}</span>
          <button type="button" class="button-secondary button-small" :disabled="currentPage >= meta.totalPages" @click="fetchCountries(currentPage + 1)">
            Next →
          </button>
        </div>
      </section>
    </div>

    <div v-if="isAddModalOpen || selectedCountry" class="modal-overlay" @click.self="openModal(null)">
      <div class="modal-box card">
        <h2 class="card-title">{{ isAddModalOpen ? 'Add a new country' : `Edit country: ${selectedCountry?.name}` }}</h2>
        <FormError :message="errorMessage" :details="errorDetails" />

        <form class="d-flex flex-column gap-3" @submit.prevent="saveCountry">
          <div class="form-grid">
            <div v-for="f in TEXT_FIELDS" :key="f.key">
              <label class="fw-bold">{{ f.label }}</label>
              <input v-model="countryForm[f.key]" :type="f.type || 'text'" :maxlength="f.maxlength" :required="f.required" class="form-control" />
            </div>

            <div>
              <label class="fw-bold">Region</label>
              <select v-model="countryForm.region" class="form-select" @change="countryForm.subregion = ''">
                <option value="">Select region</option>
                <option v-for="r in regions" :key="r.name" :value="r.name">{{ r.name }}</option>
              </select>
            </div>

            <div>
              <label class="fw-bold">Subregion</label>
              <select v-model="countryForm.subregion" class="form-select" :disabled="!availableSubregions.length">
                <option value="">Select subregion</option>
                <option v-for="sub in availableSubregions" :key="sub" :value="sub">{{ sub }}</option>
              </select>
            </div>

            <div v-for="f in NUMBER_FIELDS" :key="f.key">
              <label class="fw-bold">{{ f.label }}</label>
              <input v-model="countryForm[f.key]" type="number" :min="f.min" :max="f.max" :step="f.step" class="form-control" />
            </div>

            <div>
              <label class="fw-bold">Temperature Scale</label>
              <select v-model="countryForm.temperature_scale" class="form-select">
                <option value="Celsius">Celsius</option>
                <option value="Fahrenheit">Fahrenheit</option>
              </select>
            </div>

            <div>
              <label class="fw-bold">Measurement System</label>
              <select v-model="countryForm.measurement_system" class="form-select">
                <option value="metric">metric</option>
                <option value="imperial">imperial</option>
              </select>
            </div>
          </div>

          <label class="form-check-label d-flex align-items-center gap-2 fw-bold">
            <input v-model="countryForm.landlocked" type="checkbox" class="form-check-input mt-0" />
            Landlocked
          </label>

          <div>
            <label class="fw-bold d-block mb-1">Continents</label>
            <div class="d-flex flex-wrap gap-3">
              <label v-for="c in continents" :key="c.name" class="form-check-label d-flex align-items-center gap-1">
                <input v-model="countryForm.continents" type="checkbox" :value="c.name" class="form-check-input mt-0" />
                {{ c.name }}
              </label>
            </div>
          </div>

          <div class="p-3 bg-light rounded">
            <label class="fw-bold d-block mb-2">Capital</label>
            <div class="form-grid mb-2">
              <input v-model="countryForm.capital_name" type="text" class="form-control" placeholder="Capital name" />
              <input v-model="countryForm.capital_lat" type="number" step="any" class="form-control" placeholder="Latitude" />
              <input v-model="countryForm.capital_lng" type="number" step="any" class="form-control" placeholder="Longitude" />
            </div>
            <div class="d-flex flex-wrap gap-3">
              <label v-for="attr in CAPITAL_ATTR_KEYS" :key="attr" class="form-check-label d-flex align-items-center gap-1">
                <input v-model="countryForm.capital_attributes[attr]" type="checkbox" class="form-check-input mt-0" />
                {{ attr }}
              </label>
            </div>
          </div>

          <div class="p-3 bg-light rounded">
            <label class="fw-bold d-block mb-2">Currency</label>
            <div class="form-grid">
              <input v-model="countryForm.currency_code" type="text" maxlength="3" class="form-control" placeholder="Code (EUR)" />
              <input v-model="countryForm.currency_name" type="text" class="form-control" placeholder="Name (Euro)" />
              <input v-model="countryForm.currency_symbol" type="text" maxlength="10" class="form-control" placeholder="Symbol (€)" />
            </div>
          </div>

          <div>
            <label class="fw-bold d-block mb-1">Memberships</label>
            <div class="d-flex flex-wrap gap-3">
              <label v-for="m in MEMBERSHIP_KEYS" :key="m" class="form-check-label d-flex align-items-center gap-1">
                <input v-model="countryForm.memberships[m]" type="checkbox" class="form-check-input mt-0" />
                {{ m }}
              </label>
            </div>
          </div>

          <div v-for="f in TEXTAREA_FIELDS" :key="f.key">
            <label class="fw-bold">{{ f.label }}</label>
            <textarea v-model="countryForm[f.key]" rows="2" class="form-control"></textarea>
          </div>

          <div class="d-flex gap-2">
            <button type="submit" class="button-primary button-small">{{ isAddModalOpen ? 'Create' : 'Save' }}</button>
            <button type="button" class="button-secondary button-small" @click="openModal(null)">Cancel</button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="countryToDelete" class="modal-overlay" @click.self="openModal(null)">
      <div class="modal-box card">
        <h2 class="card-title">Delete country: {{ countryToDelete.name }}</h2>
        <p class="text-small">
          Are you sure you want to delete <strong>{{ countryToDelete.name }}</strong> ({{ countryToDelete.iso2 }})?
        </p>
        <FormError :message="errorMessage" :details="errorDetails" />
        <div class="d-flex gap-2">
          <button type="button" class="button-secondary button-small btn-danger" @click="deleteCountry">Confirm delete</button>
          <button type="button" class="button-secondary button-small" @click="openModal(null)">Cancel</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.form-control,
.form-select {
  border: var(--border);
  border-radius: var(--radius-small);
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
  max-width: 720px;
  max-height: calc(100vh - 32px);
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

  .filters-form .form-select {
    width: 100% !important;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
