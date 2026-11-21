<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { request } from '../../utils/request.js'

const router = useRouter()

const selectedRegions = ref([])
const questions = ref(10)
const isStarting = ref(false)
const errorMessage = ref('')

const regions = ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania']

async function startQuiz() {
  if(isStarting.value) return

  isStarting.value = true
  errorMessage.value = ''

  try {
    const { data } = await request('/quizzes', {
      method: 'POST',
      body: {
        question_count: questions.value,
        ...(selectedRegions.value.length > 0 
          ? { regions: selectedRegions.value }
          : {}),
      },
    })

    router.push(`/quiz/${data.id}/question/1`)
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isStarting.value = false
  }
}

function toggleRegion(region) {
  if (selectedRegions.value.includes(region)) {
    selectedRegions.value = selectedRegions.value.filter((r) => r !== region)
  } else {
    selectedRegions.value.push(region)
  }
}

const destinationText = computed(() => {
  return selectedRegions.value.length === 0 ? 'All regions' : selectedRegions.value.join(', ')
})

const estimatedTime = computed(() => {
  const minutes = Math.max(1, Math.round(questions.value * 0.3))
  return `About ${minutes} minute${minutes > 1 ? 's' : ''}`
})
</script>

<template>
  <div id="quiz-setup">
    <div id="quiz-setup-content">
      <section id="header">
        <div>
          <p id="title-one">FLAG QUIZ / SETUP</p>
          <h1>Your world. Your rules.</h1>
          <p id="subtitle">See a flag. Name the country. Make the adventure your own.</p>
        </div>
      </section>

      <div id="setup-layout">
        <div id="steps-column">
          <section id="regions" class="step-card">
            <div class="step-header">
              <span class="step-badge badge-orange">01</span>
              <h2>Where are we going?</h2>
              <span class="optional-tag">OPTIONAL</span>
            </div>
            <p class="step-subtitle">
              No region selected? We'll explore the whole world. Or pick one or more below.
            </p>

            <div class="all-regions-row">
              <button
                type="button"
                class="region-btn"
                :class="{ active: selectedRegions.length === 0 }"
                @click="selectedRegions = []"
              >
                ✓ All regions &middot; Default 
              </button>
            </div>

            <div id="region-selection">
              <button
                v-for="region in regions"
                :key="region"
                type="button"
                class="region-btn"
                :class="{ active: selectedRegions.includes(region) }"
                @click="toggleRegion(region)"
              >
                {{ selectedRegions.includes(region) ? '✓' : '+' }} {{ region }}
              </button>
            </div>
          </section>

          <section id="questions" class="step-card">
            <div class="step-header">
              <span class="step-badge badge-blue">02</span>
              <h2>How far will you go?</h2>
              <span class="optional-tag">OPTIONAL</span>
            </div>

            <div id="question-selection">
              <button
                type="button"
                class="question-btn"
                :class="{ active: questions === 5 }"
                @click="questions = 5"
              >
                5
              </button>
              <button
                type="button"
                class="question-btn"
                :class="{ active: questions === 10 }"
                @click="questions = 10"
              >
                10 <span class="default-tag">DEFAULT</span>
              </button>
              <button
                type="button"
                class="question-btn"
                :class="{ active: questions === 20 }"
                @click="questions = 20"
              >
                20
              </button>
              <button
                type="button"
                class="question-btn"
                :class="{ active: questions === 30 }"
                @click="questions = 30"
              >
                30
              </button>
            </div>
            <p class="step-note">Skip this step for a quick 10-question adventure.</p>
          </section>
        </div>

        <aside id="boarding-pass">
          <div>
            <div class="pass-top">
              <span class="pass-pill">YOUR BOARDING PASS</span>
            </div>

            <h2>Next stop:<br />flag mastery.</h2>

            <div class="summary-list">
              <div class="summary-row">
                <span class="summary-label">Destination</span>
                <span class="summary-value">{{ destinationText }}</span>
              </div>
              <div class="summary-row">
                <span class="summary-label">Countries in the pool</span>
                <span class="summary-value">195</span>
              </div>
              <div class="summary-row">
                <span class="summary-label">Questions</span>
                <span class="summary-value">{{ questions }}</span>
              </div>
              <div class="summary-row">
                <span class="summary-label">Estimated time</span>
                <span class="summary-value">{{ estimatedTime }}</span>
              </div>
            </div>
          </div>

          <div class="pass-footer">
            <button
              type="button"
              class="btn-solid full-width"
              :disabled="isStarting"
              @click="startQuiz"
            >
              {{ isStarting ? 'Creating quiz…' : "Let's play! →" }}
            </button>
            <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
            <p class="pass-hint">Choose the country that matches each flag.</p>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>

#quiz-setup {
  min-height: 100vh;
  background-color: #fbf5e9;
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

#title-one {
  font-size: 12px;
  font-weight: 800;
  color: #6d28d9;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 1px;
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

.optional-tag {
  font-size: 0.75rem;
  font-weight: 700;
  color: #888;
  letter-spacing: 0.5px;
}

.step-subtitle {
  color: #666;
  font-size: 0.95rem;
  margin: -8px 0 16px 0;
}

.step-note {
  color: #777;
  font-size: 0.85rem;
  margin: 16px 0 0 0;
}

.all-regions-row {
  margin-bottom: 12px;
}

#region-selection {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.region-btn {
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

.region-btn.active {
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

.default-tag {
  font-size: 0.7rem;
  font-weight: 800;
  margin-left: 4px;
}

#boarding-pass {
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

.pass-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.pass-pill {
  background-color: #ffffff;
  border: 1.5px solid #111827;
  border-radius: 20px;
  padding: 4px 12px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.5px;
}

.pass-icon {
  font-size: 1.3rem;
}

#boarding-pass h2 {
  font-size: 2.2rem;
  font-weight: 900;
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
  align-items: center;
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

.pass-footer {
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
  transition: transform 0.1s, box-shadow 0.1s;
}

.btn-solid:active {
  transform: translateY(4px);
  box-shadow: 0 0 0 #111827;
}

.full-width {
  width: 100%;
}

.pass-hint {
  text-align: center;
  font-size: 0.8rem;
  color: #666;
  margin: 12px 0 0 0;
}

@media (max-width: 768px) {
  #setup-layout {
    flex-direction: column;
  }

  #boarding-pass {
    flex: auto;
  }

  #header h1 {
    font-size: clamp(1.8rem, 8vw, 2.2rem);
  }

  #question-selection {
    flex-wrap: wrap;
  }
}
</style>
