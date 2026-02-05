const bcrypt = require('bcrypt');

// Script para generar hash de contraseñas
// Uso: node generate-hash.js

async function generateHash(password) {
  const saltRounds = 10;
  const hash = await bcrypt.hash(password, saltRounds);
  console.log(`Password: ${password}`);
  console.log(`Hash: ${hash}`);
  console.log('\nPuedes usar este hash en tu archivo seed.sql');
}

// Cambiar esta contraseña por la que necesites
const password = 'Password123';

generateHash(password).catch(console.error);
