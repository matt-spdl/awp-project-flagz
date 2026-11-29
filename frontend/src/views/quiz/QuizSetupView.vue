<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { request } from '../../utils/request.js'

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

function toggleContinent(continentName) {
  if (selectedContinents.value.includes(continentName)) {
    selectedContinents.value = selectedContinents.value.filter((name) => name !== continentName)
  } else {
    selectedContinents.value.push(continentName)
  }
}

// Number of countries the questions will be taken from.
// A few countries are in two continents (Russia, Turkey...), so it can be slightly too high
// when Europe and Asia are both included.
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
  if (isLoadingContinents.value) return '…'
  // The continents could not be loaded: we don't know the number of countries
  if (continents.value.length === 0) return '—'
  return poolSize.value
})

// The API refuses a quiz with more questions than countries, so we warn the user before
const notEnoughCountries = computed(() => {
  return continents.value.length > 0 && poolSize.value < questions.value
})

async function startQuiz() {
  if (isStarting.value || notEnoughCountries.value) return

  isStarting.value = true

  // No continent selected means the whole world: we just don't send the field
  const body = {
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
  <div id="quiz-setup">
    <div id="quiz-setup-content">
      <section id="header">
        <h1>New quiz</h1>
        <p id="subtitle">Guess the country from its flag.</p>
      </section>

      <div id="setup-layout">
        <div id="steps-column">
          <section id="continents" class="step-card">
            <div class="step-header">
              <span class="step-badge badge-orange">01</span>
              <h2>Continents</h2>
            </div>

            <p v-if="isLoadingContinents" class="step-note">Loading…</p>

            <template v-else>
              <div class="all-continents-row">
                <button
                  type="button"
                  class="continent-btn"
                  :class="{ active: selectedContinents.length === 0 }"
                  @click="selectedContinents = []"
                >
                  Whole world
                </button>
              </div>

              <div id="continent-selection">
                <button
                  v-for="continent in continents"
                  :key="continent.name"
                  type="button"
                  class="continent-btn"
                  :class="{ active: selectedContinents.includes(continent.name) }"
                  @click="toggleContinent(continent.name)"
                >
                  {{ continent.name }}
                  <span class="country-count">{{ continent.country_count }}</span>
                </button>
              </div>
            </template>
          </section>

          <section id="questions" class="step-card">
            <div class="step-header">
              <span class="step-badge badge-blue">02</span>
              <h2>Number of questions</h2>
            </div>

            <div id="question-selection">
              <button
                v-for="count in [5, 10, 20, 30]"
                :key="count"
                type="button"
                class="question-btn"
                :class="{ active: questions === count }"
                @click="questions = count"
              >
                {{ count }}
              </button>
            </div>
          </section>

          <section id="mode" class="step-card">
            <div class="step-header">
              <span class="step-badge badge-green">03</span>
              <h2>Countries</h2>
            </div>

            <div id="mode-selection">
              <button
                type="button"
                class="mode-btn"
                :class="{ active: focusUndiscovered }"
                @click="focusUndiscovered = true"
              >
                <span class="mode-title">New countries first</span>
                <span class="mode-desc">Countries you haven't found yet come up first.</span>
              </button>
              <button
                type="button"
                class="mode-btn"
                :class="{ active: !focusUndiscovered }"
                @click="focusUndiscovered = false"
              >
                <span class="mode-title">All countries</span>
                <span class="mode-desc">Any country can come up.</span>
              </button>
            </div>
          </section>
        </div>

        <aside id="summary">
          <div>
            <h2>Summary</h2>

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
              class="btn-solid full-width"
              :disabled="isStarting || notEnoughCountries"
              @click="startQuiz"
            >
              {{ isStarting ? 'Creating…' : 'Start quiz' }}
            </button>
            <p v-if="notEnoughCountries" class="step-error" role="alert">
              Only {{ poolSize }} countries here. Pick fewer questions or more continents.
            </p>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
#quiz-setup {
  min-height: 100vh;
  background-color: #f7f7f5;
}

#quiz-setup-content {
  width: 100%;
  max-width: 1200px;
  box-sizing: border-box;
  margin: 0 auto;
  padding: 32px 24px;
}

#header {
  margin-bottom: 32px;
}

#header h1 {
  font-weight: 800;
  font-size: 2.2rem;
  color: #111827;
  margin: 0 0 8px 0;
  letter-spacing: -1px;
}

#subtitle {
  color: #666;
  font-size: 1.05rem;
  margin: 0;
}

#setup-layout {
  display: flex;
  gap: 28px;
  align-items: stretch;
}

#steps-column {
  flex: 2;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.step-card {
  background-color: #ffffff;
  border: 2px solid #111827;
  border-radius: 16px;
  padding: 28px;
  box-shadow: 3px 3px 0 #111827;
}

.step-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.step-header h2 {
  font-size: 1.35rem;
  font-weight: 800;
  color: #111827;
  margin: 0;
}

.step-badge {
  font-size: 0.8rem;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 20px;
  color: #111827;
}

.badge-orange {
  background-color: #fed7aa;
}

.badge-blue {
  background-color: #dbeafe;
}

.badge-green {
  background-color: #bbf7d0;
}

#mode-selection {
  display: flex;
  gap: 14px;
}

.mode-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px;
  text-align: left;
  border-radius: 12px;
  border: 2px solid #e5e0d8;
  background-color: #f8f5ef;
  cursor: pointer;
  transition: all 0.15s ease;
}

.mode-btn.active {
  border-color: #6d28d9;
  background-color: #e7deff;
}

.mode-title {
  font-size: 1rem;
  font-weight: 700;
  color: #111827;
}

.mode-desc {
  font-size: 0.85rem;
  color: #666;
}

.step-note {
  color: #777;
  font-size: 0.85rem;
  margin: 16px 0 0 0;
}

.step-error {
  color: #b91c1c;
  font-size: 0.85rem;
  font-weight: 600;
  margin: 12px 0 0 0;
}

.all-continents-row {
  margin-bottom: 12px;
}

#continent-selection {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.country-count {
  margin-left: 6px;
  padding: 1px 7px;
  border-radius: 10px;
  background-color: #ffffff;
  font-size: 0.75rem;
  font-weight: 700;
  color: #666;
}

.btn-solid:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.continent-btn {
  padding: 8px 16px;
  border-radius: 10px;
  border: 2px solid #e5e0d8;
  background-color: #f8f5ef;
  font-size: 0.9rem;
  font-weight: 600;
  color: #333;
  cursor: pointer;
  transition: all 0.15s ease;
}

.continent-btn.active {
  border-color: #6d28d9;
  background-color: #e7deff;
  color: #111827;
}

#question-selection {
  display: flex;
  gap: 14px;
}

.question-btn {
  flex: 1;
  padding: 16px;
  border-radius: 12px;
  border: 2px solid #e5e0d8;
  background-color: #f8f5ef;
  font-size: 1.05rem;
  font-weight: 700;
  color: #111827;
  cursor: pointer;
  transition: all 0.15s ease;
}

.question-btn.active {
  border-color: #6d28d9;
  background-color: #e7deff;
  color: #111827;
}

#summary {
  flex: 1;
  background-color: #e7deff;
  border: 2px solid #111827;
  border-radius: 16px;
  padding: 28px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: 3px 3px 0 #111827;
}

#summary h2 {
  font-size: 1.35rem;
  font-weight: 800;
  color: #111827;
  line-height: 1.1;
  margin: 0 0 28px 0;
  letter-spacing: -0.5px;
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
}

.summary-label {
  color: #666;
  font-weight: 500;
}

.summary-value {
  color: #111827;
  font-weight: 700;
  text-align: right;
}

.summary-footer {
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #d0c2f2;
}

.btn-solid {
  background-color: #6d28d9;
  color: #ffffff;
  font-weight: 700;
  font-size: 1rem;
  padding: 14px 24px;
  border: 2px solid #111827;
  border-radius: 12px;
  box-shadow: 3px 3px 0 #111827;
  cursor: pointer;
  transition:
    transform 0.1s,
    box-shadow 0.1s;
}

.btn-solid:active {
  transform: translateY(4px);
  box-shadow: 0 0 0 #111827;
}

.full-width {
  width: 100%;
}

@media (max-width: 768px) {
  #setup-layout {
    flex-direction: column;
  }

  #summary {
    flex: auto;
  }

  #header h1 {
    font-size: clamp(1.8rem, 8vw, 2.2rem);
  }

  #question-selection {
    flex-wrap: wrap;
  }

  #mode-selection {
    flex-direction: column;
  }
}
</style>
