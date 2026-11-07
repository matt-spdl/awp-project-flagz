<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const difficulty = ref('Medium')
const selectedRegions = ref([])
const questions = ref(10)

const regions = ['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania']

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
          <section id="difficulty" class="step-card">
            <div class="step-header">
              <span class="step-badge badge-green">01</span>
              <h2>Pick your difficulty</h2>
            </div>

            <div id="difficulty-content">
              <div
                class="difficulty-card"
                :class="{ active: difficulty === 'Easy' }"
                @click="difficulty = 'Easy'"
              >
                <div class="card-top">
                  <span class="card-icon">🌱</span>
                  <span class="radio-circle">{{ difficulty === 'Easy' ? '✓' : '' }}</span>
                </div>
                <p class="diff-title">Easy</p>
                <p class="diff-desc">4 choices + a region hint</p>
              </div>

              <div
                class="difficulty-card"
                :class="{ active: difficulty === 'Medium' }"
                @click="difficulty = 'Medium'"
              >
                <div class="card-top">
                  <span class="card-icon">🧭</span>
                  <span class="radio-circle">{{ difficulty === 'Medium' ? '✓' : '' }}</span>
                </div>
                <p class="diff-title">Medium</p>
                <p class="diff-desc">4 choices. No hints.</p>
              </div>

              <div
                class="difficulty-card"
                :class="{ active: difficulty === 'Hard' }"
                @click="difficulty = 'Hard'"
              >
                <div class="card-top">
                  <span class="card-icon">⚔️</span>
                  <span class="radio-circle">{{ difficulty === 'Hard' ? '✓' : '' }}</span>
                </div>
                <p class="diff-title">Hard</p>
                <p class="diff-desc">6 choices. Tricky look-alikes.</p>
              </div>
            </div>
          </section>

          <section id="regions" class="step-card">
            <div class="step-header">
              <span class="step-badge badge-orange">02</span>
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
              <span class="step-badge badge-blue">03</span>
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
                <span class="summary-label">Difficulty</span>
                <span class="summary-value">{{ difficulty }}</span>
              </div>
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
              @click="router.push('/quiz/1/question/1')"
            >
              Let's play! &rarr;
            </button>
            <p class="pass-hint">Choose the country that matches each flag.</p>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
#quiz-setup {
  background-color: #f8f5ef;
  min-height: 100vh;
}

#quiz-setup-content {
  margin: 0 40px;
  padding: 40px 0;
}

#header {
  margin-bottom: 32px;
}

#title-one {
  font-size: 12px;
  font-weight: 800;
  color: #6c44e4;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

#header h1 {
  font-weight: 900;
  font-size: 3rem;
  color: #1a1a1a;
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
  border: 2px solid #1a1a1a;
  border-radius: 16px;
  padding: 28px;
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
  color: #1a1a1a;
  margin: 0;
}

.step-badge {
  font-size: 0.8rem;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 20px;
  color: #1a1a1a;
}

.badge-green {
  background-color: #d9f99d;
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

#difficulty-content {
  display: flex;
  gap: 16px;
}

.difficulty-card {
  padding: 20px;
  border: 2px solid #e5e0d8;
  border-radius: 14px;
  background-color: #f8f5ef;
  flex: 1;
  cursor: pointer;
  transition: all 0.15s ease;
}

.difficulty-card.active {
  border-color: #6c44e4;
  background-color: #e8dffb;
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.card-icon {
  font-size: 1.2rem;
}

.radio-circle {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2px solid #ccc;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 800;
  color: #ffffff;
}

.difficulty-card.active .radio-circle {
  background-color: #6c44e4;
  border-color: #6c44e4;
}

.diff-title {
  font-size: 1.1rem;
  font-weight: 800;
  color: #1a1a1a;
  margin: 0 0 4px 0;
}

.diff-desc {
  font-size: 0.85rem;
  color: #666;
  margin: 0;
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
  border-color: #6c44e4;
  background-color: #e8dffb;
  color: #4c28b5;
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
  color: #1a1a1a;
  cursor: pointer;
  transition: all 0.15s ease;
}

.question-btn.active {
  border-color: #6c44e4;
  background-color: #e8dffb;
  color: #4c28b5;
}

.default-tag {
  font-size: 0.7rem;
  font-weight: 800;
  margin-left: 4px;
}

#boarding-pass {
  flex: 1;
  background-color: #e8dffb;
  border: 2px solid #1a1a1a;
  border-radius: 16px;
  padding: 28px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.pass-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.pass-pill {
  background-color: #ffffff;
  border: 1.5px solid #1a1a1a;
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
  color: #1a1a1a;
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
  color: #1a1a1a;
  font-weight: 700;
  text-align: right;
}

.pass-footer {
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #d0c2f2;
}

.btn-solid {
  background-color: #6c44e4;
  color: #ffffff;
  font-weight: 700;
  font-size: 1rem;
  padding: 14px 24px;
  border: 2px solid #1a1a1a;
  border-radius: 12px;
  box-shadow: 0 4px 0 #1a1a1a;
  cursor: pointer;
  transition: transform 0.1s, box-shadow 0.1s;
}

.btn-solid:active {
  transform: translateY(4px);
  box-shadow: 0 0 0 #1a1a1a;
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
</style>