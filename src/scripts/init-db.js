const mysql = require('mysql2/promise');
require('dotenv').config();

async function initDb() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
    });

    const dbName = process.env.DB_NAME || 'network_troubleshooting_db';

    console.log(`Creating database ${dbName} if not exists...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);

    console.log(`Using database ${dbName}...`);
    await connection.query(`USE \`${dbName}\`;`);

    // ── QUIZ table ──
    console.log('Creating QUIZ table if not exists...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS QUIZ (
        question_id INT AUTO_INCREMENT PRIMARY KEY,
        question_text TEXT NOT NULL,
        answer_option_1 VARCHAR(255) NOT NULL,
        answer_option_2 VARCHAR(255) NOT NULL,
        answer_option_3 VARCHAR(255) NOT NULL,
        answer_option_4 VARCHAR(255) NOT NULL,
        correct_answer VARCHAR(255) NOT NULL,
        tool VARCHAR(50) NOT NULL
      );
    `);

    // ── USERS table ──
    console.log('Creating USERS table if not exists...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS USERS (
        user_id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // ── QUIZ_RESULTS table ──
    console.log('Creating QUIZ_RESULTS table if not exists...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS QUIZ_RESULTS (
        result_id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL,
        tool VARCHAR(50) NOT NULL,
        score INT NOT NULL,
        total INT NOT NULL,
        percentage FLOAT NOT NULL,
        completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // ── Seed quiz questions ──
    const [quizRows] = await connection.query('SELECT COUNT(*) as count FROM QUIZ');
    if (quizRows[0].count === 0) {
      console.log('Seeding initial questions...');
      const seedData = [
        ['What does the ping command primarily test?', 'Bandwidth', 'Connectivity', 'File Transfer Speed', 'Encryption Strength', 'Connectivity', 'ping'],
        ['Which protocol does ping typically use?', 'TCP', 'UDP', 'ICMP', 'HTTP', 'ICMP', 'ping'],
        ['What information does traceroute provide?', 'Only the destination IP', 'The path packets take to a destination', 'The MAC address of the destination', 'The physical location of the server', 'The path packets take to a destination', 'traceroute'],
        ['How does nslookup help in troubleshooting?', 'It checks routing tables', 'It monitors open ports', 'It resolves domain names to IP addresses', 'It tests network speed', 'It resolves domain names to IP addresses', 'nslookup'],
        ['Which netstat flag displays all active connections and listening ports?', '-n', '-r', '-a', '-p', '-a', 'netstat'],
      ];

      for (const quiz of seedData) {
        await connection.query(
          `INSERT INTO QUIZ (question_text, answer_option_1, answer_option_2, answer_option_3, answer_option_4, correct_answer, tool) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          quiz
        );
      }
      console.log('Quiz seeding completed.');
    }

    // ── Seed default users ──
    const [userRows] = await connection.query('SELECT COUNT(*) as count FROM USERS');
    if (userRows[0].count === 0) {
      console.log('Seeding default users...');
      await connection.query(`INSERT INTO USERS (username, password, role) VALUES (?, ?, ?)`, ['admin', 'admin123', 'admin']);
      await connection.query(`INSERT INTO USERS (username, password, role) VALUES (?, ?, ?)`, ['user', 'user123', 'user']);
      console.log('Users seeding completed.');
    }

    console.log('Database initialization successful!');
    await connection.end();
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

initDb();
