import connection from "../../config/database.js";

const PUBLIC_FIELDS = `
  id,
  username,
  display_name,
  role,
  last_login_at,
  created_at,
  updated_at
`;

async function getById(id) {
  const [rows] = await connection.execute(
    `SELECT ${PUBLIC_FIELDS}
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [id],
  );

  return rows[0] ?? null;
}

async function getByUsername(username) {
  const [rows] = await connection.execute(
    `SELECT ${PUBLIC_FIELDS}
     FROM users
     WHERE username = ?
     LIMIT 1`,
    [username],
  );

  return rows[0] ?? null;
}

async function getForAuthentication(username) {
  const [rows] = await connection.execute(
    `SELECT id, username, display_name, password_hash, role
     FROM users
     WHERE username = ?
     LIMIT 1`,
    [username],
  );

  return rows[0] ?? null;
}

async function create({ username, display_name, password_hash }) {
  await connection.execute(
    `INSERT INTO users (username, display_name, password_hash)
     VALUES (?, ?, ?)`,
    [username, display_name, password_hash],
  );

  return getByUsername(username);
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
  const conditions = [];
  const params = [];

  if (id) {
    conditions.push("id = ?");
    params.push(id);
  }

  if (username) {
    conditions.push("username = ?");
    params.push(username);
  }

  if (display_name) {
    conditions.push("display_name = ?");
    params.push(display_name);
  }

  if (role) {
    conditions.push("role = ?");
    params.push(role);
  }

  if (created_from) {
    conditions.push("created_at >= ?");
    params.push(created_from);
  }

  if (created_to) {
    conditions.push("created_at < DATE_ADD(?, INTERVAL 1 DAY)");
    params.push(created_to);
  }

  if (last_login === "never") {
    conditions.push("last_login_at IS NULL");
  } else if (last_login === "logged_in") {
    conditions.push("last_login_at IS NOT NULL");
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const offset = (page - 1) * limit;

  const [countRows] = await connection.execute(
    `SELECT COUNT(*) AS total
     FROM users
     ${where}`,
    params,
  );

  const [rows] = await connection.execute(
    `SELECT ${PUBLIC_FIELDS}
     FROM users
     ${where}
     ORDER BY created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  const total = Number(countRows[0].total);

  return {
    data: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function getPasswordHashById(id) {
  const [rows] = await connection.execute(
    "SELECT password_hash FROM users WHERE id = ? LIMIT 1",
    [id],
  );

  return rows[0]?.password_hash ?? null;
}

async function updateLastLogin(id) {
  await connection.execute(
    "UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?",
    [id],
  );
}

async function update(id, { username, display_name, password_hash, role }) {
  const fields = [];
  const values = [];

  if (username !== undefined) {
    fields.push("username = ?");
    values.push(username);
  }

  if (display_name !== undefined) {
    fields.push("display_name = ?");
    values.push(display_name);
  }

  if (password_hash !== undefined) {
    fields.push("password_hash = ?");
    values.push(password_hash);
  }

  if (role !== undefined) {
    fields.push("role = ?");
    values.push(role);
  }

  if (fields.length === 0) {
    return getById(id);
  }

  values.push(id);

  await connection.execute(
    `UPDATE users SET ${fields.join(", ")} WHERE id = ?`,
    values,
  );

  return getById(id);
}

async function remove(id) {
  const [result] = await connection.execute(`DELETE FROM users WHERE id = ?`, [
    id,
  ]);

  return result.affectedRows > 0;
}

// Statistics of several users at once, computed from the quiz tables.
// Always 3 queries, whatever the number of users (no query per user).
// Returns an object: { userId: { mastered_countries, quizzes_played, ... } }
async function getStatsByUserIds(userIds) {
  const statsByUserId = {};

  if (userIds.length === 0) return statsByUserId;

  // One "?" per user: "user_id IN (?, ?, ?)"
  const placeholders = userIds.map(() => "?").join(", ");

  const [quizRows] = await connection.execute(
    `SELECT
       user_id,
       COUNT(*) AS quizzes_played,
       SUM(status = 'completed') AS quizzes_completed,
       SUM(status = 'in_progress') AS quizzes_in_progress,
       SUM(current_question_index) AS answered_questions,
       AVG(CASE WHEN status = 'completed' THEN score END) AS average_score
     FROM quiz_attempts
     WHERE user_id IN (${placeholders})
     GROUP BY user_id`,
    userIds,
  );

  const [masteredRows] = await connection.execute(
    `SELECT user_id, COUNT(*) AS total
     FROM user_mastered_countries
     WHERE user_id IN (${placeholders})
     GROUP BY user_id`,
    userIds,
  );

  const [countryRows] = await connection.execute(
    "SELECT COUNT(*) AS total FROM countries",
  );
  const totalCountries = Number(countryRows[0].total);

  // Default values: a user who never played has no row in the results above
  for (const userId of userIds) {
    statsByUserId[userId] = {
      mastered_countries: 0,
      total_countries: totalCountries,
      quizzes_played: 0,
      quizzes_completed: 0,
      quizzes_in_progress: 0,
      answered_questions: 0,
      average_score: null, // average of the completed quizzes, null if none
    };
  }

  // MySQL returns SUM/AVG as text: we convert them to numbers
  for (const row of quizRows) {
    const stats = statsByUserId[row.user_id];
    stats.quizzes_played = Number(row.quizzes_played);
    stats.quizzes_completed = Number(row.quizzes_completed);
    stats.quizzes_in_progress = Number(row.quizzes_in_progress);
    stats.answered_questions = Number(row.answered_questions);
    if (row.average_score !== null) {
      stats.average_score = Math.round(Number(row.average_score));
    }
  }

  for (const row of masteredRows) {
    statsByUserId[row.user_id].mastered_countries = Number(row.total);
  }

  return statsByUserId;
}

export {
  getStatsByUserIds,
  getById,
  getByUsername,
  getForAuthentication,
  create,
  search,
  getPasswordHashById,
  updateLastLogin,
  update,
  remove,
};
