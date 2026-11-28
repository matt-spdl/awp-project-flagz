import { randomUUID } from 'node:crypto'
import connection from '../../config/database.js'

// Fields returned in the list of attempts
const SUMMARY_FIELDS = `
  id, quiz_type, status, score, current_question_index, total_questions,
  continents, focus_undiscovered, last_answered_at, created_at, updated_at
`
function parseJson(value) {
  if (typeof value === 'string') return JSON.parse(value)
  return value
}

// Converts database row into object
function formatAttempt(row) {
  const attempt = {
    ...row,
    continents: parseJson(row.continents),
    focus_undiscovered: Boolean(row.focus_undiscovered),
  }

  if (row.questions !== undefined) attempt.questions = parseJson(row.questions)
  if (row.answers !== undefined) attempt.answers = parseJson(row.answers)

  return attempt
}

async function getCountriesForQuiz(continents) {
  let sql = `
    SELECT c_id AS id, c_name AS name, c_flag_url_svg AS flag_url_svg, c_region AS region
    FROM countries
    WHERE c_flag_url_svg IS NOT NULL`
  const params = []

  if (continents && continents.length > 0) {
    // c_continents is a JSON list (e.g. ["Europe", "Asia"]).
    // JSON_OVERLAPS is true if it contains at least one of the chosen continents.
    sql += ' AND JSON_OVERLAPS(c_continents, ?)'
    params.push(JSON.stringify(continents))
  }

  const [rows] = await connection.execute(sql, params)
  return rows
}

async function getMasteredCountryIds(userId) {
  const [rows] = await connection.execute(
    'SELECT country_id FROM user_mastered_countries WHERE user_id = ?',
    [userId],
  )
  return rows.map((row) => row.country_id)
}

async function addMasteredCountry(userId, countryId) {
  // does nothing if the country is mastered
  await connection.execute(
    'INSERT IGNORE INTO user_mastered_countries (user_id, country_id) VALUES (?, ?)',
    [userId, countryId],
  )
}

async function removeMasteredCountry(userId, countryId) {
  await connection.execute(
    'DELETE FROM user_mastered_countries WHERE user_id = ? AND country_id = ?',
    [userId, countryId],
  )
}

async function create({ userId, quizType, continents, focusUndiscovered, questions }) {
  const id = randomUUID()

  await connection.execute(
    `INSERT INTO quiz_attempts
       (id, user_id, quiz_type, total_questions, continents, focus_undiscovered, questions, answers)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      userId,
      quizType,
      questions.length,
      continents ? JSON.stringify(continents) : null,
      focusUndiscovered,
      JSON.stringify(questions),
      JSON.stringify([]),
    ],
  )

  return getById(id, userId)
}

// Returns the attempt only if it belongs to this user
async function getById(id, userId) {
  const [rows] = await connection.execute(
    'SELECT * FROM quiz_attempts WHERE id = ? AND user_id = ? LIMIT 1',
    [id, userId],
  )

  if (!rows[0]) return null
  return formatAttempt(rows[0])
}

async function search(userId, { status, page = 1, limit = 10 }) {
  const conditions = ['user_id = ?']
  const params = [userId]

  if (status) {
    conditions.push('status = ?')
    params.push(status)
  }

  const where = `WHERE ${conditions.join(' AND ')}`
  const offset = (page - 1) * limit

  const [countRows] = await connection.execute(
    `SELECT COUNT(*) AS total FROM quiz_attempts ${where}`,
    params,
  )

  const [rows] = await connection.execute(
    `SELECT ${SUMMARY_FIELDS}
     FROM quiz_attempts
     ${where}
     ORDER BY created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  )

  const total = Number(countRows[0].total)

  return {
    data: rows.map(formatAttempt),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  }
}

// Saves a new answer.
// "WHERE current_question_index = ?" makes sure the same question is not answered twice
// Returns false if nothing was updated.
async function saveAnswer(id, { answers, score, nextQuestionIndex, status, answeredIndex }) {
  const [result] = await connection.execute(
    `UPDATE quiz_attempts
     SET answers = ?, score = ?, current_question_index = ?, status = ?,
         last_answered_at = CURRENT_TIMESTAMP
     WHERE id = ? AND current_question_index = ?`,
    [JSON.stringify(answers), score, nextQuestionIndex, status, id, answeredIndex],
  )

  return result.affectedRows > 0
}

export {
  getCountriesForQuiz,
  getMasteredCountryIds,
  addMasteredCountry,
  removeMasteredCountry,
  create,
  getById,
  search,
  saveAnswer,
}
