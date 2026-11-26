<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { request } from '../../utils/request.js'

const route = useRoute()
const router = useRouter()

const quiz = ref(null)
const isLoading = ref(true)
const errorMessage = ref('')

async function loadQuiz(){
    try{
        const {data} = await request(`/quizzes/${route.params.quizId}`)
        quiz.value = data
    } catch(error){
        errorMessage.value = error.message
    } finally {
        isLoading.value = false
    }
}

onMounted(loadQuiz)
</script>

<template>
    <main class="recap-page">
        <div class="recap-content">
            <p v-if="isLoading">Loading results...</p>
            <p v-else-if="errorMessage" role="alert">{{ errorMessage }}</p>

            <template v-else-if="quiz">
                <section class="results-hero">
                    <div class="score-circle">
                        <strong>{{ quiz.score }}%</strong>
                        <span>
                            {{ quiz.correct_answers }} of {{ quiz.total_questions }} correct
                        </span>
                    </div>

                    <div class="hero-copy">
                        <p class="eyebrow">QUIZ COMPLETE</p>
                        <h1>Quiz results</h1>
                        <div class="quiz-pills">
                            <span>
                                Flag quiz
                            </span>
                            <span>
                                {{ quiz.regions?.length ? quiz.regions.join(', ') : 'All regions' }}
                            </span>
                            <span>
                                {{ quiz.total_questions }} questions
                            </span>
                        </div>
                    </div>
                    <div class="hero-actions">
                        <button type="button" @click="router.push('/quiz/setup')">
                            Change quiz settings
                        </button>
                        <button type="button" @click="router.push('/dashboard')">
                            Dashboard
                        </button>
                    </div>
                </section>
                <section class="answer-review">
                    <div class="review-header">
                        <div>
                            <h2>Let's retrace your steps.</h2>
                            <p>Compare your answer with the correct country.</p>
                        </div>
                        <span>{{ quiz.answered_questions }} answers</span>
                    </div>
                    <div class="review-table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Correct answer</th>
                                    <th>Your answer</th>
                                    <th>Result</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr
                                    v-for="question in quiz.questions"
                                    :key="question.index"
                                    :class="{'review-row-missed': question.answer && !question.answer.is_correct }"
                                >
                                    <td>
                                        {{ String(question.index +1).padStart(2, '0') }}
                                    </td>
                                    <td>
                                        <RouterLink
                                            class="country-link"
                                            :to="`/countries/${question.choices[question.correct_choice_id]?.country_id}`"
                                        >
                                            <img
                                            :src="question.choices[question.correct_choice_id]?.flag_url"
                                            :alt="`${question.choices[question.correct_choice_id]?.country_name} flag`"
                                            />
                                            {{ question.choices[question.correct_choice_id]?.country_name }}
                                            <span class="country-link-icon" aria-hidden="true">↗︎</span>
                                        </RouterLink>
                                    </td>
                                    <td>
                                        <template v-if="question.answer">
                                            <img
                                                :src="question.choices[question.answer.choice_id]?.flag_url"
                                                :alt="`${question.choices[question.answer.choice_id]?.country_name} flag`"
                                            />
                                            {{ question.choices[question.answer.choice_id]?.country_name }}
                                        </template>
                                        <span v-else>Not answered</span>
                                    </td>

                                    <td>
                                        {{ question.answer?.is_correct ? 'Correct' : question.answer ? 'Missed' : 'Not answered' }}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </section>
            </template>
        </div>
    </main>
</template>

<style scoped>
.recap-page {
  min-height: 100vh;
  background: #f7f7f5;
}

.recap-content {
  width: min(1200px, calc(100% - 48px));
  margin: 0 auto;
  padding: 32px 0 56px;
}

.results-hero {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr) auto;
  align-items: center;
  gap: 24px;
  padding: 24px;
  background: #e7deff;
  border: 2px solid #111827;
  border-radius: 20px;
  box-shadow: 3px 3px 0 #111827;
}

.score-circle {
  width: 120px;
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background: #fff;
  border: 2px solid #111827;
  border-radius: 50%;
  text-align: center;
}

.score-circle strong {
  color: #111827;
  font-size: 2rem;
  line-height: 1;
}

.score-circle span {
  color: #4b5563;
  font-size: 0.65rem;
  font-weight: 800;
  text-transform: uppercase;
}

.eyebrow {
  margin: 0 0 6px;
  color: #6d28d9;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.hero-copy h1 {
  margin: 0 0 12px;
  color: #111827;
  font-size: clamp(1.8rem, 4vw, 2.5rem);
}

.quiz-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.quiz-pills span {
  padding: 6px 10px;
  color: #111827;
  background: #fff;
  border: 1px solid #d6c9f4;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 700;
}

.hero-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.hero-actions button {
  min-width: 160px;
  padding: 10px 14px;
  color: #fff;
  background: #6d28d9;
  border: 2px solid #111827;
  border-radius: 10px;
  box-shadow: 2px 2px 0 #111827;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.hero-actions button:hover {
  background: #5521ad;
}

@media (max-width: 760px) {
  .results-hero {
    grid-template-columns: 96px minmax(0, 1fr);
    gap: 18px;
    padding: 20px;
  }

  .score-circle {
    width: 96px;
  }

  .hero-actions {
    grid-column: 1 / -1;
    flex-direction: row;
  }

  .hero-actions button {
    flex: 1;
    min-width: 0;
  }
}

@media (max-width: 520px) {
  .recap-content {
    width: calc(100% - 32px);
    padding-top: 24px;
  }

  .results-hero {
    grid-template-columns: 1fr;
    justify-items: center;
    text-align: center;
  }

  .hero-actions {
    width: 100%;
    flex-direction: column;
  }

  .hero-copy {
    width: 100%;
  }

  .quiz-pills {
    justify-content: center;
  }
}

.answer-review img {
  width: 22px;
  height: 16px;
  margin-right: 6px;
  object-fit: contain;
  vertical-align: middle;
  border: 1px solid #ddd;
  border-radius: 2px;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 18px;
}

.review-header h2 {
  margin: 0 0 6px;
  color: #111827;
  font-size: 1.4rem;
}

.review-header p {
  margin: 0;
  color: #6b7280;
  font-size: 0.9rem;
}

.review-header > span {
  flex: 0 0 auto;
  padding: 6px 10px;
  color: #4c1d95;
  background: #e7deff;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 700;
}

.review-table-wrap {
  overflow-x: auto;
}

.answer-review table {
  width: 100%;
  min-width: 620px;
  border-collapse: separate;
  border-spacing: 0 6px;
  text-align: left;
}

.answer-review th {
  padding: 0 10px 8px;
  color: #6b7280;
  font-size: 0.7rem;
  text-transform: uppercase;
}

.answer-review td {
  padding: 10px;
  color: #374151;
  background: #f7f7f5;
  font-size: 0.85rem;
  white-space: nowrap;
}

.answer-review td:first-child {
  border-radius: 9px 0 0 9px;
}

.answer-review td:last-child {
  border-radius: 0 9px 9px 0;
}

.answer-review img {
  width: 30px;
  height: 20px;
  margin-right: 6px;
  object-fit: contain;
  vertical-align: middle;
  border: 1px solid #ddd;
  border-radius: 2px;
}

.review-row-missed td {
  background: #fce7e7;
}

.review-row-missed td:last-child {
  color: #b42318;
  font-weight: 700;
}

.answer-review tr:not(.review-row-missed) td:last-child {
  color: #287a4b;
  font-weight: 700;
}

@media (max-width: 600px) {
  .answer-review {
    padding: 16px;
  }

  .review-header {
    align-items: flex-start;
    flex-direction: column;
  }
}

.country-link {
  display: inline-flex;
  align-items: center;
  color: inherit;
  font-weight: 600;
  text-decoration: none;
}

.country-link:hover {
  color: #6d28d9;
  text-decoration: underline;
}

.country-link:focus-visible {
  outline: 3px solid #c4b5fd;
  outline-offset: 3px;
  border-radius: 3px;
}

.country-link img {
  margin-right: 6px;
}
</style>
