<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { request } from '../../utils/request.js'
import PageHeader from '../../components/PageHeader.vue'
import OptionGroup from '../../components/OptionGroup.vue'

const router = useRouter()
const toast = useToast()

const continents = ref([])
const isLoadingContinents = ref(true)

const selectedContinents = ref([])
const questions = ref(10)

// true = the countries the user has not found yet come first
const focusUndiscovered = ref(true)
const isStarting = ref(false)

async function loadContinents() {
  try {
    const { data } = await request('/countries/geography')
    continents.value = data.continents
  } catch (error) {
    toast.error(`Could not load the continents: ${error.message}`)
  } finally {
    isLoadingContinents.value = false
  }
}

onMounted(loadContinents)

// Choices given to the OptionGroup components
const continentOptions = computed(() => {
  return continents.value.map((continent) => ({
    value: continent.name,
    label: continent.name,
    count: continent.country_count,
  }))
})

const questionOptions = [
  { value: 5, label: '5' },
  { value: 10, label: '10' },
  { value: 20, label: '20' },
  { value: 30, label: '30' },
]

const modeOptions = [
  {
    value: true,
    label: 'New countries first',
    description: "Countries you haven't found yet come up first.",
  },
  { value: false, label: 'All countries', description: 'Any country can come up.' },
]

const poolSize = computed(() => {
  let total = 0

  for (const continent of continents.value) {
    const isIncluded =
      selectedContinents.value.length === 0 || selectedContinents.value.includes(continent.name)

    if (isIncluded) {
      total += continent.country_count
    }
  }

  return total
})

const poolText = computed(() => {
  if (isLoadingContinents.value) return '...'
  // If the continents could not be loaded: we don't know the number of countries
  if (continents.value.length === 0) return 'X'
  return poolSize.value
})

const notEnoughCountries = computed(() => {
  return continents.value.length > 0 && poolSize.value < questions.value
})

async function startQuiz() {
  if (isStarting.value || notEnoughCountries.value) return

  isStarting.value = true

  const body = {
    // No continent selected means the all world, we don't need to send the field
    question_count: questions.value,
    focus_undiscovered: focusUndiscovered.value,
  }
  if (selectedContinents.value.length > 0) {
    body.continents = selectedContinents.value
  }

  try {
    const { data } = await request('/quizzes', { method: 'POST', body })
    router.push(`/quiz/${data.id}/question/1`)
  } catch (error) {
    toast.error(error.message)
  } finally {
    isStarting.value = false
  }
}

const destinationText = computed(() => {
  if (selectedContinents.value.length === 0) return 'Whole world'
  return selectedContinents.value.join(', ')
})

const estimatedTime = computed(() => {
  const minutes = Math.max(1, Math.round(questions.value * 0.3))
  return `About ${minutes} min`
})
</script>

<template>
  <div class="container">
    <PageHeader title="New quiz" subtitle="Guess the country from its flag." />

    <div id="setup-layout">
      <div id="steps-column">
        <section id="continents" class="card">
          <div class="step-header">
            <span class="step-badge">1</span>
            <h2 class="card-title">Continents</h2>
          </div>

          <p v-if="isLoadingContinents" class="text-small">Loading...</p>

          <OptionGroup
            v-else
            v-model="selectedContinents"
            :options="continentOptions"
            multiple
            all-label="Whole world"
          />
        </section>

        <section id="questions" class="card">
          <div class="step-header">
            <span class="step-badge">2</span>
            <h2 class="card-title">Number of questions</h2>
          </div>

          <OptionGroup v-model="questions" :options="questionOptions" size="large" />
        </section>

        <section id="mode" class="card">
          <div class="step-header">
            <span class="step-badge">3</span>
            <h2 class="card-title">Countries</h2>
          </div>

          <OptionGroup v-model="focusUndiscovered" :options="modeOptions" size="large" />
        </section>
      </div>

      <aside id="summary" class="card">
        <div>
          <h2 class="card-title summary-title">Summary</h2>

          <div class="summary-list">
            <div class="summary-row">
              <span class="summary-label">Continents</span>
              <span class="summary-value">{{ destinationText }}</span>
            </div>
            <div class="summary-row">
              <span class="summary-label">Countries</span>
              <span class="summary-value">{{ poolText }}</span>
            </div>
            <div class="summary-row">
              <span class="summary-label">Questions</span>
              <span class="summary-value">{{ questions }}</span>
            </div>
            <div class="summary-row">
              <span class="summary-label">Time</span>
              <span class="summary-value">{{ estimatedTime }}</span>
            </div>
          </div>
        </div>

        <div class="summary-footer">
          <button
            type="button"
            class="start-btn clickable"
            :disabled="isStarting || notEnoughCountries"
            @click="startQuiz"
          >
            {{ isStarting ? 'Creating…' : 'Start quiz' }}
          </button>
          <p v-if="notEnoughCountries" class="text-error" role="alert">
            Only {{ poolSize }} countries here. Pick fewer questions or more continents.
          </p>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
#setup-layout {
  display: flex;
  gap: 24px;
  align-items: stretch;
}

#steps-column {
  flex: 2;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.step-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.step-header .card-title {
  margin: 0;
}

.step-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 100px;
  font-weight: 800;
  color: var(--accent-contrast);
}

#continents .step-badge {
  background-color: var(--accent-bg);
}

#questions .step-badge {
  background-color: #ffb78e;
}

#mode .step-badge {
  background-color: #6bbbf3;
}

#summary {
  --card-background: var(--primary-bg-subtle);
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.summary-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  gap: 24px;
}

.summary-label {
  color: var(--color-muted);
  font-weight: 500;
}

.summary-value {
  font-weight: 700;
  text-align: right;
  color: var(--color-ink);
}

.summary-footer {
  margin-top: 48px;
}

.summary-footer .text-error {
  margin: 12px 0 0 0;
}

.start-btn {
  width: 100%;
  padding: 14px 24px;
  font-size: 1rem;
  font-weight: 700;
  color: var(--primary-contrast);
  background-color: var(--primary-base);
  border-radius: 12px;
}

@media (max-width: 768px) {
  #setup-layout {
    flex-direction: column;
  }

  #summary {
    flex: auto;
  }
}
</style>
