# Guía de Instalación Completa - Login App

Esta guía te llevará paso a paso por la instalación completa del proyecto.

## Requisitos Previos

- **Node.js** 18 o superior → [Descargar](https://nodejs.org/)
- **PostgreSQL** 13 o superior → [Descargar](https://www.postgresql.org/download/)
- **Angular CLI** → Se instalará en el paso 1

## Paso 1: Instalación de Herramientas

### Instalar Angular CLI globalmente:

```bash
npm install -g @angular/cli
```

### Verificar instalaciones:

```bash
node --version
npm --version
ng version
psql --version
```

## Paso 2: Configurar PostgreSQL

**PostgreSQL 15 ya está instalado en tu máquina.**

Credenciales configuradas:
- **Usuario:** postgres
- **Contraseña:** postgres

### 1. Verificar que PostgreSQL está corriendo

```bash
sudo systemctl status postgresql
# Si no está corriendo:
# sudo systemctl start postgresql
```

### 2. Crear la base de datos

```bash
psql -U postgres -c "CREATE DATABASE login_db;"
```

O de forma interactiva:
```bash
psql -U postgres
CREATE DATABASE login_db;
\q
```

### 4. Crear las tablas

```bash
psql -U postgres -d login_db -f database/schema.sql
```

### 5. Generar hash de contraseña

```bash
cd database
npm install bcrypt
node generate-hash.js
```

Copia el hash generado y actualízalo en `database/seed.sql`

### 6. Insertar datos de prueba

```bash
psql -U postgres -d login_db -f seed.sql
cd ..
```

## Paso 3: Configurar y Ejecutar el Backend

### 1. Instalar dependencias

```bash
cd backend
npm install
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
```

Edita el archivo `.env` con tus credenciales:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=postgres
DB_NAME=login_db

JWT_SECRET=supersecreto_jwt_2024
PORT=3000
```

### 3. Ejecutar el servidor

```bash
npm run dev
```

Deberías ver:
```
🚀 Server running on http://localhost:3000
✓ Connected to PostgreSQL database
```

### 4. Probar el endpoint (en otra terminal)

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"usernameOrEmail":"usuario1@dominio.com","password":"Password123"}'
```

## Paso 4: Configurar y Ejecutar el Frontend

### 1. Abrir una nueva terminal

### 2. Instalar dependencias

```bash
cd frontend
npm install
```

### 3. Ejecutar la aplicación

```bash
ng serve
```

Deberías ver:
```
** Angular Live Development Server is listening on localhost:4200 **
```

### 4. Abrir en el navegador

Abre `http://localhost:4200` en tu navegador.

## Paso 5: Probar la Aplicación

### Credenciales de prueba:

- **Usuario/Email:** usuario1@dominio.com
- **Contraseña:** Password123

### Flujo de prueba:

1. Ingresa las credenciales en el formulario
2. Click en "Iniciar Sesión"
3. Deberías ser redirigido a `/home` con tus datos
4. Click en "Cerrar Sesión" para volver al login

## Solución de Problemas

### Error: "ECONNREFUSED" al hacer login

**Problema:** El frontend no puede conectarse al backend.

**Solución:**
- Verifica que el backend esté corriendo en el puerto 3000
- Revisa la consola del backend para ver errores

### Error: "USER_NOT_FOUND"

**Problema:** El usuario no existe en la base de datos.

**Solución:**
- Verifica que ejecutaste el `seed.sql`
- Verifica las credenciales (usuario1@dominio.com / Password123)

### Error: "INVALID_CREDENTIALS"

**Problema:** La contraseña no coincide.

**Solución:**
- Asegúrate de usar la contraseña correcta
- Si modificaste el seed.sql, verifica que el hash sea correcto

### Error de conexión a PostgreSQL

**Problema:** El backend no puede conectarse a la base de datos.

**Solución:**
- Verifica que PostgreSQL esté corriendo
- Revisa las credenciales en el archivo `.env`
- Asegúrate que la base de datos `login_db` exista

### Puerto 3000 o 4200 ya en uso

**Problema:** Otro proceso está usando el puerto.

**Solución:**

En macOS/Linux:
```bash
# Encontrar el proceso
lsof -ti:3000
# Matar el proceso
kill -9 <PID>
```

En Windows:
```bash
# Encontrar el proceso
netstat -ano | findstr :3000
# Matar el proceso
taskkill /PID <PID> /F
```

## Verificación Final

✅ Backend corriendo en `http://localhost:3000`  
✅ Frontend corriendo en `http://localhost:4200`  
✅ PostgreSQL con base de datos `login_db`  
✅ Puedes hacer login con usuario1@dominio.com  
✅ Eres redirigido a /home después del login  
✅ Puedes cerrar sesión correctamente  

## Próximos Pasos

- Añadir más usuarios en la base de datos
- Implementar registro de usuarios
- Añadir recuperación de contraseña
- Implementar roles y permisos
- Añadir refresh tokens

¡Todo listo! 🎉
