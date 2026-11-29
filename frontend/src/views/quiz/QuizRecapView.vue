<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { request } from '../../utils/request.js'
import PageHeader from '../../components/PageHeader.vue'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const quiz = ref(null)
const isLoading = ref(true)
const isReplaying = ref(false)

const subtitle = computed(() => {
  if (!quiz.value) return ''
  const continents = quiz.value.continents?.length
    ? quiz.value.continents.join(', ')
    : 'Whole world'
  return `${continents}, ${quiz.value.total_questions} questions`
})

async function loadQuiz() {
  try {
    const { data } = await request(`/quizzes/${route.params.quizId}`)
    quiz.value = data
  } catch (error) {
    toast.error(`Could not load the results: ${error.message}`)
  } finally {
    isLoading.value = false
  }
}

// The backend creates a new quiz with the same question
async function replayQuiz() {
  if (isReplaying.value) return
  isReplaying.value = true

  try {
    const { data } = await request(`/quizzes/${quiz.value.id}/replay`, { method: 'POST' })
    router.push(`/quiz/${data.id}/question/1`)
  } catch (error) {
    toast.error(`Could not replay the quiz: ${error.message}`)
    isReplaying.value = false
  }
}

function correctChoice(question) {
  return question.choices[question.correct_choice_id]
}

function chosenChoice(question) {
  return question.choices[question.answer.choice_id]
}

onMounted(loadQuiz)
</script>

<template>
  <div class="container">
    <p v-if="isLoading" class="text-small">Loading results...</p>

    <template v-else-if="quiz">
      <PageHeader title="Results" :subtitle="subtitle">
        <button type="button" class="button-secondary" @click="router.push('/quiz/setup')">
          New quiz
        </button>
        <button type="button" class="button-primary" :disabled="isReplaying" @click="replayQuiz">
          {{ isReplaying ? 'Starting...' : 'Replay this quiz' }}
        </button>
      </PageHeader>

      <section id="score" class="card logo-pattern">
        <p class="score-value">{{ quiz.score }}%</p>
        <p class="score-detail">
          {{ quiz.correct_answers }} out of {{ quiz.total_questions }} flags found
        </p>
      </section>

      <section id="answers" class="card">
        <h2 class="card-title">Your answers</h2>

        <!-- The table scrolls sideways on small screens instead of breaking the page -->
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Flag of</th>
                <th>Your answer</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="question in quiz.questions"
                :key="question.index"
                :class="{ 'is-wrong': question.answer && !question.answer.is_correct }"
              >
                <td class="question-number">{{ question.index + 1 }}</td>

                <td>
                  <RouterLink
                    class="country"
                    :to="`/countries/${correctChoice(question).country_id}`"
                  >
                    <img :src="correctChoice(question).flag_url" alt="" class="country-flag" />
                    {{ correctChoice(question).country_name }}
                  </RouterLink>
                </td>

                <td>
                  <span v-if="question.answer" class="country">
                    <img :src="chosenChoice(question).flag_url" alt="" class="country-flag" />
                    {{ chosenChoice(question).country_name }}
                  </span>
                  <span v-else class="text-small">No answer</span>
                </td>

                <td>
                  <span v-if="!question.answer" class="text-small">-</span>
                  <span v-else-if="question.answer.is_correct" class="result-correct">Correct</span>
                  <span v-else class="result-wrong">Wrong</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
/* Score */
#score {
  --card-background: var(--primary-bg-subtle);
  margin-bottom: 24px;
  text-align: center;
}

.score-value {
  margin: 0;
  font-size: 3.5rem;
  font-weight: 800;
  line-height: 1;
  color: var(--primary-fg);
}

.score-detail {
  margin: 8px 0 0 0;
  font-weight: 600;
  color: var(--color-ink);
}

/* Answers table */
.table-scroll {
  overflow-x: auto;
}

table {
  width: 100%;
  min-width: 560px;
  border-collapse: separate;
  border-spacing: 0 6px;
  text-align: left;
}

th {
  padding: 0 12px 4px;
  font-size: var(--font-size-h7);
  font-weight: 700;
  text-transform: uppercase;
  color: var(--color-muted);
}

td {
  padding: 12px;
  background-color: var(--color-soft);
  white-space: nowrap;
}

/* Rounded rows: the radius goes on the first and last cell */
td:first-child {
  border-radius: var(--radius-small) 0 0 var(--radius-small);
}

td:last-child {
  border-radius: 0 var(--radius-small) var(--radius-small) 0;
}

tr.is-wrong td {
  background-color: var(--color-error-light);
}

.question-number {
  font-weight: 700;
  color: var(--color-muted);
}

.country {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: var(--color-ink);
  text-decoration: none;
}

a.country:hover {
  color: var(--primary-fg);
  text-decoration: underline;
}

.country-flag {
  height: 20px;
  width: auto;
  border: 1px solid var(--color-line);
  border-radius: 3px;
}

.result-correct,
.result-wrong {
  font-weight: 700;
}

.result-correct {
  color: var(--color-success-dark);
}

.result-wrong {
  color: var(--color-error-dark);
}

@media (max-width: 768px) {
  .score-value {
    font-size: 2.8rem;
  }
}
</style>
