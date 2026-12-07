const mysql = require("mysql2/promise");
const config = require("../config");

let pool;

const getPool = () => {
  if (!pool) {
    pool = mysql.createPool({ ...config.db, connectionLimit: 10 });
  }
  return pool;
};

const query = async (sql, params) => {
  const [rows] = await getPool().query(sql, params);
  return rows;
};

const close = async () => {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
};

module.exports = { query, close };
