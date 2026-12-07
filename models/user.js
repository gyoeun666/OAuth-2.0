const db = require("./db");

const COLUMNS =
  "id, email, name, provider, sns_id AS snsId, created_at AS createdAt";

const findById = async (id) => {
  const [user] = await db.query(`SELECT ${COLUMNS} FROM users WHERE id = ?`, [
    id,
  ]);
  return user;
};

const findBySnsId = async (provider, snsId) => {
  const [user] = await db.query(
    `SELECT ${COLUMNS} FROM users WHERE provider = ? AND sns_id = ?`,
    [provider, snsId],
  );
  return user;
};

const createUser = async ({ email, name, provider, snsId }) => {
  const result = await db.query(
    "INSERT INTO users (email, name, provider, sns_id) VALUES (?, ?, ?, ?)",
    [email, name, provider, snsId],
  );
  return findById(result.insertId);
};

module.exports = { findById, findBySnsId, createUser };
