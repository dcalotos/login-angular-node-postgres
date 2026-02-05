-- Insertar usuarios de prueba
-- La contraseña para todos los usuarios es: "Password123"
-- Hash generado con bcrypt (salt rounds = 10)

INSERT INTO users (username, email, password_hash)
VALUES 
  ('usuario1', 'usuario1@dominio.com', '$2b$10$svCUAR.A2Y1GnNKTp2TkFeco9q9yol74fWPqWqDFq.9c3jsiCh0Cq'),
  ('testuser', 'test@example.com', '$2b$10$svCUAR.A2Y1GnNKTp2TkFeco9q9yol74fWPqWqDFq.9c3jsiCh0Cq')
ON CONFLICT (username) DO NOTHING;

-- Para generar tu propio hash de contraseña, puedes usar el siguiente script de Node.js:
-- const bcrypt = require('bcrypt');
-- const hash = await bcrypt.hash('tuContraseña', 10);
-- console.log(hash);
