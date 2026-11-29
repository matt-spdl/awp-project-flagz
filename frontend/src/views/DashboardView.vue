<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { currentUser } from '../composables/auth'
import { request } from '../utils/request.js'
import PageHeader from '../components/PageHeader.vue'

const router = useRouter()
const toast = useToast()

const PAGE_SIZE = 10

const stats = ref(null)
const quizzes = ref([])
const page = ref(1)
const totalPages = ref(1)
const isLoadingQuizzes = ref(true)
const replayingQuizId = ref(null)

const averageScore = computed(() => {
  if (!stats.value || stats.value.average_score === null) return '-'
  return `${Math.round(stats.value.average_score)}%`
})

// The stats are computed by the backend and sent with the user
async function loadStats() {
  try {
    const { data } = await request(`/users/${currentUser.value.id}`)
    stats.value = data.stats
  } catch (error) {
    toast.error(`Could not load your stats: ${error.message}`)
  }
}

async function loadQuizzes() {
  isLoadingQuizzes.value = true

  try {
    const { data, meta } = await request(`/quizzes?page=${page.value}&limit=${PAGE_SIZE}`)
    quizzes.value = data
    totalPages.value = Math.max(meta.totalPages, 1)
  } catch (error) {
    toast.error(`Could not load your quizzes: ${error.message}`)
  } finally {
    isLoadingQuizzes.value = false
  }
}

function goToPage(newPage) {
  if (newPage < 1 || newPage > totalPages.value) return
  page.value = newPage
  loadQuizzes()
}

// The backend creates a new quiz with the same questions, the old score stays in the history
async function replayQuiz(quiz) {
  if (replayingQuizId.value) return
  replayingQuizId.value = quiz.id

  try {
    const { data } = await request(`/quizzes/${quiz.id}/replay`, { method: 'POST' })
    router.push(`/quiz/${data.id}/question/1`)
  } catch (error) {
    toast.error(`Could not replay the quiz: ${error.message}`)
    replayingQuizId.value = null
  }
}

// Share of countries found, used for the progress bar of the first card
const foundPercent = computed(() => {
  if (!stats.value || stats.value.total_countries === 0) return 0
  return Math.round((stats.value.mastered_countries / stats.value.total_countries) * 100)
})

// Color of the score pill: green for a good score, lime for an average one, red for a low one
function scoreClass(quiz) {
  // An unfinished quiz has no real score yet
  if (quiz.status !== 'completed') return 'is-pending'
  if (quiz.score >= 80) return 'is-good'
  if (quiz.score >= 50) return 'is-average'
  return 'is-low'
}

function continueQuiz(quiz) {
  router.push(`/quiz/${quiz.id}/question/${quiz.current_question_index + 1}`)
}

function continentsText(quiz) {
  return quiz.continents?.length ? quiz.continents.join(', ') : 'Whole world'
}

function formatDate(dateValue) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(dateValue))
}

onMounted(() => {
  loadStats()
  loadQuizzes()
})
</script>

<template>
  <!-- Full width wrapper so the logo pattern covers the whole page background -->
  <div id="dashboard-page" class="logo-pattern">
    <div class="container">
      <PageHeader
        :title="`Hello, ${currentUser?.display_name || 'player'}`"
        subtitle="Your progress so far."
      >
        <button type="button" class="button-primary" @click="router.push('/quiz/setup')">
          Play a quiz
        </button>
      </PageHeader>

      <section id="stats">
        <div id="stat-countries" class="card stat logo-pattern">
          <p class="stat-value">
            {{ stats ? `${stats.mastered_countries} / ${stats.total_countries}` : '...' }}
          </p>
          <p class="stat-label">Countries found</p>
          <div class="progress-track">
            <div class="progress-fill" :style="{ width: `${foundPercent}%` }"></div>
          </div>
        </div>
        <div id="stat-completed" class="card stat">
          <p class="stat-value">{{ stats ? stats.quizzes_completed : '...' }}</p>
          <p class="stat-label">Quizzes completed</p>
        </div>
        <div id="stat-answered" class="card stat">
          <p class="stat-value">{{ stats ? stats.answered_questions : '...' }}</p>
          <p class="stat-label">Questions answered</p>
        </div>
        <div id="stat-score" class="card stat">
          <p class="stat-value">{{ stats ? averageScore : '...' }}</p>
          <p class="stat-label">Average score</p>
        </div>
      </section>

      <section id="history" class="card">
        <h2 class="card-title">Your quizzes</h2>

        <p v-if="isLoadingQuizzes" class="text-small">Loading your quizzes...</p>
        <p v-else-if="quizzes.length === 0" class="text-small">No quiz yet. Play your first one!</p>

        <!-- The table scrolls sideways on small screens instead of breaking the page -->
        <div v-else class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Continents</th>
                <th>Questions</th>
                <th>Score</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="quiz in quizzes" :key="quiz.id">
                <td>{{ formatDate(quiz.created_at) }}</td>
                <td>{{ continentsText(quiz) }}</td>
                <td>{{ quiz.total_questions }}</td>
                <td>
                  <span class="pill score-pill" :class="scoreClass(quiz)">{{ quiz.score }}%</span>
                </td>
                <td>
                  <span
                    class="pill"
                    :class="quiz.status === 'completed' ? 'is-finished' : 'is-playing'"
                  >
                    {{ quiz.status === 'completed' ? 'Finished' : 'In progress' }}
                  </span>
                </td>
                <td class="cell-actions">
                  <template v-if="quiz.status === 'completed'">
                    <button
                      type="button"
                      class="button-secondary button-small"
                      @click="router.push(`/quiz/${quiz.id}/recap`)"
                    >
                      Results
                    </button>
                    <button
                      type="button"
                      class="button-primary button-small"
                      :disabled="replayingQuizId === quiz.id"
                      @click="replayQuiz(quiz)"
                    >
                      {{ replayingQuizId === quiz.id ? 'Starting...' : 'Replay' }}
                    </button>
                  </template>
                  <button
                    v-else
                    type="button"
                    class="button-primary button-small"
                    @click="continueQuiz(quiz)"
                  >
                    Continue
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="totalPages > 1" id="pagination">
          <button
            type="button"
            class="button-secondary button-small"
            :disabled="page === 1 || isLoadingQuizzes"
            @click="goToPage(page - 1)"
          >
            Previous
          </button>
          <span class="text-small">Page {{ page }} of {{ totalPages }}</span>
          <button
            type="button"
            class="button-secondary button-small"
            :disabled="page === totalPages || isLoadingQuizzes"
            @click="goToPage(page + 1)"
          >
            Next
          </button>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
#dashboard-page {
  --logo-pattern-opacity: 0.05;
  min-height: 100%;
}

#stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat {
  border: var(--border);
  box-shadow: var(--shadow);
}

.stat p {
  margin: 0;
}

.stat-value {
  margin-bottom: 4px;
  font-size: var(--font-size-h2);
  font-weight: 800;
  color: var(--color-ink);
}

.stat-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-ink);
}

/* Each stat card has its own color */
#stat-countries {
  --card-background: var(--primary-base);
  --logo-pattern-opacity: 0.12;
}

#stat-countries .stat-value,
#stat-countries .stat-label {
  color: var(--primary-contrast);
}

#stat-completed {
  --card-background: var(--accent-base);
}

#stat-answered {
  --card-background: var(--primary-bg-muted);
}

#stat-score {
  --card-background: var(--accent-bg-muted);
}

.progress-track {
  height: 8px;
  margin-top: 12px;
  border-radius: 8px;
  background-color: rgba(255, 255, 255, 0.3);
}

.progress-fill {
  height: 100%;
  border-radius: 8px;
  background-color: var(--accent-base);
}

/* Quiz history */
.table-scroll {
  overflow-x: auto;
}

table {
  width: 100%;
  min-width: 640px;
  border-collapse: collapse;
  text-align: left;
}

th {
  padding: 0 12px 10px;
  font-size: var(--font-size-h7);
  font-weight: 700;
  color: var(--color-muted);
  border-bottom: 1px solid var(--color-line);
}

td {
  padding: 12px;
  border-bottom: 1px solid var(--color-line);
  white-space: nowrap;
}

tr:last-child td {
  border-bottom: none;
}

.pill {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 100px;
  font-size: 0.8rem;
  font-weight: 700;
}

.score-pill.is-good {
  color: var(--color-success-dark);
  background-color: var(--color-success-light);
}

.score-pill.is-average {
  color: var(--accent-fg);
  background-color: var(--accent-bg-muted);
}

.score-pill.is-low {
  color: var(--color-error-dark);
  background-color: var(--color-error-light);
}

.score-pill.is-pending {
  color: var(--color-muted);
  background-color: var(--color-soft);
}

.pill.is-finished {
  color: var(--primary-fg);
  background-color: var(--primary-bg-subtle);
}

.pill.is-playing {
  color: var(--color-ink);
  background-color: var(--color-soft);
  border: 1px dashed var(--color-line);
}

.cell-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

#pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 16px;
}

@media (max-width: 768px) {
  #stats {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
