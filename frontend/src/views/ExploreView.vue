<script setup>
import { ref, onMounted } from 'vue'
import { request } from '../utils/request.js'
import CountryCard from '../components/CountryCard.vue'


const countries = ref([])
const meta = ref({})
const currentPage = ref(1)
const loading = ref(true)
const LIMIT = 8
const searchQuery = ref('')
const continents = ['Africa', 'Asia', 'Europe', 'North America', 'Oceania', 'South America']
const selectedContinent = ref('')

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

    const result = await request(`/countries?${params}`)
    meta.value = result.meta
    countries.value = result.data

  } catch (error) {
    console.error('Error loading countries:', error)
  } finally {
    loading.value = false
  }
}

function searchCountries() {
  currentPage.value = 1
  fetchCountries(currentPage.value)
}

function nextPage() {
  if (currentPage.value < meta.value.totalPages) {
    currentPage.value++
    fetchCountries(currentPage.value)
  }
}
function prevPage() {
  if (currentPage.value > 1) {
    currentPage.value--
    fetchCountries(currentPage.value)
  }
}

onMounted(() => {
  fetchCountries(currentPage.value)
})
</script>

<template>
  <div class="explore-view">
  <div class="explore-page">
      <header class="explore-header">
          <div class="header-content">
              <div class="header-text">
                  <span class="subtitle">THE COUNTRY ATLAS</span>
                  <h1>A whole world to get to know.</h1>
                  <p>Find a flag, meet a country, collect knowledge!</p>
              </div>
              <div class="discoveries-card">
                  <div class="discovery-info">
                      <span class="discovery-label">YOUR DISCOVERIES</span>
                      <span class="discovery-score">/{{ meta.total }}</span>
                  </div>
              </div>
          </div>
      </header>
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
        <div v-if="countries.length > 0" class="countries-grid">
          <CountryCard 
            v-for="country in countries"
            :key="country.id"
            :country="country"/>
        </div>
        <div v-else class="empty-state">
            <p>No countries available.</p>
        </div>
      </div>
  </div>
  <div class="pagination-controls" v-if="meta.totalPages > 1">
    <button 
        @click="prevPage" 
        :disabled="currentPage <= 1"
        class="btn-page">
        ← Previous
    </button>

    <span class="page-info">Page {{ currentPage }} / {{ meta.totalPages }}</span>

    <button 
        @click="nextPage" 
        :disabled="currentPage >= meta.totalPages"
        class="btn-page">
        Next →
    </button>
  </div>
  </div>
</template>



<style scoped>
.explore-view {
  min-height: 100vh;
  background-color: #f7f7f5;
}

.explore-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px;
}

.explore-header {
  margin-bottom: 40px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
}

.subtitle {
  font-size: 0.75rem;
  font-weight: 700;
  color: #6d28d9;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.header-text h1 {
  font-size: 2.2rem;
  font-weight: 800;
  color: #111827;
  margin: 8px 0 12px 0;
  line-height: 1.2;
}

.header-text p {
  color: #4b5563;
  font-size: 0.95rem;
}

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
