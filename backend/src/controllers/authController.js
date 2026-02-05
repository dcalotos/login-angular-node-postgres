const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const login = async (req, res) => {
  try {
    const { usernameOrEmail, password } = req.body;

    // Validación de entrada
    if (!usernameOrEmail || !password) {
      return res.status(400).json({ 
        code: 'MISSING_FIELDS',
        message: 'Username/email and password are required' 
      });
    }

    // Buscar usuario por username o email
    const query = `
      SELECT id, username, email, password_hash 
      FROM users 
      WHERE username = $1 OR email = $1
    `;
    const result = await pool.query(query, [usernameOrEmail]);

    // Usuario no encontrado
    if (result.rows.length === 0) {
      return res.status(404).json({ code: 'USER_NOT_FOUND' });
    }

    const user = result.rows[0];

    // Verificar contraseña
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    
    if (!isValidPassword) {
      return res.status(401).json({ code: 'INVALID_CREDENTIALS' });
    }

    // Generar JWT
    const token = jwt.sign(
      { 
        id: user.id, 
        username: user.username,
        email: user.email 
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Respuesta exitosa
    res.status(200).json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Error in login:', error);
    res.status(500).json({ 
      code: 'INTERNAL_ERROR',
      message: 'Internal server error' 
    });
  }
};

module.exports = {
  login
};
