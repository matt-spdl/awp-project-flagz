<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { request } from '../../utils/request.js'

const router = useRouter()
const route = useRoute()

const quiz = ref(null)
const selectedChoice = ref('')
const isLoading = ref(true)
const errorMessage = ref('')
const isSubmitting = ref(false)
const answerResult = ref(null)

const currentIndex = computed(() => Number(route.params.questionNumber) - 1)

const question = computed(() => quiz.value?.questions?.[currentIndex.value] ?? null)


const choices = computed(() => 
  Object.entries(question.value?.choices ?? {}).map(([key, choice]) => ({
    key,
    ...choice,
  })),
)

const progressSegments = computed(() =>
  (quiz.value?.questions ?? []).map((item, index) => {
    if (item.answer) {
      return item.answer.is_correct ? 'correct' : 'wrong'
    }
    return index === currentIndex.value ? 'current' : 'upcoming'
  }),
)

async function loadQuiz() {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const { data } = await request(`/quizzes/${route.params.quizId}`)
    quiz.value = data

    if (data.status === 'completed') {
      router.replace(`/quiz/${data.id}/recap`)
    }
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

function selectAnswer(key) {
  selectedChoice.value = key
}

async function checkAnswer() {
  if (!selectedChoice.value || !quiz.value || isSubmitting.value || answerResult.value) return 
  isSubmitting.value = true 
  errorMessage.value = ''
  
    try {
    const { data } = await request(`/quizzes/${quiz.value.id}/answers`, {
      method: 'POST',
      body: {
        question_index: currentIndex.value,
        choice_id: selectedChoice.value,
      },
    })

    answerResult.value = data
    const updatedQuestions = [...quiz.value.questions]
    updatedQuestions[currentIndex.value] = {
      ...updatedQuestions[currentIndex.value],
      answer: {
        choice_id: data.selected_choice_id,
        is_correct: data.is_correct,
      },
    }

    quiz.value = {
      ...quiz.value,
      ...data.quiz,
      questions: updatedQuestions,
    }
  } catch (error){
    errorMessage.value = error.message
  } finally {
    isSubmitting.value = false
  }
}

function continueQuiz() {
  const result = answerResult.value
  if(!result) return

  if (result.quiz.status === 'completed') {
    router.push(`/quiz/${quiz.value.id}/recap`)
    return
  }

  const nextQuestionNumber = result.quiz.current_question_index + 1
  selectedChoice.value = ''
  answerResult.value = null
  router.push(`/quiz/${quiz.value.id}/question/${nextQuestionNumber}`)
}

function handleKeydown(event) {
  if (event.key === 'Enter') {
    event.preventDefault()
    if (answerResult.value) {
      continueQuiz()
    } else {
      checkAnswer()
    }
    return
  }

  if (answerResult.value || isSubmitting.value) return

  const key = event.key.toUpperCase()
  if (choices.value.some((choice) => choice.key === key)) selectedChoice.value = key
}

onMounted(() => {
  loadQuiz()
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
          <span class="meta-pill">
            {{ quiz?.quiz_type === 'flag_choice' ? 'Flag quiz' : (quiz?.quiz_type ?? 'Quiz') }}
          </span>
          <span class="meta-pill">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
            {{ quiz?.regions?.length ? quiz.regions.join(', ') : 'All regions' }}
          </span>
        </div>
      </div>

      <!-- ZONE CENTRALE DU QUIZ -->
      <div id="quiz-container">
        <p v-if="isLoading">Loading question…</p>
        <p v-else-if="errorMessage" role="alert">{{ errorMessage }}</p>
        <template v-else-if="question">
          <!-- Progression -->
          <div id="progress-section">
            <div class="progress-labels">
              <span class="question-counter">QUESTION {{ currentIndex + 1 }} OF {{ quiz?.total_questions }} </span>
              <span class="score-counter">
                {{ quiz?.answered_questions ?? 0 }} answered ·
                {{ quiz?.correct_answers ?? 0 }} correct
              </span>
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
            <span class="flag-number">
              FLAG / {{ String(currentIndex + 1).padStart(3, '0') }}
            </span>

            <div class="flag-frame">
              <img :src="question.prompt.flag_url" alt="Flag to identify" class="flag-svg"/>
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
              :disabled="Boolean(answerResult) || isSubmitting"
            >
              <div class="choice-left">
                <span class="choice-letter">{{ item.key }}</span>
                <span class="choice-name">{{ item.country_name }}</span>
              </div>
              <span v-if="selectedChoice === item.key" class="selected-badge">SELECTED</span>
            </button>
          </div>
          <div
            v-if="answerResult"
            class="answer-feedback"
            :class="answerResult.is_correct ? 'is-correct' : 'is-wrong'"
            role="status"
          >
            <span class="answer-feedback-icon">
              {{ answerResult.is_correct ? '✓' : '×' }}
            </span>

            <div>
              <p class="answer-feedback-title">
                {{ answerResult.is_correct ? 'Correct!' : 'Wrong!' }}
              </p>

              <p v-if="answerResult.is_correct" class="answer-feedback-detail">
                The flag belongs to {{ answerResult.country?.name }}.
              </p>
              <p v-else class="answer-feedback-detail">
                The correct answer is {{ answerResult.country?.name }}.
              </p>
            </div>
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
              <span>{{ answerResult ? 'Enter to continue' : 'A–D to choose · Enter to check' }}</span>
            </div>

            <button
              v-if="!answerResult"
              type="button"
              class="btn-solid btn-check"
              :disabled="!selectedChoice || isSubmitting"
              @click="checkAnswer"
            >
              {{ isSubmitting ? 'Checking…' : 'Check answer →' }}
            </button>

            <button
              v-else
              type="button"
              class="btn-solid btn-check"
              @click="continueQuiz"
            >
              {{ answerResult.quiz.status === 'completed' ? 'See results →' : 'Next question →' }}
            </button>
          </div>

          <p id="calm-note">No ticking clock. Just you and a world of possibilities.</p>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
#quiz-question-page {
  min-height: calc(100vh - 65px);
  background-color: #f7f7f5;
}

#quiz-question-content {
  width: 100%;
  max-width: 1200px;
  box-sizing: border-box;
  margin: 0 auto;
  padding: 32px 24px 40px;
}

#top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.btn-solid {
  background-color: #6d28d9;
  color: #ffffff;
  font-weight: 700;
  font-size: 0.95rem;
  padding: 12px 22px;
  border: 2px solid #111827;
  border-radius: 12px;
  box-shadow: 3px 3px 0 #111827;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: transform 0.1s, box-shadow 0.1s;
}

.btn-solid:active {
  transform: translateY(4px);
  box-shadow: 0 0 0 #111827;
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
  color: #111827;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

#quiz-container {
  max-width: 820px;
  margin: 0 auto;
}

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
  color: #111827;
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
  background-color: #d9f99d;
}

.segment.wrong {
  background-color: #ff8a5b;
}

.segment.current {
  background-color: #6d28d9;
}


#question-title {
  text-align: center;
  font-size: 2.2rem;
  font-weight: 800;
  color: #111827;
  margin: 0 0 28px 0;
  letter-spacing: -0.5px;
}


#flag-stage {
  background-color: #ffffff;
  border: 2px solid #111827;
  border-radius: 18px;
  padding: 36px;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 24px;
  box-shadow: 3px 3px 0 #111827;
}

.flag-number {
  position: absolute;
  top: 18px;
  left: 22px;
  font-size: 0.7rem;
  font-weight: 800;
  color: #6d28d9;
  letter-spacing: 0.5px;
}

.flag-frame {
  width: 260px;
  height: 175px;
  background-color: #ffffff;
  border: 2px solid #111827;
  border-radius: 12px;
  box-shadow: 4px 4px 0 #111827;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
}

.flag-svg {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.explorer-hint {
  position: absolute;
  bottom: 16px;
  right: 22px;
  font-size: 0.7rem;
  font-weight: 800;
  color: #6d28d9;
  letter-spacing: 0.5px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

#choices-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 28px;
}

.choice-card {
  background-color: #ffffff;
  border: 2px solid #111827;
  border-radius: 14px;
  box-shadow: 3px 3px 0 #111827;
  padding: 18px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  transition: all 0.12s ease;
}

.choice-card:hover {
  transform: translate(-1px, -1px);
  box-shadow: 4px 4px 0 #111827;
}

.choice-card.selected {
  background-color: #6d28d9;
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
  border: 2px solid #111827;
  background-color: #f8f5ef;
  color: #111827;
  font-weight: 800;
  font-size: 0.85rem;
  display: flex;
  justify-content: center;
  align-items: center;
}

.choice-card.selected .choice-letter {
  background-color: #ffffff;
  color: #111827;
}

.choice-name {
  font-size: 1.05rem;
  font-weight: 600;
  color: #111827;
}

.choice-card.selected .choice-name {
  color: #ffffff;
}

.selected-badge {
  background-color: #ffffff;
  color: #111827;
  border: 1.5px solid #111827;
  border-radius: 20px;
  padding: 4px 12px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.5px;
}

.answer-feedback {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 0 0 24px;
  padding: 16px 20px;
  border: 2px solid #111827;
  border-radius: 14px;
  box-shadow: 3px 3px 0 #111827;
}

.answer-feedback.is-correct {
  background-color: #d9f99d;
}

.answer-feedback.is-wrong {
  background-color: #fee2e2;
}

.answer-feedback-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  border: 2px solid #111827;
  border-radius: 50%;
  background-color: #ffffff;
  color: #111827;
  font-size: 1.2rem;
  font-weight: 900;
}

.answer-feedback-title,
.answer-feedback-detail {
  margin: 0;
  color: #111827;
}

.answer-feedback-title {
  font-size: 1rem;
  font-weight: 800;
}

.answer-feedback-detail {
  margin-top: 2px;
  font-size: 0.9rem;
}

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

@media (max-width: 768px) {
  #quiz-question-content {
    padding: 24px 16px 32px;
  }

  #top-bar,
  #action-bar {
    align-items: stretch;
    flex-direction: column;
    gap: 16px;
  }

  .quiz-meta-pills {
    flex-wrap: wrap;
  }

  #choices-grid {
    grid-template-columns: 1fr;
  }

  #question-title {
    font-size: 1.8rem;
  }

  #flag-stage {
    min-height: 230px;
    padding: 48px 16px 56px;
  }

  .flag-frame {
    width: min(260px, 70vw);
    height: auto;
    aspect-ratio: 3 / 2;
  }

  .btn-check {
    justify-content: center;
  }
}
</style>
