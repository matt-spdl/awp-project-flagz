<script setup>
defineProps({
  country: {
    type: Object,
    required: true
  }
})
</script>

<template>     
  <RouterLink
    :to="'/countries/' + country.id"
    class="country-card clickable"
  >
    <div class="flag-container">
      <img :src="country.flag_url_svg" :alt="country.name" class="flag-img" />
    </div>

    <div class="card-body">
      <h3 class="country-name">{{ country.name }}</h3>
      <p class="country-info">
        {{ country.capitals?.[0]?.name || 'N/A' }} · {{ country.region }}
      </p>
        <span
          class="status-badge"
          :class="country.mastered ? 'discovered' : 'new'"
          >
            {{ country.mastered ? 'Discovered' : 'New Country' }}
      </span>
  </div>
 </RouterLink>
</template>

<style scoped>
.country-card {
  width: 100%;
  height: 100%;
  padding: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 2px solid #111827;
  border-radius: 16px;
  color: inherit;
  text-decoration: none;
}

.country-card:hover {
  transform: translateY(-4px);
}

.flag-container {
  width: 100%;
  height: 155px;
  margin: 0;
  overflow: hidden;
  background-color: #dceefa;
}

.flag-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 14px;
}

.country-name {
  font-size: 1.25rem;
  font-weight: 800;
  color: #111827;
  margin: 0 0 4px 0;
}

.country-info {
  font-size: 0.85rem;
  color: #6b7280;
  margin: 0 0 10px 0;
}

.status-badge.discovered {
  color: #15803d;
}

.status-badge.new {
  color: #7047EB;
}


.card-body{
  flex: 1;
  padding: 14px 16px 16px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-badge.discovered:before {
    content: '✓';
  display: inline-grid;
  place-items: center;
  width: 14px;
  height: 14px;
  border: 1px solid currentColor;
  border-radius: 50%;
  font-size: 9px;
}
</style>