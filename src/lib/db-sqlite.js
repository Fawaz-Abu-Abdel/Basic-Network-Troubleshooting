import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';

// This is a fallback SQLite database connection pool for demonstration purposes.
// It will be used if MySQL is not available or configured.
let dbRef = null;

export async function getDb() {
  if (dbRef) return dbRef;
  
  dbRef = await open({
    filename: path.join(process.cwd(), 'network_troubleshooting.sqlite'),
    driver: sqlite3.Database
  });
  
  return dbRef;
}

// Create a wrapper that behaves similarly to mysql2 pool.query
const pool = {
  query: async (sql, params = []) => {
    const db = await getDb();
    
    // SQLite uses slightly different parameter binding for INSERT/UPDATE
    // but for simple ? replacements, it's mostly compatible.
    
    if (sql.trim().toUpperCase().startsWith('SELECT')) {
      const rows = await db.all(sql, params);
      return [rows]; // Wrap in array to match mysql2 [rows, fields] destructuring
    } else if (sql.trim().toUpperCase().startsWith('INSERT')) {
      const result = await db.run(sql, params);
      return [{ insertId: result.lastID }];
    } else {
      await db.run(sql, params);
      return [{}]; // Dummy result for UPDATE/DELETE
    }
  }
};

export { getDb };
export default pool;
