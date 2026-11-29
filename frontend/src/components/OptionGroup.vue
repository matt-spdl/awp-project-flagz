<script setup>
// A group of buttons to pick one value, or several values with "multiple".
const props = defineProps({
  // [{ value: 'Europe', label: 'Europe', count: 55, description: 'Optional text under the label' }]
  options: { type: Array, required: true },
  multiple: { type: Boolean, default: false },
  // Only with "multiple": a button on its own line that clears the selection
  // (nothing selected means everything, like "Whole world")
  allLabel: { type: String, default: '' },
  // "small": compact buttons that wrap on several lines
  // "large": bigger buttons that share the whole width
  size: { type: String, default: 'small' },
})

// One value, or a list of values when "multiple" is true
const selected = defineModel({ required: true })

function isSelected(value) {
  if (props.multiple) {
    return selected.value.includes(value)
  }
  return selected.value === value
}

// When a button is clicked, update the selected value(s)
function choose(value) {
  // If "multiple" is false we just set the selected value to the clicked value
  if (!props.multiple) {
    selected.value = value
    return
  }

  if (selected.value.includes(value)) {
    // If the value is already selected we remove it from the list of selected values
    selected.value = selected.value.filter((item) => item !== value)
  } else {
    // If the value is not selected we add it to the list of selected values
    selected.value = [...selected.value, value]
  }
}
</script>

<template>
  <div>
    <div v-if="multiple && allLabel" class="option-all-row">
      <button
        type="button"
        class="option clickable"
        :class="{ active: selected.length === 0 }"
        :aria-pressed="selected.length === 0"
        @click="selected = []"
      >
        {{ allLabel }}
      </button>
    </div>

    <div class="option-group" :class="`option-group-${size}`">
      <button
        v-for="option in options"
        :key="String(option.value)"
        type="button"
        class="option clickable"
        :class="{ active: isSelected(option.value), 'option-detailed': option.description }"
        :aria-pressed="isSelected(option.value)"
        @click="choose(option.value)"
      >
        <span class="option-label">
          {{ option.label }}
          <span v-if="option.count !== undefined" class="option-count">{{ option.count }}</span>
        </span>
        <span v-if="option.description" class="text-small">{{ option.description }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.option-all-row {
  margin-bottom: 12px;
}

.option-group {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.option {
  padding: 8px 16px;
  border-radius: var(--radius-small);
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-ink);
  background-color: var(--color-soft);
}

.option.active {
  background-color: var(--primary-bg-subtle);
}

.option-count {
  padding-left: 6px;
  font-size: var(--font-size-h7);
  color: var(--color-muted);
}

.option-group-large {
  gap: 14px;
}

.option-group-large .option {
  flex: 1 1 60px;
  padding: 16px;
  border-radius: 12px;
  font-size: 1.05rem;
  font-weight: 700;
}

.option-group .option-detailed {
  flex: 1 1 220px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: left;
  font-size: 1rem;
}
</style>
