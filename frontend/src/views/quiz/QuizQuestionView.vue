<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useToast } from 'vue-toastification'
import confetti from 'canvas-confetti'
import { request } from '../../utils/request.js'

const router = useRouter()
const route = useRoute()
const toast = useToast()

const quiz = ref(null)
const selectedChoice = ref('')
const isLoading = ref(true)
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

const continentsText = computed(() => {
  const continents = quiz.value?.continents
  if (!continents || continents.length === 0) return 'Whole world'
  return continents.join(', ')
})

function choiceClasses(key) {
  const result = answerResult.value

  if (!result) {
    return { active: selectedChoice.value === key }
  }

  // Pressed when selected, green / red once the answer is checked
  return {
    active: result.selected_choice_id === key,
    'is-correct': result.correct_choice_id === key,
    'is-wrong': result.selected_choice_id === key && !result.is_correct,
  }
}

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

  try {
    const { data } = await request(`/quizzes/${route.params.quizId}`)
    quiz.value = data

    if (data.status === 'completed') {
      router.replace(`/quiz/${data.id}/recap`)
      return
    }

    // The page must always show the question waiting for an answer.
    const questionToAnswer = data.current_question_index + 1
    if (Number(route.params.questionNumber) !== questionToAnswer) {
      router.replace(`/quiz/${data.id}/question/${questionToAnswer}`)
    }
  } catch (error) {
    toast.error(`Could not load the quiz: ${error.message}`)
  } finally {
    isLoading.value = false
  }
}

// A small, short burst of confetti for a right answer
function celebrate() {
  confetti({
    particleCount: 60,
    spread: 70,
    startVelocity: 35,
    scalar: 0.8,
    ticks: 150,
    origin: { y: 0.6 },
    disableForReducedMotion: true,
  })
}

function selectAnswer(key) {
  selectedChoice.value = key
}

async function checkAnswer() {
  if (!selectedChoice.value || !quiz.value || isSubmitting.value || answerResult.value) return
  isSubmitting.value = true

  try {
    const { data } = await request(`/quizzes/${quiz.value.id}/answers`, {
      method: 'POST',
      body: {
        question_index: currentIndex.value,
        choice_id: selectedChoice.value,
      },
    })

    answerResult.value = data
    if (data.is_correct) celebrate()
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
  } catch (error) {
    toast.error(error.message)
  } finally {
    isSubmitting.value = false
  }
}

function continueQuiz() {
  const result = answerResult.value
  if (!result) return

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
  <div class="container">
    <div id="top-bar">
      <button
        type="button"
        class="button-secondary button-small"
        @click="router.push('/quiz/setup')"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
        Exit quiz
      </button>

      <div class="quiz-pills">
        <span class="quiz-pill">{{ continentsText }}</span>
        <span v-if="quiz?.focus_undiscovered" class="quiz-pill">New countries first</span>
      </div>
    </div>

    <div id="quiz-content">
      <p v-if="isLoading" class="text-small">Loading question...</p>

      <template v-else-if="question">
        <div id="progress">
          <div class="progress-labels">
            <span>Question {{ currentIndex + 1 }} of {{ quiz?.total_questions }}</span>
            <span>
              {{ quiz?.answered_questions ?? 0 }} answered, {{ quiz?.correct_answers ?? 0 }} correct
            </span>
          </div>
          <div class="progress-segments">
            <div
              v-for="(status, index) in progressSegments"
              :key="index"
              class="segment"
              :class="status"
            ></div>
          </div>
        </div>

        <h1 id="question-title">Which country flies this flag?</h1>

        <div id="flag-card" class="card">
          <img :src="question.prompt.flag_url" alt="Flag to identify" class="flag-image" />
        </div>

        <div id="choices">
          <button
            v-for="item in choices"
            :key="item.key"
            type="button"
            class="choice clickable"
            :class="choiceClasses(item.key)"
            :disabled="Boolean(answerResult) || isSubmitting"
            @click="selectAnswer(item.key)"
          >
            <span class="choice-letter">{{ item.key }}</span>
            <span class="choice-name">{{ item.country_name }}</span>
            <!-- Once answered, each choice shows its flag: it helps to learn them -->
            <img
              v-if="answerResult"
              :src="answerResult.choices[item.key].flag_url"
              :alt="`Flag of ${item.country_name}`"
              class="choice-flag"
            />
          </button>
        </div>

        <div id="action-bar">
          <span class="text-small">
            {{ answerResult ? 'Enter to continue' : 'Keys "Enter" to check, "A" to "D" to choose' }}
          </span>

          <button
            v-if="!answerResult"
            type="button"
            class="button-primary"
            :disabled="!selectedChoice || isSubmitting"
            @click="checkAnswer"
          >
            {{ isSubmitting ? 'Checking...' : 'Check answer' }}
          </button>

          <button v-else type="button" class="button-primary" @click="continueQuiz">
            {{ answerResult.quiz.status === 'completed' ? 'See results' : 'Next question' }}
          </button>
        </div>

        <div
          v-if="answerResult"
          id="feedback"
          class="card"
          :class="answerResult.is_correct ? 'is-correct' : 'is-wrong'"
          role="status"
        >
          <p class="feedback-title">{{ answerResult.is_correct ? 'Correct!' : 'Wrong!' }}</p>
          <p class="feedback-detail">The answer is {{ answerResult.country?.name }}.</p>
          <p v-if="answerResult.country?.description" class="feedback-detail">
            {{ answerResult.country.description }}
          </p>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
#top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  flex-direction: row;
}

.quiz-pills {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.quiz-pill {
  display: flex;
  align-items: center;
  flex-direction: row;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 100px;
  font-size: var(--font-size-h6);
  color: var(--color-ink);
  background-color: var(--color-surface);
}

#quiz-content {
  max-width: 820px;
  margin: 0 auto;
}

/* Progress */
#progress {
  margin-bottom: 24px;
}

.progress-labels {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  font-weight: 600;
  color: var(--color-ink);
}

.progress-segments {
  display: flex;
  gap: 8px;
}

.segment {
  flex: 1;
  height: 10px;
  border-radius: 10px;
  background-color: var(--color-line);
}

.segment.current {
  background-color: var(--primary-base);
}

.segment.correct {
  background-color: var(--color-success);
}

.segment.wrong {
  background-color: var(--color-error);
}

#question-title {
  font-size: var(--font-size-h2);
  text-align: center;
  margin-bottom: 16px;
}

/* The flag to guess */
#flag-card {
  display: flex;
  justify-content: center;
  margin-bottom: 24px;
}

.flag-image {
  height: 180px;
  width: auto;
  max-width: 100%;
  object-fit: contain;
  border: 2px solid var(--color-ink);
  border-radius: var(--radius-small);
}

/* The 4 answers */
#choices {
  margin-bottom: 24px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.choice {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 24px;
  border-radius: var(--radius);
  text-align: left;
  color: var(--color-ink);
  background-color: var(--color-surface);
}

.choice.active {
  background-color: var(--primary-bg-subtle);
}

.choice:disabled {
  opacity: 1;
  cursor: default;
}

.choice.is-correct {
  background-color: var(--color-success-light);
}

.choice.is-wrong {
  background-color: var(--color-error-light);
}

.choice-flag {
  height: 28px;
  width: auto;
  margin-left: auto;
  border: 1px solid var(--color-line);
  border-radius: 4px;
}

.choice-letter {
  display: flex;
  justify-content: center;
  align-items: center;
  flex: 0 0 32px;
  height: 32px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 800;
  background-color: var(--color-soft);
  border: 2px solid var(--color-ink);
}

.choice-name {
  font-size: 1.05rem;
  font-weight: 600;
}

/* Message after the answer */
#feedback {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 20px;
}

#feedback.is-correct {
  --card-background: var(--color-success-light);
}

#feedback.is-wrong {
  --card-background: var(--color-error-light);
}

.feedback-title,
.feedback-detail {
  margin: 0;
  color: var(--color-ink);
}

.feedback-title {
  font-weight: 800;
}

.feedback-detail {
  margin-top: 2px;
  font-size: 0.9rem;
}

#action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  font-weight: 600;
  margin-bottom: 24px;
}

@media (max-width: 768px) {
  #choices {
    grid-template-columns: 1fr;
  }

  .flag-image {
    height: 140px;
  }

  #action-bar {
    flex-direction: column-reverse;
    align-items: stretch;
    text-align: center;
  }

  #choices {
    gap: 12px;
  }
}
</style>
