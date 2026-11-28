import { HttpError } from '../../utils/http-error.js'
import { sendApiResponse } from '../../utils/api-response.js'
import * as quizzesRepository from './quizzes.repository.js'
import * as countriesRepository from '../countries/countries.repository.js'
import { QUIZ_TYPE, generateFlagQuestions } from './quizzes.generator.js'

function quizNotFound() {
  return new HttpError(404, 'QUIZ_NOT_FOUND', 'The requested quiz was not found.')
}

// A question the user has not answered yet must not give the answer away.
// If we sent the flags of the choices (or their country ids), anyone could compare them
// with the flag of the question and find the right one. So we only send the flag to guess
// and the country names of the 4 choices.
function hideFlagChoiceAnswer(question) {
  const hiddenChoices = {}

  for (const choiceId in question.choices) {
    hiddenChoices[choiceId] = { country_name: question.choices[choiceId].country_name }
  }

  return {
    index: question.index,
    type: question.type,
    prompt: { flag_url: question.prompt.flag_url },
    choices: hiddenChoices,
    correct_choice_id: null,
    answer: null,
  }
}

// Prepares one question for the user.
// Not answered yet: we hide the answer. Already answered: we send all information,
// with what the user chose, so the front can show the result.
function formatQuestion(question, answer) {
  if (!answer) return hideFlagChoiceAnswer(question)

  return {
    index: question.index,
    type: question.type,
    prompt: question.prompt,
    choices: question.choices,
    correct_choice_id: question.correct_choice_id,
    answer: {
      choice_id: answer.choice_id,
      is_correct: answer.is_correct,
      answered_at: answer.answered_at,
    },
  }
}

// Prepares a whole quiz for the user: its information and all its questions
function formatAttempt(attempt) {
  // For each question, we look for the user's answer (there is none if not answered yet)
  const questions = attempt.questions.map((question) => {
    const answer = attempt.answers.find((item) => item.question_index === question.index)
    return formatQuestion(question, answer)
  })

  const correctAnswers = attempt.answers.filter((answer) => answer.is_correct).length

  return {
    id: attempt.id,
    quiz_type: attempt.quiz_type,
    status: attempt.status,
    score: attempt.score,
    correct_answers: correctAnswers,
    answered_questions: attempt.answers.length,
    current_question_index: attempt.current_question_index,
    total_questions: attempt.total_questions,
    continents: attempt.continents,
    focus_undiscovered: attempt.focus_undiscovered,
    last_answered_at: attempt.last_answered_at,
    created_at: attempt.created_at,
    updated_at: attempt.updated_at,
    questions,
  }
}

// POST /quizzes: creates a new quiz from the settings chosen by the user
async function create(req, res) {
  const { question_count, continents, focus_undiscovered } = req.validated.body
  const userId = req.user.id

  // 1. We get the countries of the chosen continents (all of them if none is chosen)
  const countries = await quizzesRepository.getCountriesForQuiz(continents)

  // We can't ask 30 questions if the continents only have 27 countries
  if (countries.length < question_count) {
    const message = `Only ${countries.length} countries match these continents. Choose fewer questions or more continents.`
    throw new HttpError(400, 'NOT_ENOUGH_COUNTRIES', message)
  }

  // 2. We only need the countries the user already found when they want new countries first
  let masteredCountryIds = []
  if (focus_undiscovered) {
    masteredCountryIds = await quizzesRepository.getMasteredCountryIds(userId)
  }

  // 3. We create all the questions now, so the quiz never changes while the user plays
  const questions = generateFlagQuestions({
    countries,
    questionCount: question_count,
    masteredCountryIds,
    focusUndiscovered: focus_undiscovered,
  })

  // 4. We save the quiz in the database
  let attempt
  try {
    attempt = await quizzesRepository.create({
      userId,
      quizType: QUIZ_TYPE,
      continents: continents ?? null,
      focusUndiscovered: focus_undiscovered,
      questions,
    })
  } catch (error) {
    // The token can still be valid after the account was deleted.
    // The database then refuses the quiz, because the user does not exist anymore.
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      throw new HttpError(
        401,
        'UNAUTHENTICATED',
        'Your session is no longer valid. Please sign in again.',
      )
    }
    throw error
  }

  return sendApiResponse(res, { status: 201, data: formatAttempt(attempt) })
}

// POST /quizzes/:id/replay: plays an old quiz again, with exactly the same questions.
// We create a new quiz instead of resetting the old one, so the old score stays in the history.
async function replay(req, res) {
  const userId = req.user.id

  // We only find the quiz if it belongs to this user
  const source = await quizzesRepository.getById(req.validated.params.id, userId)

  if (!source) throw quizNotFound()

  const attempt = await quizzesRepository.create({
    userId,
    quizType: source.quiz_type,
    continents: source.continents,
    focusUndiscovered: source.focus_undiscovered,
    questions: source.questions,
  })

  return sendApiResponse(res, { status: 201, data: formatAttempt(attempt) })
}

// GET /quizzes: the list of the user's quizzes (without the questions, to keep it light)
async function search(req, res) {
  const result = await quizzesRepository.search(req.user.id, req.validated.query)

  return sendApiResponse(res, { data: result.data, meta: result.pagination })
}

// GET /quizzes/:id: one quiz with all its questions.
// The front uses it to start a quiz, to continue it later, and to show the summary at the end.
async function getById(req, res) {
  const attempt = await quizzesRepository.getById(req.validated.params.id, req.user.id)

  if (!attempt) throw quizNotFound()

  return sendApiResponse(res, { data: formatAttempt(attempt) })
}

// POST /quizzes/:id/answers: saves the user's answer to the current question
// and sends back the right answer.
async function answer(req, res) {
  const { id } = req.validated.params
  const { question_index, choice_id } = req.validated.body
  const userId = req.user.id

  // 1. We check that the user can answer this question
  const attempt = await quizzesRepository.getById(id, userId)

  if (!attempt) throw quizNotFound()

  if (attempt.status === 'completed') {
    throw new HttpError(409, 'QUIZ_ALREADY_COMPLETED', 'This quiz is already completed.')
  }

  // Questions are answered one by one, in order: the user can't skip one or answer twice
  if (question_index !== attempt.current_question_index) {
    throw new HttpError(
      409,
      'QUESTION_NOT_CURRENT',
      `You must answer question ${attempt.current_question_index}.`,
    )
  }

  const question = attempt.questions[question_index]

  // The choice must be one of the letters of this question (A, B, C or D).
  // We use Object.hasOwn and not "in", so a value like "constructor" is not accepted.
  if (!Object.hasOwn(question.choices, choice_id)) {
    throw new HttpError(400, 'INVALID_CHOICE', 'This choice does not exist for this question.')
  }

  // 2. We check the answer and calculate the new score
  const isCorrect = choice_id === question.correct_choice_id

  const newAnswer = {
    question_index,
    choice_id,
    is_correct: isCorrect,
    answered_at: new Date().toISOString(),
  }
  const answers = [...attempt.answers, newAnswer]

  // The score is the percentage of right answers among the questions answered so far
  const correctAnswers = answers.filter((item) => item.is_correct).length
  const score = Math.round((correctAnswers / answers.length) * 100)

  // After the last question, the quiz is completed
  const nextQuestionIndex = question_index + 1
  const status = nextQuestionIndex >= attempt.total_questions ? 'completed' : 'in_progress'

  // 3. We save the answer
  const saved = await quizzesRepository.saveAnswer(id, {
    answers,
    score,
    nextQuestionIndex,
    status,
    answeredIndex: question_index,
  })

  // Nothing was saved: another request (a double click for example) answered this question first
  if (!saved) {
    throw new HttpError(409, 'QUESTION_NOT_CURRENT', 'This question has already been answered.')
  }

  // 4. We update the countries the user has found.
  // A wrong answer removes the country, so "focus on undiscovered" will ask it again later.
  const countryId = question.prompt.country_id
  if (isCorrect) {
    await quizzesRepository.addMasteredCountry(userId, countryId)
  } else {
    await quizzesRepository.removeMasteredCountry(userId, countryId)
  }

  // 5. We send back the result, with all the information about the country to show it to the user
  const country = await countriesRepository.getById(countryId)

  return sendApiResponse(res, {
    data: {
      question_index,
      is_correct: isCorrect,
      selected_choice_id: choice_id,
      correct_choice_id: question.correct_choice_id,
      choices: question.choices,
      country,
      quiz: {
        status,
        score,
        correct_answers: correctAnswers,
        answered_questions: answers.length,
        current_question_index: nextQuestionIndex,
        total_questions: attempt.total_questions,
      },
    },
  })
}

export { create, replay, search, getById, answer }
