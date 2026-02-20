# Backend - API REST para Login

Backend Node.js + Express + PostgreSQL para autenticación de usuarios.

## Instalación

```bash
cd backend
npm install
```

## Configuración

1. Copia el archivo `.env.example` a `.env`:

```bash
cp .env.example .env
```

1. Edita el archivo `.env` con tus credenciales de PostgreSQL:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=tu_password
DB_NAME=login_db

JWT_SECRET=tu_secreto_super_seguro
PORT=3000
```

## Base de datos

1. Crea la base de datos en PostgreSQL:

```bash
psql -U postgres
CREATE DATABASE login_db;
\q
```

1. Ejecuta el script de schema:

```bash
psql -U postgres -d login_db -f ../database/schema.sql
```

1. (Opcional) Genera un hash para tu contraseña:

```bash
cd ../database
npm install bcrypt
node generate-hash.js
```

1. Inserta usuarios de prueba (actualiza el hash en seed.sql primero):

```bash
psql -U postgres -d login_db -f ../database/seed.sql
```

## Ejecución

### Modo desarrollo (con nodemon)

```bash
npm run dev
```

### Modo producción

```bash
npm start
```

El servidor se ejecutará en `http://localhost:3000`

## Endpoints

### POST /api/auth/login

Autentica un usuario y devuelve un JWT.

**Request:**

```json
{
  "usernameOrEmail": "usuario1@dominio.com",
  "password": "Password123"
}
```

**Response (200 OK):**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "usuario1",
    "email": "usuario1@dominio.com"
  }
}
```

**Response (404):**

```json
{
  "code": "USER_NOT_FOUND"
}
```

**Response (401):**

```json
{
  "code": "INVALID_CREDENTIALS"
}
```

### GET /health

Verifica el estado del servidor.

**Response:**

```json
{
  "status": "OK",
  "message": "Server is running"
}
```
