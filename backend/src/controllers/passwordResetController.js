const bcrypt = require('bcrypt');
const crypto = require('crypto');
const pool = require('../config/database');

/**
 * Solicitar recuperación de contraseña
 * Genera un token de recuperación válido por 24 horas
 */
const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ 
        code: 'MISSING_EMAIL',
        message: 'Email is required' 
      });
    }

    // Buscar usuario por email
    const userQuery = await pool.query(
      'SELECT id, username, email FROM users WHERE email = $1',
      [email]
    );

    // Por seguridad, siempre devolvemos éxito aunque el email no exista
    // Esto previene que atacantes descubran qué emails están registrados
    if (userQuery.rows.length === 0) {
      return res.status(200).json({ 
        message: 'If the email exists, a reset link has been sent' 
      });
    }

    const user = userQuery.rows[0];

    // Generar token único
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 horas

    // Invalidar tokens anteriores del usuario
    await pool.query(
      'UPDATE password_reset_tokens SET used = TRUE WHERE user_id = $1 AND used = FALSE',
      [user.id]
    );

    // Guardar token en la base de datos
    await pool.query(
      'INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
      [user.id, token, expiresAt]
    );

    // En producción, aquí enviarías un email con el token
    // Por ahora, lo retornamos en la respuesta (solo para desarrollo)
    const resetLink = `http://localhost:4200/reset-password?token=${token}`;

    console.log(`Password reset link for ${email}: ${resetLink}`);

    res.status(200).json({ 
      message: 'If the email exists, a reset link has been sent',
      // En producción, NO incluir esto:
      resetLink: resetLink,
      devNote: 'In production, this link would be sent via email'
    });

  } catch (error) {
    console.error('Error in password reset request:', error);
    res.status(500).json({ 
      code: 'INTERNAL_ERROR',
      message: 'Internal server error' 
    });
  }
};

/**
 * Restablecer contraseña usando el token
 */
const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ 
        code: 'MISSING_FIELDS',
        message: 'Token and new password are required' 
      });
    }

    // Validar longitud de contraseña
    if (newPassword.length < 6) {
      return res.status(400).json({ 
        code: 'PASSWORD_TOO_SHORT',
        message: 'Password must be at least 6 characters long' 
      });
    }

    // Buscar token válido
    const tokenQuery = await pool.query(
      `SELECT prt.id, prt.user_id, prt.expires_at, prt.used, u.email 
       FROM password_reset_tokens prt
       JOIN users u ON prt.user_id = u.id
       WHERE prt.token = $1`,
      [token]
    );

    if (tokenQuery.rows.length === 0) {
      return res.status(404).json({ 
        code: 'INVALID_TOKEN',
        message: 'Invalid or expired token' 
      });
    }

    const tokenData = tokenQuery.rows[0];

    // Verificar si el token ya fue usado
    if (tokenData.used) {
      return res.status(400).json({ 
        code: 'TOKEN_ALREADY_USED',
        message: 'This token has already been used' 
      });
    }

    // Verificar si el token expiró
    if (new Date() > new Date(tokenData.expires_at)) {
      return res.status(400).json({ 
        code: 'TOKEN_EXPIRED',
        message: 'Token has expired' 
      });
    }

    // Hash de la nueva contraseña
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(newPassword, saltRounds);

    // Actualizar contraseña
    await pool.query(
      'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
      [password_hash, tokenData.user_id]
    );

    // Marcar token como usado
    await pool.query(
      'UPDATE password_reset_tokens SET used = TRUE WHERE id = $1',
      [tokenData.id]
    );

    res.status(200).json({ 
      message: 'Password reset successful' 
    });

  } catch (error) {
    console.error('Error in password reset:', error);
    res.status(500).json({ 
      code: 'INTERNAL_ERROR',
      message: 'Internal server error' 
    });
  }
};

/**
 * Validar si un token es válido (útil para verificar antes de mostrar el formulario)
 */
const validateToken = async (req, res) => {
  try {
    const { token } = req.params;

    if (!token) {
      return res.status(400).json({ 
        code: 'MISSING_TOKEN',
        message: 'Token is required' 
      });
    }

    const tokenQuery = await pool.query(
      `SELECT id, expires_at, used 
       FROM password_reset_tokens 
       WHERE token = $1`,
      [token]
    );

    if (tokenQuery.rows.length === 0) {
      return res.status(404).json({ 
        valid: false,
        code: 'INVALID_TOKEN' 
      });
    }

    const tokenData = tokenQuery.rows[0];

    if (tokenData.used) {
      return res.status(400).json({ 
        valid: false,
        code: 'TOKEN_ALREADY_USED' 
      });
    }

    if (new Date() > new Date(tokenData.expires_at)) {
      return res.status(400).json({ 
        valid: false,
        code: 'TOKEN_EXPIRED' 
      });
    }

    res.status(200).json({ 
      valid: true 
    });

  } catch (error) {
    console.error('Error validating token:', error);
    res.status(500).json({ 
      code: 'INTERNAL_ERROR',
      message: 'Internal server error' 
    });
  }
};

module.exports = {
  requestPasswordReset,
  resetPassword,
  validateToken
};
