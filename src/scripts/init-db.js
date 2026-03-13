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

    // ── Refresh and Seed quiz questions ──
    console.log('Refreshing quiz data...');
    await connection.query('TRUNCATE TABLE QUIZ');
    
    const seedData = [
      // --- PING QUIZ ---
      ['What does the ping command primarily test?', 'Bandwidth', 'Connectivity', 'File Transfer Speed', 'Encryption Strength', 'Connectivity', 'ping'],
      ['Which protocol does ping typically use?', 'TCP', 'UDP', 'ICMP', 'HTTP', 'ICMP', 'ping'],
      ['What does a "Request Timed Out" message in ping usually indicate?', 'The target is reachable but slow', 'The target is unreachable or blocked by a firewall', 'The packets were too large', 'The target is responding too fast', 'The target is unreachable or blocked by a firewall', 'ping'],
      ['What is the purpose of the TTL value in a ping response?', 'To measure bandwidth', 'To prevent packets from looping indefinitely', 'To specify the packet size', 'To encrypt the data', 'To prevent packets from looping indefinitely', 'ping'],
      
      // --- TRACEROUTE QUIZ ---
      ['What information does traceroute provide?', 'Only the destination IP', 'The path packets take to a destination', 'The MAC address of the destination', 'The physical location of the server', 'The path packets take to a destination', 'traceroute'],
      ['In traceroute, what does an asterisk (*) signify?', 'A healthy hop', 'A response was received too quickly', 'A hop did not respond within the timeout period', 'The destination was reached', 'A hop did not respond within the timeout period', 'traceroute'],
      ['How does traceroute identify network bottlenecks?', 'By measuring total bandwidth', 'By showing latency at each individual hop', 'By encrypting the packets', 'By bypassing the ISP', 'By showing latency at each individual hop', 'traceroute'],
      ['Which layer of the OSI model does the tracert/traceroute tool primarily operate on?', 'Physical', 'Data Link', 'Network', 'Application', 'Network', 'traceroute'],

      // --- NSLOOKUP QUIZ ---
      ['How does nslookup help in troubleshooting?', 'It checks routing tables', 'It monitors open ports', 'It resolves domain names to IP addresses', 'It tests network speed', 'It resolves domain names to IP addresses', 'nslookup'],
      ['Which DNS record type is used for mail server information?', 'A Record', 'CNAME Record', 'MX Record', 'TXT Record', 'MX Record', 'nslookup'],
      ['What error is returned by nslookup if a domain name does not exist?', 'SERVFAIL', 'NXDOMAIN', 'REFUSED', 'TIMEOUT', 'NXDOMAIN', 'nslookup'],
      ['Can nslookup be used to find the IP address of a specific DNS server?', 'No, only domains', 'Yes, it can query any DNS server', 'Only for local domains', 'Only with administrator privileges', 'Yes, it can query any DNS server', 'nslookup'],

      // --- NETSTAT QUIZ ---
      ['Which netstat flag displays all active connections and listening ports?', '-n', '-r', '-a', '-p', '-a', 'netstat'],
      ['What does the "LISTENING" state in netstat indicate?', 'A connection is currently active', 'The port is open and waiting for connections', 'The connection is closing', 'The packet was dropped', 'The port is open and waiting for connections', 'netstat'],
      ['Can netstat show which executable is using a specific port?', 'No, never', 'Yes, using the -b flag (on Windows)', 'Only for HTTP traffic', 'Only for local connections', 'Yes, using the -b flag (on Windows)', 'netstat'],
      ['Which protocol type can netstat monitor?', 'TCP only', 'UDP only', 'Both TCP and UDP', 'Only ICMP', 'Both TCP and UDP', 'netstat'],

      // --- BEST PRACTICES QUIZ ---
      ['Why is regular network monitoring important?', 'To increase internet speed', 'To catch potential issues before they cause downtime', 'To block all external traffic', 'To bypass firewall rules', 'To catch potential issues before they cause downtime', 'best-practices'],
      ['Which of the following is a security best practice for network devices?', 'Using default passwords', 'Disabling all firewalls', 'Applying regular firmware updates', 'Enabling telnet for all users', 'Applying regular firmware updates', 'best-practices'],
      ['What is the benefit of maintaining an up-to-date network diagram?', 'It makes the network faster', 'It aids in rapid troubleshooting and planning', 'It acts as a backup for data', 'It replaces the need for a firewall', 'It aids in rapid troubleshooting and planning', 'best-practices'],

      // --- TCP/IP STACK QUIZ ---
      ['Which layer of the TCP/IP stack is responsible for end-to-end communication?', 'Application', 'Transport', 'Network', 'Link', 'Transport', 'tcp-ip'],
      ['What is a primary protocol used in the Application Layer?', 'TCP', 'IP', 'HTTP', 'Ethernet', 'HTTP', 'tcp-ip'],
      ['Which layer handles IP addressing and routing?', 'Link Layer', 'Network Layer', 'Transport Layer', 'Application Layer', 'Network Layer', 'tcp-ip'],
      ['What is the difference between TCP and UDP?', 'TCP is faster, UDP is reliable', 'TCP is reliable, UDP is faster', 'Both are the same', 'UDP is only for text', 'TCP is reliable, UDP is faster', 'tcp-ip'],

      // --- GENERAL/HOME QUIZ ---
      ['What is the first step in the basic network troubleshooting process?', 'Checking the physical layer', 'Reinstalling the OS', 'Replacing the router', 'Running a security scan', 'Checking the physical layer', 'general'],
      ['If you can ping an IP address but not a domain name, where is the problem likely located?', 'The router', 'The ISP', 'DNS Resolution', 'The local computer\'s CPU', 'DNS Resolution', 'general'],
      ['Which tool would you use to see if a specific port is open on your machine?', 'Ping', 'Traceroute', 'Netstat', 'NSLookup', 'Netstat', 'general'],
    ];

    for (const quiz of seedData) {
      await connection.query(
        `INSERT INTO QUIZ (question_text, answer_option_1, answer_option_2, answer_option_3, answer_option_4, correct_answer, tool) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        quiz
      );
    }
    console.log('Quiz seeding completed.');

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
