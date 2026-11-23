<script setup>
defineProps({
  country: {
    type: Object,
    required: true
  }
})
</script>

<template>
  <div class="country-card">
    <span class="continent-tag">{{ country.region }}</span>

    <div class="flag-container">
      <img :src="country.flag_url_svg" :alt="country.name" class="flag-img" />
    </div>

    <div class="card-body">
      <h3 class="country-name">{{ country.name }}</h3>
      <p class="country-info">Capital City : {{ country.capitals?.[0]?.name || 'N/A' }}</p>

      <div class="card-footer">
        <span class="status-badge new">
          New territory
        </span>
        
        <RouterLink
          :to="'/countries/' + country.id"
          class="explore-btn"
        >
          Explore
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.country-card {
  background: #ffffff;
  border: 2px solid #111827;
  border-radius: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: 4px 4px 0px #111827;
  transition: transform 0.2s;
  position: relative;
}

.country-card:hover {
  transform: translateY(-4px);
}

.continent-tag {
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #4b5563;
  margin-bottom: 12px;
  display: block;
}

.flag-container {
  width: 100%;
  height: 120px;
  border: 2px solid #111827;
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 16px;
  background-color: #f3f4f6;
}

.flag-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 8px;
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
  margin: 0 0 16px 0;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #f3f4f6;
  padding-top: 12px;
}

.status-badge {
  font-size: 0.75rem;
  font-weight: 600;
}

.status-badge.discovered {
  color: #15803d;
}

.status-badge.new {
  color: #7047EB;
}

.explore-btn {
  background-color: #7047EB;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.explore-btn:hover {
  background-color: #6d28d9;
}
</style>