<script setup>
import { computed, ref, onMounted } from 'vue'
import { request } from '../utils/request.js'
import CountryCard from '../components/CountryCard.vue'
import PageHeader from '../components/PageHeader.vue'

const countries = ref([])
const meta = ref({})
const currentPage = ref(1)
const loading = ref(true)
const LIMIT = 8
const searchQuery = ref('')
const appliedSearchQuery =ref('')
const continents = ['Africa', 'Asia', 'Europe', 'North America', 'Oceania', 'South America']
const selectedContinent = ref('')

const filteredCountries = computed(() => {
  const query = appliedSearchQuery.value.toLowerCase()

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

async function fetchCountries(page = 1) {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page,
      limit: LIMIT,
    })

    const query = searchQuery.value.trim()
    if(query){
      params.set('q',query)
    }

    if (selectedContinent.value){
      params.set('continent',selectedContinent.value)
    }

    const result = await request(`/countries/all`)
    countries.value = result.data
    meta.value = {
      total: result.data.length,
      totalPages : 1,
    }

  } catch (error) {
    console.error('Error loading countries:', error)
  } finally {
    loading.value = false
  }
}

function searchCountries() {
  appliedSearchQuery.value = searchQuery.value.trim().toLowerCase()
  currentPage.value = 1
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

onMounted(() => {
  fetchCountries(currentPage.value)
})
</script>

<template>
  <div class="container">
      <PageHeader
        title="A whole world to get to know."
        subtitle="Find a flag, meet a country, collect knowledge!"
      >
        <div class="discoveries-card">
          <div class="discovery-info">
            <span class="discovery-label">YOUR DISCOVERIES</span>
            <span class="discovery-score">/{{ meta.total }}</span>
          </div>
        </div>
      </PageHeader>
      <form class="search-bar" @submit.prevent="searchCountries">
          <input
            v-model="searchQuery"
            type="search"
            class="form-control"
            placeholder="Search countries..."
          />
          <button
            type="submit"
            class="btn-outline theme-secondary continent-button search-submit-button"
            :disabled="loading"
          >
          Search
          </button>
      </form>
      <div class="continent-filter">
        <button
          type="button"
          class="btn-outline theme-secondary continent-button"
          :class="{ 'is-active': !selectedContinent }"
          @click="selectedContinent = ''; searchCountries()">
          All
        </button>
        <button
          v-for="continent in continents"
          :key="continent"
          class="btn-outline theme-secondary continent-button"
          :class="{ 'is-active': selectedContinent === continent }"
          @click="selectedContinent = continent; searchCountries()">
        {{ continent }}
        </button>
      </div>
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
        class="btn-page">
        ← Previous
    </button>

    <span class="page-info">Page {{ currentPage }} / {{ totalPages }}</span>

    <button 
        @click="nextPage" 
        :disabled="currentPage >= totalPages"
        class="btn-page">
        Next →
    </button>
  </div>
</template>

<style scoped>

.discoveries-card {
  background-color: #d9f99d; 
  border: 2px solid #111827;
  border-radius: 16px;
  padding: 14px 20px;
  box-shadow: 3px 3px 0px #111827;
  min-width: 160px;
}

.discovery-label {
  font-size: 0.7rem;
  font-weight: 700;
  color: #111827;
  display: block;
  margin-bottom: 2px;
}

.discovery-score {
  font-size: 1.4rem;
  font-weight: 800;
  color: #111827;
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

.btn-page {
  background-color: #ffffff;
  border: 2px solid #111827;
  border-radius: 12px;
  padding: 10px 20px;
  font-weight: 700;
  color: #111827;
  box-shadow: 3px 3px 0px #111827;
  cursor: pointer;
  transition: all 0.1s ease;
}

.btn-page:hover:not(:disabled) {
  background-color: #f3f4f6;
  transform: translate(-1px, -1px);
  box-shadow: 4px 4px 0px #111827;
}

.btn-page:active:not(:disabled) {
  transform: translate(2px, 2px);
  box-shadow: 1px 1px 0px #111827;
}

.btn-page:disabled {
  background-color: #e5e7eb;
  color: #9ca3af;
  border-color: #9ca3af;
  box-shadow: none;
  cursor: not-allowed;
  transform: none;
}

.page-info {
  font-weight: 800;
  color: #111827;
  font-size: 1rem;
}

.search-bar {
  border : 2px solid #111827;
  border-radius : 12px;
  box-shadow : 3px 3px 0px #111827;
  outline : #c4b5fd;
  margin-bottom : 24px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
}

.search-bar .form-control {
  flex: 1;
  min-width: 0;
  padding: 14px 18px;
}

.search-bar .search-submit-button {
  background-color: #6d28d9;
  color : #ffffff;
  padding: 7px 14px;
  font-size: 0.9rem;
}

.search-bar .search-submit-button:hover:not(:disabled){
  background-color: #5b21b6;
}

.continent-filter {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 28px;
}

.continent-button {
  border: 2px solid #111827;
  border-radius: 12px;
  padding: 10px 16px;
  background-color: #ffffff;
  color: #111827;
  font: inherit;
  font-weight: 700;
  box-shadow: 3px 3px 0 #111827;
  cursor: pointer;
  transition: transform 0.1s ease, box-shadow 0.1s ease;
}

.continent-button:hover {
  transform: translate(-1px, -1px);
  box-shadow: 4px 4px 0 #111827;
}

.continent-button:focus-visible {
  outline: 3px solid #c4b5fd;
  outline-offset: 2px;
}

.continent-button.is-active {
  background-color: #d9f99d;
}
</style>
