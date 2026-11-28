import connection from '../../config/database.js'

const PUBLIC_FIELDS = `
  id,
  username,
  display_name,
  role,
  last_login_at,
  created_at,
  updated_at
`

const STATS_FIELDS = `
  (SELECT COUNT(*) FROM user_mastered_countries m WHERE m.user_id = users.id) AS mastered_countries,
  (SELECT COUNT(*) FROM countries) AS total_countries,
  (SELECT COUNT(*) FROM quiz_attempts q WHERE q.user_id = users.id) AS quizzes_played,
  (SELECT COUNT(*) FROM quiz_attempts q WHERE q.user_id = users.id AND q.status = 'completed') AS quizzes_completed,
  (SELECT COUNT(*) FROM quiz_attempts q WHERE q.user_id = users.id AND q.status = 'in_progress') AS quizzes_in_progress,
  (SELECT COALESCE(SUM(q.current_question_index), 0) FROM quiz_attempts q WHERE q.user_id = users.id) AS answered_questions,
  (SELECT ROUND(AVG(q.score)) FROM quiz_attempts q WHERE q.user_id = users.id AND q.status = 'completed') AS average_score
`

function formatUser(row) {
  if (!row) return null

  return {
    id: row.id,
    username: row.username,
    display_name: row.display_name,
    role: row.role,
    last_login_at: row.last_login_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
    stats: {
      mastered_countries: Number(row.mastered_countries),
      total_countries: Number(row.total_countries),
      quizzes_played: Number(row.quizzes_played),
      quizzes_completed: Number(row.quizzes_completed),
      quizzes_in_progress: Number(row.quizzes_in_progress),
      answered_questions: Number(row.answered_questions),
      average_score: row.average_score === null ? null : Number(row.average_score),
    },
  }
}

async function getById(id) {
  const [rows] = await connection.execute(
    `SELECT ${PUBLIC_FIELDS}, ${STATS_FIELDS}
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [id],
  )

  return formatUser(rows[0])
}

async function getByUsername(username) {
  const [rows] = await connection.execute(
    `SELECT ${PUBLIC_FIELDS}, ${STATS_FIELDS}
     FROM users
     WHERE username = ?
     LIMIT 1`,
    [username],
  )

  return formatUser(rows[0])
}

async function getForAuthentication(username) {
  const [rows] = await connection.execute(
    `SELECT id, username, display_name, password_hash, role
     FROM users
     WHERE username = ?
     LIMIT 1`,
    [username],
  )

  return rows[0] ?? null
}

async function create({ username, display_name, password_hash }) {
  await connection.execute(
    `INSERT INTO users (username, display_name, password_hash)
     VALUES (?, ?, ?)`,
    [username, display_name, password_hash],
  )

  return getByUsername(username)
}

async function search({
  id,
  username,
  display_name,
  role,
  created_from,
  created_to,
  last_login,
  page = 1,
  limit = 10,
}) {
  const conditions = []
  const params = []

  if (id) {
    conditions.push('id = ?')
    params.push(id)
  }

  if (username) {
    conditions.push('username = ?')
    params.push(username)
  }

  if (display_name) {
    conditions.push('display_name = ?')
    params.push(display_name)
  }

  if (role) {
    conditions.push('role = ?')
    params.push(role)
  }

  if (created_from) {
    conditions.push('created_at >= ?')
    params.push(created_from)
  }

  if (created_to) {
    conditions.push('created_at < DATE_ADD(?, INTERVAL 1 DAY)')
    params.push(created_to)
  }

  if (last_login === 'never') {
    conditions.push('last_login_at IS NULL')
  } else if (last_login === 'logged_in') {
    conditions.push('last_login_at IS NOT NULL')
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  const offset = (page - 1) * limit

  const [countRows] = await connection.execute(
    `SELECT COUNT(*) AS total
     FROM users
     ${where}`,
    params,
  )

  const [rows] = await connection.execute(
    `SELECT ${PUBLIC_FIELDS}, ${STATS_FIELDS}
     FROM users
     ${where}
     ORDER BY created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  )

  const total = Number(countRows[0].total)

  return {
    data: rows.map(formatUser),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  }
}

async function getPasswordHashById(id) {
  const [rows] = await connection.execute('SELECT password_hash FROM users WHERE id = ? LIMIT 1', [
    id,
  ])

  if (rows.length === 0) return null
  return rows[0].password_hash
}

async function updateLastLogin(id) {
  await connection.execute('UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?', [id])
}

async function update(id, { username, display_name, password_hash, role }) {
  const fields = []
  const values = []

  if (username !== undefined) {
    fields.push('username = ?')
    values.push(username)
  }

  if (display_name !== undefined) {
    fields.push('display_name = ?')
    values.push(display_name)
  }

  if (password_hash !== undefined) {
    fields.push('password_hash = ?')
    values.push(password_hash)
  }

  if (role !== undefined) {
    fields.push('role = ?')
    values.push(role)
  }

  if (fields.length === 0) {
    return getById(id)
  }

  values.push(id)

  await connection.execute(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values)

  return getById(id)
}

async function remove(id) {
  const [result] = await connection.execute(`DELETE FROM users WHERE id = ?`, [id])

  return result.affectedRows > 0
}

export {
  getById,
  getByUsername,
  getForAuthentication,
  create,
  search,
  getPasswordHashById,
  updateLastLogin,
  update,
  remove,
}
