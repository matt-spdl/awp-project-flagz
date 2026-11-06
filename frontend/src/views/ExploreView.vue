<script setup>
import { ref, onMounted } from 'vue'
import { request } from '../utils/request.js'
import CountryCard from '../components/CountryCard.vue'

const countries = ref([])
const loading = ref(true)

onMounted(async () => {
  try {
    const result = await request('/countries')
    console.log("Contenu exact reçu de l'API :", result)
    

    countries.value = result
  } catch (error) {
    console.error('Erreur de chargement des pays :', error)
  } finally {
    loading.value = false
  }
})
</script>

<template>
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
                        <span class="discovery-score">Pays découverts/250</span>
                    </div>
                </div>
            </div>
        </header>

        <div v-if="loading" class="loading">
            Loading countries list...
        </div>

        <div v-else class="countries-grid">
            <CountryCard 
                v-for="country in countries" 
                v-if="countries.length > 0"
                :key="country.id" 
                :country="country" 
            />
            <div v-else class="empty-state">
                <p>No countries available.</p>
            </div>
        </div>
    </div>
</template>



<style scoped>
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
</style>
