<script setup>
import { computed, ref, onMounted, watch } from 'vue'
import { request } from '../utils/request.js'
import CountryCard from '../components/CountryCard.vue'
import PageHeader from '../components/PageHeader.vue'
import OptionGroup from '../components/OptionGroup.vue'

const countries = ref([])
const totalCountries = computed(() => countries.value.length)
const currentPage = ref(1)
const loading = ref(true)
const LIMIT = 8
const searchQuery = ref('')
const continents = ref([])
const continentOptions = computed(() => [
  { value: '', label: 'All' },
  ...continents.value.map(continent => ({
    value: continent.name,
    label: continent.name,
    count: continent.country_count,
  })),
])
const selectedContinent = ref('')
watch([selectedContinent, searchQuery], () => {
  currentPage.value = 1
})

const masteredCount = computed(() => 
  countries.value.filter(country => country.mastered).length)

const progressPercent = computed(() =>
  totalCountries.value
  ? Math.round((masteredCount.value / totalCountries.value) * 100)
  : 0,
)

const filteredCountries = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return countries.value.filter(country => {
    const matchesSearch = 
      !query ||
      [country.name, country.official_name, country.iso2].some(value => value?.toLowerCase().includes(query))
    
    const matchesContinent = 
      !selectedContinent.value ||
      (country.continents ?? []).includes(selectedContinent.value)
    
    return matchesSearch && matchesContinent  
  })
})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredCountries.value.length / LIMIT)),
)

const paginatedCountries = computed(() => {
  const start = (currentPage.value - 1) * LIMIT
  return filteredCountries.value.slice(start, start + LIMIT)
})

async function fetchCountries() {
  loading.value = true
  try{
    const result = await request('/countries/all')
    countries.value = result.data
  } catch(error){
    console.error('Error loading countries: ',error)
  }finally{
    loading.value = false
  }
}

function nextPage() {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}
function prevPage() {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

async function fetchContinents() {
  try {
    const result = await request('/countries/geography')
    continents.value = result.data.continents
  } catch (error) {
    console.error('Error loading continents:', error)
  }
}

onMounted(() => {
  fetchCountries()
  fetchContinents()
})
</script>

<template>
  <div class="container">
      <PageHeader
        title="A whole world to get to know."
        subtitle="Find a flag, meet a country, collect knowledge!"
      >
      </PageHeader>
      <section class="card explore-controls">
        <div class="discoveries-progress">
          <div class="discovery-info">
            <span class="discovery-label">YOUR DISCOVERIES</span>
            <span class="discovery-score">
              {{ masteredCount }} / {{ totalCountries }}
            </span>
          </div>
          <div
            class="progress-track"
            role="progressbar"
            :aria-valuenow="masteredCount"
            aria-valuemin="0"
            :aria-valuemax="totalCountries"
            :aria-label="`${masteredCount} countries discovered out of ${totalCountries}`"
          >
            <div
              class="progress-fill"
              :style="{ width: `${progressPercent}%` }"
            ></div>
          </div>
        </div>
        <input
          v-model="searchQuery"
          type="search"
          class="explore-search-input"
          placeholder="Search by country name, official name or ISO2 code..."
        />
        <OptionGroup
          v-model="selectedContinent"
          :options="continentOptions"
        />
      </section>
      <div v-if="loading" class="loading">
          Loading countries list...
      </div>

      <div v-else>
        <div v-if="paginatedCountries.length > 0" class="countries-grid">
          <CountryCard 
            v-for="country in paginatedCountries"
            :key="country.id"
            :country="country"/>
        </div>
        <div v-else class="empty-state">
            <p>No countries available.</p>
        </div>
      </div>
  </div>
  <div class="pagination-controls" v-if="totalPages > 1">
    <button 
        @click="prevPage" 
        :disabled="currentPage <= 1"
        class="button-secondary button-small">
        ← Previous
    </button>

    <span class="page-info">Page {{ currentPage }} / {{ totalPages }}</span>

    <button 
        @click="nextPage" 
        :disabled="currentPage >= totalPages"
        class="button-secondary button-small">
        Next →
    </button>
  </div>
</template>

<style scoped>

.explore-controls {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.discovery-info {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 6px;
}

.discovery-label {
  font-size: 0.7rem;
  font-weight: 700;
  color: #111827;
}

.discovery-score {
  font-size: 1.4rem;
  font-weight: 800;
  color: #111827;
}

.progress-track {
  width: 100%;
  height: 10px;
  margin-top: 8px;
  overflow: hidden;
  border: 2px solid #111827;
  border-radius: 999px;
  background-color: #ffffff;
}

.progress-fill {
  height: 100%;
  border-radius: inherit;
  background-color: #7047eb;
  transition: width 0.3s ease;
}

.countries-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 24px;
}

.pagination-controls {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-top: 40px;
  margin-bottom: 20px;
}

.page-info {
  font-weight: 800;
  color: #111827;
  font-size: 1rem;
}

.explore-search-input {
  width: 100%;
  min-width: 0;
  padding: 12px 16px;
  border: var(--border);
  border-radius: var(--radius-small);
  font: inherit;
  color: var(--color-ink);
  background-color: var(--color-surface);
  box-sizing: border-box;
}

.explore-search-input:focus {
  outline: 3px solid #c4b5fd;
  outline-offset: 2px;
}

</style>
