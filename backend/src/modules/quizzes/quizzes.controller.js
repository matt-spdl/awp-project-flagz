import { HttpError } from '../../utils/http-error.js'
import { sendApiResponse } from '../../utils/api-response.js'
import * as quizzesRepository from './quizzes.repository.js'
import * as countriesRepository from '../countries/countries.repository.js'
import { QUIZ_TYPE, generateFlagQuestions } from './quizzes.generator.js'

function quizNotFound() {
  return new HttpError(404, 'QUIZ_NOT_FOUND', 'The requested quiz was not found.')
}

// For a "flag_choice" question not answered yet, the user only needs
// the flag to guess and the country names of the choices.
// We hide the country ids and the flags of the choices, otherwise the user could
// compare the flags and find the answer. They are sent after the answer.
// (Another quiz type would need its own function like this one.)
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

// Once a question is answered, we send the full question with the user's answer.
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

function formatAttempt(attempt) {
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

// POST /quizzes : generates a new quiz from the user's configuration
async function create(req, res) {
  const { question_count, continents, focus_undiscovered } = req.validated.body
  const userId = req.user.id

  const countries = await quizzesRepository.getCountriesForQuiz(continents)

  if (countries.length < question_count) {
    throw new HttpError(
      400,
      'NOT_ENOUGH_COUNTRIES',
      `Only ${countries.length} countries match these continents. Choose fewer questions or more continents.`,
    )
  }

  let masteredCountryIds = []
  if (focus_undiscovered) {
    masteredCountryIds = await quizzesRepository.getMasteredCountryIds(userId)
  }

  const questions = generateFlagQuestions({
    countries,
    questionCount: question_count,
    masteredCountryIds,
    focusUndiscovered: focus_undiscovered,
  })

  // We don't load the user before: the database already checks that the user exists
  // (foreign key quiz_attempts.user_id -> users.id). If the account was deleted after
  // the token was created, MySQL refuses the insert with ER_NO_REFERENCED_ROW_2.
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

// POST /quizzes/:id/replay : creates a new quiz with exactly the same questions
// (same countries, same choices) and the same configuration as an old quiz.
// The old quiz is not changed.
async function replay(req, res) {
  const userId = req.user.id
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

// GET /quizzes : list of the user's quizzes (without the questions)
async function search(req, res) {
  const result = await quizzesRepository.search(req.user.id, req.validated.query)

  return sendApiResponse(res, { data: result.data, meta: result.pagination })
}

// GET /quizzes/:id : one quiz with its questions.
async function getById(req, res) {
  const attempt = await quizzesRepository.getById(req.validated.params.id, req.user.id)

  if (!attempt) throw quizNotFound()

  return sendApiResponse(res, { data: formatAttempt(attempt) })
}

// POST /quizzes/:id/answers : answers the current question and returns the correct answer
async function answer(req, res) {
  const { id } = req.validated.params
  const { question_index, choice_id } = req.validated.body
  const userId = req.user.id

  const attempt = await quizzesRepository.getById(id, userId)

  if (!attempt) throw quizNotFound()

  if (attempt.status === 'completed') {
    throw new HttpError(409, 'QUIZ_ALREADY_COMPLETED', 'This quiz is already completed.')
  }

  // Questions must be answered in order, and only once
  if (question_index !== attempt.current_question_index) {
    throw new HttpError(
      409,
      'QUESTION_NOT_CURRENT',
      `You must answer question ${attempt.current_question_index}.`,
    )
  }

  const question = attempt.questions[question_index]

  // Object.hasOwn checks that choice_id is really one of the keys (A, B, C, D) of choices
  if (!Object.hasOwn(question.choices, choice_id)) {
    throw new HttpError(400, 'INVALID_CHOICE', 'This choice does not exist for this question.')
  }

  const isCorrect = choice_id === question.correct_choice_id

  // New list of answers and new score
  const newAnswer = {
    question_index,
    choice_id,
    is_correct: isCorrect,
    answered_at: new Date().toISOString(),
  }
  const answers = [...attempt.answers, newAnswer]

  const correctAnswers = answers.filter((item) => item.is_correct).length
  const score = Math.round((correctAnswers / answers.length) * 100)

  const nextQuestionIndex = question_index + 1
  const status = nextQuestionIndex >= attempt.total_questions ? 'completed' : 'in_progress'

  const saved = await quizzesRepository.saveAnswer(id, {
    answers,
    score,
    nextQuestionIndex,
    status,
    answeredIndex: question_index,
  })

  // Another request answered this question
  if (!saved) {
    throw new HttpError(409, 'QUESTION_NOT_CURRENT', 'This question has already been answered.')
  }

  // Update the list of countries mastered by the user
  const countryId = question.prompt.country_id
  if (isCorrect) {
    await quizzesRepository.addMasteredCountry(userId, countryId)
  } else {
    await quizzesRepository.removeMasteredCountry(userId, countryId)
  }

  // Data of the country to find to display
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
