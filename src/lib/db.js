import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'network_troubleshooting_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

/**
 * Compatibility adapter for SQLite-style getDb() calls.
 * Returns an object with MySQL-compatible methods (all, get, run).
 */
export async function getDb() {
  const connection = await pool.getConnection();
  
  return {
    all: async (sql, params = []) => {
      const [rows] = await connection.execute(sql, params);
      connection.release();
      return rows;
    },
    get: async (sql, params = []) => {
      const [rows] = await connection.execute(sql, params);
      connection.release();
      return rows[0];
    },
    run: async (sql, params = []) => {
      const [result] = await connection.execute(sql, params);
      connection.release();
      return { lastID: result.insertId, changes: result.affectedRows };
    }
  };
}

export default pool;
