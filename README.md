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

- ✅ **Registro de usuarios** - Implementado
- ✅ **Recuperación de contraseña** - Implementado
- Roles y permisos.
- Refresh tokens para prolongar sesiones automáticamente.

## 10. Nuevas funcionalidades implementadas

### 10.1 Registro de usuarios

**Backend:**

- Endpoint: `POST /api/auth/register`
- Validación de email y username únicos
- Hash de contraseñas con bcrypt
- Validaciones de formato y longitud

**Frontend:**

- Componente `RegisterComponent` en `/register`
- Formulario reactivo con validaciones
- Confirmación de contraseña
- Redirección automática al login tras registro exitoso

### 10.2 Recuperación de contraseña

**Backend:**

- Nueva tabla `password_reset_tokens`
- Endpoint: `POST /api/auth/password-reset/request` - Solicitar recuperación
- Endpoint: `POST /api/auth/password-reset/reset` - Restablecer contraseña
- Endpoint: `GET /api/auth/password-reset/validate/:token` - Validar token
- Tokens únicos con expiración de 24 horas

**Frontend:**

- Componente `ForgotPasswordComponent` en `/forgot-password`
- Componente `ResetPasswordComponent` en `/reset-password`
- Validación de token en tiempo real
- Flujo completo de recuperación

## 11. Documentación y seguimiento

### 11.1 Confluence

Documentación técnica completa disponible en:

- [Aplicación de Login - Documentación Técnica](https://danielcaloto202602.atlassian.net/wiki/spaces/LO/pages/3440642)

Incluye:

- Arquitectura detallada
- Todos los endpoints API con ejemplos
- Estructura de base de datos
- Guías de instalación y uso

### 11.2 Jira - Issues creados

Issues de mejoras futuras en el proyecto LOGIN (LOG):

- **[LOG-19](https://danielcaloto202602.atlassian.net/browse/LOG-19)**: ✅ Implementar funcionalidad de registro de usuarios (COMPLETADO)
- **[LOG-17](https://danielcaloto202602.atlassian.net/browse/LOG-17)**: ✅ Implementar recuperación de contraseña (COMPLETADO)
- **[LOG-18](https://danielcaloto202602.atlassian.net/browse/LOG-18)**: Implementar refresh tokens para sesiones persistentes
- **[LOG-21](https://danielcaloto202602.atlassian.net/browse/LOG-21)**: Añadir roles y permisos de usuario
- **[LOG-20](https://danielcaloto202602.atlassian.net/browse/LOG-20)**: Mejorar seguridad: rate limiting y protección contra ataques

Ver todos los issues en: <https://danielcaloto202602.atlassian.net/browse/LOG>

### 11.3 Archivos adicionales de documentación

- **SETUP.md**: Guía de instalación paso a paso con las credenciales correctas
- **backend/README.md**: Documentación específica del backend
- **frontend/README.md**: Documentación específica del frontend
- **database/generate-hash.js**: Script para generar hashes de contraseñas

## 12. Pull Request - Mejoras implementadas

### 12.1 Crear rama para las mejoras

Después de subir el código base, crea una rama para las nuevas funcionalidades:

```bash
# Crear y cambiar a rama de features
git checkout -b feature/registro-y-recuperacion-password

# Verificar que estás en la rama correcta
git branch
```

### 12.2 Implementar las mejoras

Las siguientes funcionalidades han sido implementadas en esta rama:

**Backend:**

- ✅ Controlador de registro (`registerController.js`)
- ✅ Controlador de recuperación de contraseña (`passwordResetController.js`)
- ✅ Nuevos endpoints en `authRoutes.js`
- ✅ Tabla `password_reset_tokens` en la base de datos

**Frontend:**

- ✅ Componente `RegisterComponent`
- ✅ Componente `ForgotPasswordComponent`
- ✅ Componente `ResetPasswordComponent`
- ✅ Rutas actualizadas en `app.routes.ts`
- ✅ Enlaces en `LoginComponent`

**Documentación:**

- ✅ Issues creados en Jira
- ✅ Documentación en Confluence
- ✅ README actualizado

### 12.3 Commit y push de las mejoras

```bash
# Añadir todos los cambios
git add .

# Commit con mensaje descriptivo
git commit -m "feat: añadir registro de usuarios y recuperación de contraseña

- Implementado endpoint de registro con validaciones
- Implementado sistema de recuperación de contraseña con tokens
- Añadidos componentes de Angular para registro y reset
- Creada tabla password_reset_tokens
- Actualizada documentación en Confluence
- Creados issues en Jira para seguimiento

Closes LOG-19
Closes LOG-17"

# Subir la rama al repositorio remoto
git push -u origin feature/registro-y-recuperacion-password
```

### 12.4 Crear Pull Request

1. Ve a GitHub: `https://github.com/TU_USUARIO/TU_REPOSITORIO`
2. Verás un banner sugiriendo crear un Pull Request para tu rama reciente
3. Click en **"Compare & pull request"**
4. Completa la información del PR:

**Título:**

feat: Registro de usuarios y recuperación de contraseña

**Descripción:**

```markdown
## 📋 Descripción

Este PR implementa dos funcionalidades importantes para la aplicación de login:

### ✨ Nuevas funcionalidades

#### 1. Registro de usuarios
- Endpoint `POST /api/auth/register`
- Validación de email y username únicos
- Hash de contraseñas con bcrypt
- Componente RegisterComponent en Angular
- Formulario reactivo con validación de confirmación de contraseña

#### 2. Recuperación de contraseña
- Nueva tabla `password_reset_tokens`
- Endpoint `POST /api/auth/password-reset/request`
- Endpoint `POST /api/auth/password-reset/reset`
- Endpoint `GET /api/auth/password-reset/validate/:token`
- Tokens con expiración de 24 horas
- Componentes ForgotPasswordComponent y ResetPasswordComponent

### 🧪 Pruebas realizadas

- ✅ Registro de usuario nuevo exitoso
- ✅ Validación de email/username duplicados
- ✅ Solicitud de recuperación de contraseña
- ✅ Reset de contraseña con token válido
- ✅ Manejo de tokens expirados/inválidos
- ✅ Login con credenciales actualizadas

### 📚 Documentación

- ✅ Documentación técnica en Confluence: [Ver página](https://danielcaloto202602.atlassian.net/wiki/spaces/LO/pages/3440642)
- ✅ Issues en Jira: LOG-19 (registro), LOG-17 (recuperación)
- ✅ README.md actualizado
- ✅ SETUP.md con instrucciones detalladas

### 🔗 Issues relacionados

- Closes [LOG-19](https://danielcaloto202602.atlassian.net/browse/LOG-19)
- Closes [LOG-17](https://danielcaloto202602.atlassian.net/browse/LOG-17)

### 📸 Capturas (opcional)

_Agregar capturas de pantalla de las nuevas interfaces si lo deseas_

### ✅ Checklist

- [x] Código testeado y funcionando
- [x] Documentación actualizada
- [x] Sin conflictos con main
- [x] Issues de Jira enlazados
- [x] Commits descriptivos
```

1. Asigna **reviewers** si es necesario
2. Añade **labels**: `enhancement`, `feature`
3. Vincula los issues de Jira si tu repositorio tiene integración
4. Click en **"Create pull request"**

### 12.5 Después del merge

Una vez aprobado y mergeado el PR:

```bash
# Volver a la rama main
git checkout main

# Actualizar main con los cambios del PR
git pull origin main

# (Opcional) Eliminar la rama feature local
git branch -d feature/registro-y-recuperacion-password

# (Opcional) Eliminar la rama feature remota
git push origin --delete feature/registro-y-recuperacion-password
```

### 12.6 Comandos útiles de Git

```bash
# Ver estado de los archivos
git status

# Ver historial de commits
git log --oneline

# Ver diferencias antes de commit
git diff

# Ver ramas
git branch -a

# Deshacer cambios no commiteados
git checkout -- archivo.txt

# Ver información del repositorio remoto
git remote -v
```
