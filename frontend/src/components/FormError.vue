<script setup>
defineProps({
  message: {
    type: String,
    default: '',
  },
  details: {
    type: Array,
    default: () => [],
  },
})
</script>

<template>
  <div v-if="message || details.length" role="alert">
    <p v-if="message">{{ message }}</p>
    <ul v-if="details.length">
      <li v-for="(detail, index) in details" :key="`${detail.field}-${index}`">
        <span v-if="detail.field">{{ detail.field }}: </span>{{ detail.message }}
      </li>
    </ul>
  </div>
</template>
