<script setup>
import { computed, onMounted, ref } from 'vue'
import { currentUser } from '../composables/auth'
import { request } from '../utils/request.js'
import {useRouter } from 'vue-router'

const router = useRouter()
const quizzes = ref([])
const allQuizzes = ref([])
const totalQuizzes = ref(0)
const isLoading = ref(true)
const errorMessage = ref('')
const replayingQuizId = ref(null)
const replayError = ref('')
const today = new Intl.DateTimeFormat('en-US',{
  weekday: 'long',
  month : 'short',
  day: 'numeric',
})
  .format(new Date())
  .toUpperCase()

const accuracy = computed(() => {
  const answeredCount = allQuizzes.value.reduce(
    (total, quiz) => total + Number(quiz.current_question_index || 0),
    0
  )

  if (answeredCount === 0) return '-'

  const correctCount = allQuizzes.value.reduce((total, quiz) => {
    const answered = Number(quiz.current_question_index || 0)
    const correct = Math.round((Number(quiz.score || 0) * answered) / 100)
    return total + correct
  }, 0)

  return `${Math.round((correctCount / answeredCount) * 100)}%`
})

const answeredQuestions = computed(() => 
  allQuizzes.value.reduce(
    (total, quiz) => total + Number(quiz.current_question_index || 0),
    0,
  ),
)

async function loadQuizzes(){
  try{
    const { data, meta } = await request('/quizzes?page=1&limit=100')
    const allAttempts = [...data]

    if (meta.totalPages > 1) {
      const otherPages = await Promise.all(
        Array.from({ length: meta.totalPages - 1 }, (_, index) =>
          request(`/quizzes?page=${index + 2}&limit=100`),
        ),
      )

      otherPages.forEach((page) => allAttempts.push(...page.data))
    }

    allQuizzes.value = allAttempts
    const completedResult = await request('/quizzes?status=completed&page=1&limit=3')
    quizzes.value = completedResult.data
    totalQuizzes.value = completedResult.meta.total
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

async function replayQuiz(quiz){
  replayError.value = ''
  replayingQuizId.value = quiz.id

  try {
    const { data } = await request('/quizzes', {
      method: 'POST',
      body: {
        question_count: quiz.total_questions,
        ...(quiz.regions?.length ? {regions: quiz.regions} : {}),
        focus_undiscovered: quiz.focus_undiscovered,
      },
    })

    await router.push(`/quiz/${data.id}/question/1`)
  } catch(error) {
    replayError.value = error.message
  }finally{
    replayingQuizId.value = null
  }
}

function formatDate(dateValue){
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(dateValue))
}

onMounted(loadQuizzes)

</script>

<template>
  <div id="dashboard">
    <div id="dashboard-content">
      <section id="header">
        <div>
          <p id="title-one">YOUR ADVENTURE LOG</p>
          <h1>Hey {{ currentUser?.display_name || 'User' }}, ready to roam?</h1>
          <p id="subtitle">A little curiosity goes a long way. Let's put it on the map.</p>
        </div>
        <span id="date">{{ today }}</span>
      </section>

      <section id="hero">
        <p>YOUR DAILY DOSE OF DISCOVERY</p>
        <h2>Big world.<br>Bigger brain energy.</h2>
        <p class="hero-desc">One quiz. A world of possibilities.</p>
        <button class="btn-solid" @click="$router.push('/quiz/setup')">Play a quiz &rarr;</button>
      </section>

      <section id="stats">
        <div class="stat-card">
          <p class="stat-title">Questions answered</p>
          <h2>{{isLoading ? '...' : answeredQuestions }}</h2>
          <p class="stat-desc">Accross all quiz attempts</p>
        </div>
        <div class="stat-card">
          <p class="stat-title">All-time accuracy</p>
          <h2>{{ isLoading ? '...' : accuracy }}</h2>
          <p class="stat-desc">Looking sharp, explorer</p>
        </div>
        <div class="stat-card">
          <p class="stat-title">Quizzes completed</p>
          <h2>{{ isLoading ? '...' : totalQuizzes }}</h2>
          <p class="stat-desc">Every round is a step forward</p>
        </div>
      </section>

      <section id="history">
        <div class="history-header">
          <h2>Your recent expeditions</h2>
          <span v-if="isLoading">Loading quiz history…</span>
          <span v-else-if="!errorMessage">
            Latest {{ quizzes.length }} of {{ totalQuizzes }}
          </span>
        </div>
        <p v-if="replayError" role="alert">{{ replayError }}</p>
        <table>
          <thead>
            <tr>
              <th>WHEN</th>
              <th>QUIZ SETUP</th>
              <th>SCORE</th>
              <th>STATUS</th>
              <th class="text-right">ACTION</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading">
              <td colspan="5">Loading your quiz activity…</td>
            </tr>

            <tr v-else-if="errorMessage">
              <td colspan="5">{{ errorMessage }}</td>
            </tr>

            <tr v-else-if="quizzes.length === 0">
              <td colspan="5">No quizzes yet. Start your first expedition!</td>
            </tr>

            <tr v-for="quiz in quizzes" :key="quiz.id">
              <td class="td-bold">{{ formatDate(quiz.created_at) }}</td>
              <td class="td-light">
                {{ quiz.regions?.length ? quiz.regions.join(', ') : 'All regions' }}
                &middot; {{ quiz.total_questions }} questions
              </td>
              <td class="td-bold">
                <span class="score-badge">{{ quiz.score }}%</span>
              </td>
              <td class="td-light">
                {{ quiz.status === 'completed' ? 'Completed' : 'In progress' }}
              </td>
              <td class="text-right">
                <button 
                  type="button"
                  class="btn-solid btn-small"
                  :disabled="replayingQuizId === quiz.id"
                  @click="replayQuiz(quiz)"
                >
                  {{ replayingQuizId === quiz.id ? 'Starting...' : 'Replay →' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </div>
</template>

<style scoped>
#dashboard {
  background-color: #f7f7f5;
}

#dashboard-content {  
  margin: 0 45px ;
  padding: 45px 0;
}

#header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 40px;
}

#title-one {
  font-size: 12px;
  font-weight: 700;
  color: #6c44e4;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

#header h1 {
  font-weight: 700;
  font-size: 3rem;
  color: #1a1a1a;
  margin: 0 0 8px 0;
  letter-spacing: -1px;
}

#subtitle {
  color: #555;
  font-size: 1.1rem;
  margin: 0;
}

#date {
  background-color: #ffffff;
  border-radius: 20px;
  font-weight: 700;
  padding: 8px 16px;
  font-size: 0.85rem;
  color: #1a1a1a;
}

#hero {
  padding: 40px;
  margin-bottom: 40px;
  border: 3px solid #1a1a1a;
  background-color: #f0ebfc;
  border-radius: 16px;
}

#hero p:first-child {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 12px;
  color: #1a1a1a;
}

#hero h2 {
  font-size: 3.5rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 12px 0;
  line-height: 1.1;
  letter-spacing: -1px;
}

.hero-desc {
  font-size: 1.1rem;
  color: #333;
  margin-bottom: 24px;
}

.btn-solid {
  background-color: #6c44e4;
  color: #ffffff;
  font-weight: 700;
  font-size: 1rem;
  padding: 12px 24px;
  border: 3px solid #1a1a1a;
  border-radius: 12px;
  box-shadow: 0 4px 0 #1a1a1a;
  cursor: pointer;
  transition: transform 0.1s, box-shadow 0.1s;
}

.btn-solid:active {
  transform: translateY(4px);
  box-shadow: 0 0 0 #1a1a1a;
}

.btn-small {
  padding: 8px 16px;
  font-size: 0.9rem;
}

#stats {
  display: flex;
  gap: 20px;
  margin-bottom: 40px;
}

.stat-card {
  padding: 24px;
  border: 3px solid #1a1a1a;
  border-radius: 16px;
  background-color: #ffffff;
  flex: 1;
}

.stat-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: #555;
  margin: 0 0 16px 0;
}

.stat-card h2 {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.stat-desc {
  font-size: 0.85rem;
  color: #777;
  margin: 0;
}

#history {
  padding: 24px;
  border: 3px solid #1a1a1a;
  border-radius: 16px;
  background-color: #ffffff;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.history-header h2 {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
  color: #1a1a1a;
}

.history-header span {
  font-size: 0.9rem;
  color: #777;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

th {
  font-size: 0.75rem;
  font-weight: 700;
  color: #777;
  text-transform: uppercase;
  padding-bottom: 12px;
  border-bottom: 1px solid #eaeaea;
}

td {
  padding: 16px 0;
  border-bottom: 1px solid #eaeaea;
}

tr:last-child td {
  border-bottom: none;
}

.td-bold {
  font-size: 0.95rem;
  font-weight: 700;
  color: #1a1a1a;
}

.td-light {
  font-weight: 500;
  color: #555;
}

.text-right {
  text-align: right;
}

.score-badge {
  background-color: #e6f9e6;
  color: #2d8a2d;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
}
</style>
