/**
 * Password Hash Generator
 * 
 * Usage: node hash-password.js <password>
 * Example: node hash-password.js admin123
 */

const bcrypt = require('bcryptjs');

const password = process.argv[2];

if (!password) {
  console.error('❌ Error: Please provide a password');
  console.log('\nUsage: node hash-password.js <password>');
  console.log('Example: node hash-password.js admin123');
  process.exit(1);
}

const saltRounds = 12;
const hash = bcrypt.hashSync(password, saltRounds);

console.log('✅ Password hashed successfully!\n');
console.log('Password:', password);
console.log('Hash:', hash);
console.log('\nYou can use this hash in Prisma Studio or SQL queries.');
