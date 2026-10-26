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
};
