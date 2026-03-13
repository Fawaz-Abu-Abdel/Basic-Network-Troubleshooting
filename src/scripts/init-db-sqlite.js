const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

async function initDb() {
  try {
    const dbPath = path.join(__dirname, '../../network_troubleshooting.sqlite');
    console.log(`Initializing SQLite Database at: ${dbPath}`);

    const db = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });

    // ── QUIZ table ──
    console.log('Creating QUIZ table if not exists...');
    await db.exec(`
      CREATE TABLE IF NOT EXISTS QUIZ (
        question_id INTEGER PRIMARY KEY AUTOINCREMENT,
        question_text TEXT NOT NULL,
        answer_option_1 TEXT NOT NULL,
        answer_option_2 TEXT NOT NULL,
        answer_option_3 TEXT NOT NULL,
        answer_option_4 TEXT NOT NULL,
        correct_answer TEXT NOT NULL,
        tool TEXT NOT NULL
      );
    `);

    // ── USERS table ──
    console.log('Creating USERS table if not exists...');
    await db.exec(`
      CREATE TABLE IF NOT EXISTS USERS (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        created_at TEXT DEFAULT (datetime('now'))
      );
    `);

    // ── QUIZ_RESULTS table ──
    console.log('Creating QUIZ_RESULTS table if not exists...');
    await db.exec(`
      CREATE TABLE IF NOT EXISTS QUIZ_RESULTS (
        result_id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        tool TEXT NOT NULL,
        score INTEGER NOT NULL,
        total INTEGER NOT NULL,
        percentage REAL NOT NULL,
        completed_at TEXT DEFAULT (datetime('now'))
      );
    `);

    // ── Seed quiz questions ──
    const quizRow = await db.get('SELECT COUNT(*) as count FROM QUIZ');
    if (quizRow.count === 0) {
      console.log('Seeding initial questions...');
      const seedData = [
        ['What does the ping command primarily test?', 'Bandwidth', 'Connectivity', 'File Transfer Speed', 'Encryption Strength', 'Connectivity', 'ping'],
        ['Which protocol does ping typically use?', 'TCP', 'UDP', 'ICMP', 'HTTP', 'ICMP', 'ping'],
        ['What information does traceroute provide?', 'Only the destination IP', 'The path packets take to a destination', 'The MAC address of the destination', 'The physical location of the server', 'The path packets take to a destination', 'traceroute'],
        ['How does nslookup help in troubleshooting?', 'It checks routing tables', 'It monitors open ports', 'It resolves domain names to IP addresses', 'It tests network speed', 'It resolves domain names to IP addresses', 'nslookup'],
        ['Which netstat flag displays all active connections and listening ports?', '-n', '-r', '-a', '-p', '-a', 'netstat'],
      ];

      const stmt = await db.prepare(
        `INSERT INTO QUIZ (question_text, answer_option_1, answer_option_2, answer_option_3, answer_option_4, correct_answer, tool) VALUES (?, ?, ?, ?, ?, ?, ?)`
      );

      for (const quiz of seedData) {
        await stmt.run(quiz);
      }
      await stmt.finalize();
      console.log('Quiz seeding completed.');
    } else {
      console.log('Questions already exist. Skipping seed.');
    }

    // ── Seed default users ──
    const usersRow = await db.get('SELECT COUNT(*) as count FROM USERS');
    if (usersRow.count === 0) {
      console.log('Seeding default users...');
      await db.run(`INSERT INTO USERS (username, password, role) VALUES (?, ?, ?)`, ['admin', 'admin123', 'admin']);
      await db.run(`INSERT INTO USERS (username, password, role) VALUES (?, ?, ?)`, ['user', 'user123', 'user']);
      console.log('Users seeding completed.');
    } else {
      console.log('Users already exist. Skipping seed.');
    }

    console.log('Database initialization successful!');
    await db.close();
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

initDb();
