# Login Angular + Node + PostgreSQL

Aplicación de ejemplo para validar el login de usuario contra una base de datos PostgreSQL.

- **Frontend:** Angular
- **Backend:** Node.js + Express
- **Base de datos:** PostgreSQL

## 1. Arquitectura

frontend/  -> Angular app (formulario de login)
backend/   -> API REST Node/Express
postgres   -> BD con tabla users

Flujo:

1. El usuario introduce `usuario/email` y `password` en el frontend.
2. Angular hace `POST /api/auth/login` al backend.
3. El backend consulta la tabla `users` en PostgreSQL:
   - Si no existe el usuario → `404 USER_NOT_FOUND`
   - Si la contraseña no coincide → `401 INVALID_CREDENTIALS`
   - Si todo es correcto → `200 OK` con JWT y datos básicos de usuario.

## 2. Requisitos

- Node.js 18+
- npm
- Angular CLI (instalado globalmente):  
  ```bash
  npm install -g @angular/cli
  ```
- PostgreSQL 13+

## 3. Base de datos

Crear la base de datos y la tabla `users`:

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

Insertar un usuario de prueba (password hasheada con bcrypt):

```sql
INSERT INTO users (username, email, password_hash)
VALUES ('usuario1', 'usuario1@dominio.com', '<hash_bcrypt>');
```

## 4. Backend (Node + Express)

### 4.1 Configuración

En `backend/.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=postgres
DB_NAME=login_db

JWT_SECRET=supersecreto
PORT=3000
```

### 4.2 Instalación y arranque

```bash
cd backend
npm install
npm run dev   # o npm start
```

La API se expondrá en `http://localhost:3000`.

### 4.3 Endpoint principal

`POST /api/auth/login`

**Request:**

```json
{
  "usernameOrEmail": "usuario1@dominio.com",
  "password": "miPasswordSegura"
}
```

**Responses:**

- `200 OK`:

  ```json
  {
    "token": "<jwt_token>",
    "user": {
      "id": 1,
      "username": "usuario1",
      "email": "usuario1@dominio.com"
    }
  }
  ```

- `404 USER_NOT_FOUND`:

  ```json
  { "code": "USER_NOT_FOUND" }
  ```

- `401 INVALID_CREDENTIALS`:

  ```json
  { "code": "INVALID_CREDENTIALS" }
  ```

## 5. Frontend (Angular)

### 5.1 Instalación y arranque

```bash
cd frontend
npm install
ng serve
```

La app estará en `http://localhost:4200`.

### 5.2 Formulario de login

Componente `LoginComponent`:

- Campos:
  - `usernameOrEmail` (obligatorio)
  - `password` (obligatorio)
- Botón: **Iniciar sesión**

Al hacer submit:

- Llama a `AuthService.login(...)`
- Si éxito:
  - Guarda el token en `localStorage`
  - Redirige a `/home` (u otra ruta protegida)
- Si error:
  - Muestra mensajes según el código:
    - `USER_NOT_FOUND` → "Usuario no encontrado"
    - `INVALID_CREDENTIALS` → "Usuario o contraseña incorrectos"

### 5.3 Servicio de autenticación

`AuthService` (resumen):

- `login(payload)` → `POST /api/auth/login`
- `saveToken(token)`
- `getToken()`
- `logout()`
- `isAuthenticated()`

## 6. Configuración de GitHub

### 6.1 Crear repositorio y subir código inicial

Antes de implementar las mejoras, crea un repositorio en GitHub y sube el código base:

```bash
# Inicializar git (si no está inicializado)
git init

# Añadir archivos
git add .

# Commit inicial con la versión base
git commit -m "feat: implementación inicial de login con Angular + Node + PostgreSQL"

# Crear repositorio en GitHub (desde la web o CLI)
# Luego conectar el repositorio local con el remoto
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git

# Subir el código
git branch -M main
git push -u origin main
```

### 6.2 Verificar código base

En este punto, tu repositorio debe contener:
- ✅ Backend con endpoint de login
- ✅ Frontend con formulario de login
- ✅ Base de datos con tabla users
- ✅ Autenticación JWT básica

## 7. Scripts útiles

### Backend

- `npm run dev` – ejecutar en modo desarrollo (con nodemon, si está configurado)
- `npm start` – ejecutar en modo producción

### Frontend

- `ng serve` – ejecutar en modo desarrollo
- `ng build --configuration production` – build de producción

## 8. Pruebas

### 8.1 Backend

- Probar con Postman o similar:

  - Usuario existente + password correcta → `200`
  - Usuario inexistente → `404 USER_NOT_FOUND`
  - Password incorrecta → `401 INVALID_CREDENTIALS`

### 8.2 Frontend

- Validación de formulario (campos obligatorios).
- Manejo de mensajes de error en pantalla.

## 9. Futuras mejoras

- Registro de usuarios (signup).
- Recuperación de contraseña.
- Roles y permisos.
- Refresh tokens para prolongar sesiones automáticamente.
