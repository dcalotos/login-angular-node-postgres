const bcrypt = require('bcrypt');
const pool = require('../config/database');

const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validación de entrada
    if (!username || !email || !password) {
      return res.status(400).json({ 
        code: 'MISSING_FIELDS',
        message: 'Username, email and password are required' 
      });
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        code: 'INVALID_EMAIL',
        message: 'Invalid email format' 
      });
    }

    // Validar longitud de contraseña
    if (password.length < 6) {
      return res.status(400).json({ 
        code: 'PASSWORD_TOO_SHORT',
        message: 'Password must be at least 6 characters long' 
      });
    }

    // Validar longitud de username
    if (username.length < 3 || username.length > 50) {
      return res.status(400).json({ 
        code: 'INVALID_USERNAME',
        message: 'Username must be between 3 and 50 characters' 
      });
    }

    // Verificar si el email ya existe
    const emailCheck = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (emailCheck.rows.length > 0) {
      return res.status(409).json({ 
        code: 'EMAIL_EXISTS',
        message: 'Email already registered' 
      });
    }

    // Verificar si el username ya existe
    const usernameCheck = await pool.query(
      'SELECT id FROM users WHERE username = $1',
      [username]
    );

    if (usernameCheck.rows.length > 0) {
      return res.status(409).json({ 
        code: 'USERNAME_EXISTS',
        message: 'Username already taken' 
      });
    }

    // Hash de contraseña
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    // Insertar usuario
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash) 
       VALUES ($1, $2, $3) 
       RETURNING id, username, email, created_at`,
      [username, email, password_hash]
    );

    const newUser = result.rows[0];

    // Respuesta exitosa
    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        created_at: newUser.created_at
      }
    });

  } catch (error) {
    console.error('Error in registration:', error);
    res.status(500).json({ 
      code: 'INTERNAL_ERROR',
      message: 'Internal server error' 
    });
  }
};

module.exports = {
  register
};
