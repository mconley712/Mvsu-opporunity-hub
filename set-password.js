// Usage: node set-password.js email
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const readline = require('readline').createInterface({ input: process.stdin, output: process.stdout });
readline.question('New password (8+ characters, visible as you type): ', async pw => {
  readline.close();
  if (pw.length < 8) return console.log('Too short.');
  const db = await mysql.createConnection({ host: '127.0.0.1', user: 'root', password: 'hubpass',
    database: 'opportunity_hub', allowPublicKeyRetrieval: true });
  const [r] = await db.execute('UPDATE users SET PasswordHash=? WHERE Email=?',
    [await bcrypt.hash(pw, 10), process.argv[2] || '']);
  console.log(r.affectedRows ? 'Password set.' : 'No user with that email.');
  await db.end();
});
