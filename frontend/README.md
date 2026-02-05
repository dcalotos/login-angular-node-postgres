# Frontend - Angular Login Application

Aplicación Angular para autenticación de usuarios.

## Requisitos

- Node.js 18+
- Angular CLI 17+

```bash
npm install -g @angular/cli
```

## Instalación

```bash
cd frontend
npm install
```

## Configuración

La aplicación está configurada para conectarse al backend en `http://localhost:3000`.

Si necesitas cambiar la URL del backend, edita el archivo:
`src/app/services/auth.service.ts`

```typescript
private readonly API_URL = 'http://localhost:3000/api/auth';
```

## Ejecución

### Modo desarrollo:

```bash
ng serve
```

La aplicación estará disponible en `http://localhost:4200`

### Build de producción:

```bash
ng build --configuration production
```

Los archivos compilados estarán en `dist/login-frontend/`

## Estructura

```
src/
├── app/
│   ├── components/
│   │   ├── login/          # Componente de login
│   │   └── home/           # Página principal (protegida)
│   ├── guards/
│   │   └── auth.guard.ts   # Guard para rutas protegidas
│   ├── models/
│   │   └── user.model.ts   # Interfaces de TypeScript
│   ├── services/
│   │   └── auth.service.ts # Servicio de autenticación
│   ├── app.component.ts    # Componente raíz
│   └── app.routes.ts       # Configuración de rutas
├── index.html
├── main.ts
└── styles.css              # Estilos globales
```

## Funcionalidades

### Login Component
- Formulario reactivo con validación
- Mensajes de error específicos por código de error
- Loading state durante la autenticación

### Auth Service
- Login con credenciales
- Almacenamiento de token en localStorage
- Observable del usuario actual
- Logout
- Verificación de autenticación

### Auth Guard
- Protege rutas que requieren autenticación
- Redirige al login si no está autenticado

### Home Component
- Muestra información del usuario autenticado
- Opción para cerrar sesión

## Usuarios de prueba

Una vez que hayas configurado el backend y la base de datos:

- **Usuario:** usuario1@dominio.com
- **Contraseña:** Password123

## Desarrollo

### Crear nuevos componentes:

```bash
ng generate component components/mi-componente
```

### Crear nuevos servicios:

```bash
ng generate service services/mi-servicio
```
