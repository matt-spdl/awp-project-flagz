<script setup>
import { useRoute, useRouter } from 'vue-router'
import { computed, onMounted, ref } from 'vue'
import { request } from '../utils/request.js'

const route = useRoute()
const router = useRouter()
const country = ref(null)

const mapEmbedUrl = computed(() => {
  if (!country.value) return ''
  if (country.value.latitude == null || country.value.longitude == null) return ''

  const latitude = Number(country.value.latitude)
  const longitude = Number(country.value.longitude)
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return ''

  const bounds = [
    longitude - 2,
    latitude - 1,
    longitude + 2,
    latitude + 1,
  ].join(',')

  return `https://www.openstreetmap.org/export/embed.html?bbox=${bounds}&layer=mapnik&marker=${latitude},${longitude}`
})

function goBack(){
    if (window.history.state?.back){
        router.back()
    } else {
        router.push('/explore')
    }
}

onMounted(async () =>{
    try {
        const result = await request(`/countries/${route.params.id}`)
        country.value = result.data
    } catch(error){
        console.error('Error loading country:', error)
    }
})
</script>

<template>
  <div class="country-detail-view">
  <main class="country-detail-page">
    <template v-if="country">
        <button type="button" class="back-link" @click="goBack">
            ← Back
        </button>

        <header class="country-heading">
            <img
                v-if="country.flag_url_svg"
                :src="country.flag_url_svg"
                :alt="`Flag of ${country.name}`"
                class="country-flag"
            />
            <span v-else class="country-flag country-flag-fallback" aria-hidden="true">
                {{ country.flag_emoji || '🏳️' }}
            </span>

        <div>
            <p>{{ country.region || 'N/A' }} / {{ country.subregion || 'N/A' }}</p>
            <h1>{{ country.name }}</h1>
        </div>
        </header>

        <section class="location-panel">
            <h2>Pin it on the planet</h2>
            <iframe
                v-if="mapEmbedUrl"
                :src="mapEmbedUrl"
                title="Map showing the country location"
                class="country-map"
                loading="lazy"
            ></iframe>
            <p v-else class="map-unavailable">Location coordinates are unavailable.</p>
            <a 
                v-if="country.google_maps_url"
                :href="country.google_maps_url"
                target="_blank"
                rel="noopener noreferrer"
            >
            Open in Google Maps ↗
            </a>
        </section>
    </template>
    
    <p v-else>Loading country...</p>
  <section v-if="country" class="field-guide">
        <h2>The field guide</h2>
        <p><strong>Official name</strong>{{ country.official_name || 'N/A' }}</p>
        <p><strong>ISO code</strong>{{ country.iso2 || 'N/A' }}</p>
        <p><strong>Capital</strong> {{ country.capitals?.[0]?.name || 'N/A' }}</p>
        <p><strong>Population</strong> {{ country.population?.toLocaleString() || 'N/A' }}</p>
        <p>
            <strong>Languages</strong>
            {{ country.languages?.join(', ') || 'N/A' }}
        </p>
        <p>
            <strong>Currency</strong>
            {{ country.currencies?.map(currency => currency.name).join(', ') || 'N/A' }}
        </p>
        <p><strong>Time zone</strong> {{ country.timezones?.join(',') || 'N/A' }}</p>
        <p><strong>Area</strong> {{ country.area_km2?.toLocaleString() || 'N/A' }} km²</p>
        <p>
            <strong>Coastline</strong>
            {{ country.landlocked == null ? 'N/A' : country.landlocked ? 'Landlocked' : 'Has coastline' }}
        </p>
    </section>
    <section v-if="country" class="country-story">
        <h2>A little bit of geography</h2>
        <p>{{ country.description_short || 'No description available.' }}</p>

        <h3>The flag</h3>
        <p>{{ country.flag_description || 'No flag description available.' }}</p>
    </section>
    </main>
  </div>
</template>

<style scoped>
.country-detail-view {
    min-height: 100vh;
    background-color: #f7f7f5;
}

.country-detail-page{
    max-width: 1200px;
    margin: 0 auto;
    padding: 32px 24px;
    display: grid;
    grid-template-columns: minmax(0,1.3fr) minmax(280px, 1fr);
    grid-template-areas: 
        "back back"
        "heading heading"
        "location guide"
        "story story";
    gap: 24px;
}

.back-link{
    display: inline-block;
    color: #6d28d9;
    font-weight: 700;
    text-decoration: none;
    grid-area: back;
    margin-bottom: 0;
    background: transparent;
    border: 0;
    font: inherit;
    cursor: pointer;
    justify-self: start;
    align-self: start;
    width: max-content;
}

.country-heading{
    display: flex;
    align-items: center;
    gap: 20px;
    grid-area: heading;
}

.country-flag{
    width: 120px;
    height: 80px;
    padding: 8px;
    object-fit: contain;
    background: #ffffff;
    border: 2px solid #111827;
    border-radius: 12px;
}

.country-flag-fallback {
    display: grid;
    place-items: center;
    font-size: 2.5rem;
}

.country-heading p{
    margin: 0 0 4px;
    color: #6b7280;
    font-size: 0.8rem;
    font-weight: 700;
    text-transform: uppercase;
}

.country-heading h1{
    margin: 0;
    color: #111827;
    font-size: 2rem;
    font-weight: 800;
}

.field-guide {
    padding: 20px;
    background: #ffffff;
    border: 2px solid #111827;
    border-radius: 16px;
    box-shadow: 3px 3px 0 #111827;
    grid-area: guide;
    margin-top: 0;
}

.field-guide h2{
    margin: 0 0 12px;
    color: #111827;
    font-size: 1.2rem;
    font-weight: 800;
}

.field-guide p{
    display: grid;
    grid-template-columns: 120px 1fr;
    gap: 12px;
    margin: 0;
    padding: 10px 0;
    border-bottom: 1px solid #e5e7eb;
    color: #4b5563;
    font-size: 0.9rem;
}

.field-guide strong{
    color: #6b7280;
    font-size: 0.7rem;
    text-transform: uppercase;
}

.country-story{
    padding: 20px;
    background: #ffedd5;
    border: 2px solid #111827;
    border-radius: 16px;
    box-shadow: 3px 3px 0 #111827;
    grid-area: story;
    margin-top: 0;
}

.country-story h2, .country-story h3{
    color: #111827;
    font-weight: 800;
}

.country-story h2{
    margin: 0 0 12px;
    font-size: 1.2rem;
}

.country-story h3{
    margin: 20px 0 8px;
    font-size: 1rem;
}

.country-story p{
    margin: 0;
    color: #374151;
    line-height: 1.6;
}

.location-panel{
  padding: 20px;
  background: #ffffff;
  border: 2px solid #111827;
  border-radius: 16px;
  box-shadow: 3px 3px 0 #111827;
  grid-area: location;
  margin-top: 0; 
}

.location-panel h2{
    margin: 0 0 12px;
    color: #111827;
    font-size: 1.2rem;
    font-weight: 800;
}

.location-panel p{
    color: #4b5563;
}

.location-panel a{
    color: #6d28d9;
    font-weight: 700;
    text-decoration: none;
}

.country-map{
    display: block;
    width: 100%;
    height: 320px;
    border: 0;
    border-radius: 10px;
    margin: 12px 0;
}

@media (max-width: 768px) {
  .country-detail-page {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      "back"
      "heading"
      "location"
      "guide"
      "story";
    gap: 20px;
    padding: 24px 16px;
  }

  .country-heading {
    gap: 12px;
  }

  .country-heading > div {
    min-width: 0;
  }

  .country-flag {
    width: 96px;
    height: 64px;
    flex: 0 0 96px;
  }

  .country-heading h1 {
    font-size: clamp(1.5rem, 7vw, 2rem);
    overflow-wrap: anywhere;
  }

  .field-guide {
    padding: 16px;
  }

  .field-guide p {
    grid-template-columns: minmax(82px, 100px) minmax(0, 1fr);
    gap: 8px;
    overflow-wrap: anywhere;
  }

  .location-panel,
  .country-story {
    padding: 16px;
  }

  .country-map {
    height: clamp(220px, 65vw, 320px);
  }
}

</style>
