<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const selectedChoice = ref('A')

const choices = [
  { key: 'A', country: 'Japan' },
  { key: 'B', country: 'Bangladesh' },
  { key: 'C', country: 'Poland' },
  { key: 'D', country: 'Indonesia' },
]

const progressSegments = [
  'correct',
  'correct',
  'wrong',
  'correct',
  'correct',
  'current',
  'upcoming',
  'upcoming',
  'upcoming',
  'upcoming',
]

function selectAnswer(key) {
  selectedChoice.value = key
}

function checkAnswer() {
  if (!selectedChoice.value) return
  const quizId = route.params.quizId || 1
  router.push(`/quiz/${quizId}/recap`)
}

function handleKeydown(event) {
  const key = event.key.toUpperCase()
  if (['A', 'B', 'C', 'D'].includes(key)) {
    selectedChoice.value = key
  } else if (event.key === 'Enter') {
    checkAnswer()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div id="quiz-question-page">
    <div id="quiz-question-content">
      <!-- BARRE DU HAUT : Exit & Badges -->
      <div id="top-bar">
        <button type="button" class="btn-solid btn-exit" @click="router.push('/quiz/setup')">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
          Exit quiz
        </button>

        <div class="quiz-meta-pills">
          <span class="meta-pill">Medium</span>
          <span class="meta-pill">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
            All regions
          </span>
        </div>
      </div>

      <!-- ZONE CENTRALE DU QUIZ -->
      <div id="quiz-container">
        <!-- Progression -->
        <div id="progress-section">
          <div class="progress-labels">
            <span class="question-counter">QUESTION 6 OF 10</span>
            <span class="score-counter">5 answered &middot; 4 correct</span>
          </div>
          <div class="progress-bar-segments">
            <div
              v-for="(status, index) in progressSegments"
              :key="index"
              class="segment"
              :class="status"
            ></div>
          </div>
        </div>

        <!-- Titre de la question -->
        <h1 id="question-title">Which country flies this flag?</h1>

        <!-- Carte du drapeau -->
        <div id="flag-stage">
          <span class="flag-number">FLAG / 006</span>

          <div class="flag-frame">
            <!-- Drapeau du Japon en SVG -->
            <svg viewBox="0 0 300 200" class="flag-svg">
              <rect width="300" height="200" fill="#ffffff" />
              <circle cx="150" cy="100" r="55" fill="#bc002d" />
            </svg>
          </div>

          <span class="explorer-hint">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M3 7V5a2 2 0 0 1 2-2h2" />
              <path d="M17 3h2a2 2 0 0 1 2 2v2" />
              <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
              <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
            </svg>
            TRUST YOUR INNER EXPLORER
          </span>
        </div>

        <!-- Grille des 4 choix -->
        <div id="choices-grid">
          <button
            v-for="item in choices"
            :key="item.key"
            type="button"
            class="choice-card"
            :class="{ selected: selectedChoice === item.key }"
            @click="selectAnswer(item.key)"
          >
            <div class="choice-left">
              <span class="choice-letter">{{ item.key }}</span>
              <span class="choice-name">{{ item.country }}</span>
            </div>
            <span v-if="selectedChoice === item.key" class="selected-badge">SELECTED</span>
          </button>
        </div>

        <!-- Barre d'action inférieure -->
        <div id="action-bar">
          <div class="keyboard-hint">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="4" width="20" height="16" rx="2" ry="2" />
              <path d="M6 8h.001" />
              <path d="M10 8h.001" />
              <path d="M14 8h.001" />
              <path d="M18 8h.001" />
              <path d="M8 12h.001" />
              <path d="M12 12h.001" />
              <path d="M16 12h.001" />
              <path d="M7 16h10" />
            </svg>
            <span>A–D to choose &middot; Enter to check</span>
          </div>

          <button type="button" class="btn-solid btn-check" @click="checkAnswer">
            Check answer &rarr;
          </button>
        </div>

        <p id="calm-note">No ticking clock. Just you and a world of possibilities.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
#quiz-question-page {
  background-color: #f8f5ef;
  min-height: calc(100vh - 65px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

#quiz-question-content {
  margin: 0 40px;
  padding: 28px 0 40px 0;
}

/* Barre supérieure */
#top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.btn-solid {
  background-color: #6c44e4;
  color: #ffffff;
  font-weight: 700;
  font-size: 0.95rem;
  padding: 12px 22px;
  border: 2px solid #1a1a1a;
  border-radius: 12px;
  box-shadow: 0 4px 0 #1a1a1a;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: transform 0.1s, box-shadow 0.1s;
}

.btn-solid:active {
  transform: translateY(4px);
  box-shadow: 0 0 0 #1a1a1a;
}

.quiz-meta-pills {
  display: flex;
  gap: 10px;
}

.meta-pill {
  background-color: #ffffff;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 700;
  color: #1a1a1a;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

/* Conteneur central du quiz */
#quiz-container {
  max-width: 820px;
  margin: 0 auto;
}

/* Barre de progression */
#progress-section {
  margin-bottom: 28px;
}

.progress-labels {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.question-counter {
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.5px;
  color: #1a1a1a;
}

.score-counter {
  font-size: 0.8rem;
  font-weight: 600;
  color: #777;
}

.progress-bar-segments {
  display: flex;
  gap: 8px;
}

.segment {
  flex: 1;
  height: 10px;
  border-radius: 10px;
  background-color: #dcd8e8;
}

.segment.correct {
  background-color: #c4f042;
}

.segment.wrong {
  background-color: #ff8a5b;
}

.segment.current {
  background-color: #6c44e4;
}

/* Titre */
#question-title {
  text-align: center;
  font-size: 2.6rem;
  font-weight: 900;
  color: #1a1a1a;
  margin: 0 0 28px 0;
  letter-spacing: -0.5px;
}

/* Zone d'affichage du drapeau */
#flag-stage {
  background-color: #e8dffb;
  border: 2px solid #1a1a1a;
  border-radius: 18px;
  padding: 36px;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 24px;
}

.flag-number {
  position: absolute;
  top: 18px;
  left: 22px;
  font-size: 0.7rem;
  font-weight: 800;
  color: #6c44e4;
  letter-spacing: 0.5px;
}

.flag-frame {
  width: 260px;
  height: 175px;
  background-color: #ffffff;
  border: 2px solid #1a1a1a;
  border-radius: 12px;
  box-shadow: 4px 4px 0 #1a1a1a;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
}

.flag-svg {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.explorer-hint {
  position: absolute;
  bottom: 16px;
  right: 22px;
  font-size: 0.7rem;
  font-weight: 800;
  color: #6c44e4;
  letter-spacing: 0.5px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

/* Grille des réponses */
#choices-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 28px;
}

.choice-card {
  background-color: #ffffff;
  border: 2px solid #1a1a1a;
  border-radius: 14px;
  box-shadow: 0 4px 0 #1a1a1a;
  padding: 18px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  transition: all 0.12s ease;
}

.choice-card:hover {
  transform: translateY(1px);
  box-shadow: 0 3px 0 #1a1a1a;
}

.choice-card.selected {
  background-color: #6c44e4;
  color: #ffffff;
}

.choice-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.choice-letter {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 2px solid #1a1a1a;
  background-color: #f8f5ef;
  color: #1a1a1a;
  font-weight: 800;
  font-size: 0.85rem;
  display: flex;
  justify-content: center;
  align-items: center;
}

.choice-card.selected .choice-letter {
  background-color: #ffffff;
  color: #1a1a1a;
}

.choice-name {
  font-size: 1.05rem;
  font-weight: 600;
  color: #1a1a1a;
}

.choice-card.selected .choice-name {
  color: #ffffff;
}

.selected-badge {
  background-color: #ffffff;
  color: #1a1a1a;
  border: 1.5px solid #1a1a1a;
  border-radius: 20px;
  padding: 4px 12px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.5px;
}

/* Barre inférieure (Raccourcis + Check Answer) */
#action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.keyboard-hint {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #777;
  font-size: 0.85rem;
  font-weight: 500;
}

.btn-check {
  padding: 14px 28px;
  font-size: 1rem;
}

#calm-note {
  text-align: center;
  color: #777;
  font-size: 0.85rem;
  margin: 0;
}

</style>