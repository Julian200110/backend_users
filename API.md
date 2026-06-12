# API - Autenticación y Usuarios

Base URL: `http://localhost:<PORT>/api/v1`

## Formato de respuesta

Todas las respuestas tienen esta forma:

```json
{
  "error": false,
  "status": 200,
  "body": "..."
}
```

- `error`: true si algo falló, false si salió bien.
- `status`: código HTTP.
- `body`: el contenido. En las exitosas es un objeto o un array; en los errores es el mensaje.

Ejemplo de error:

```json
{
  "error": true,
  "status": 401,
  "body": "Invalid credentials"
}
```

Los errores 500 devuelven siempre `"Internal server error"` y el detalle queda en los logs.

## Autenticación

Las rutas protegidas necesitan el header:

```
Authorization: Bearer <token>
```

El token sale del login y dura 1 hora (se puede cambiar).

---

## 1. Registrarse

Crea un usuario nuevo. Ruta pública.

| | |
|---|---|
| Método | `POST` |
| URL | `/api/v1/users/` |
| Auth | No |

### Body (JSON)

```json
{
  "name": "Juan Pérez",
  "phoneNumber": "3001234567",
  "email": "juan@correo.com",
  "password": "miPassword123"
}
```

`email` y `password` son las credenciales y se guardan encriptadas.

### Respuesta exitosa - 201

`created: true` significa que se creó un usuario nuevo.

```json
{
  "error": false,
  "status": 201,
  "body": {
    "created": true,
    "id": 5,
    "name": "Juan Pérez",
    "phoneNumber": "3001234567"
  }
}
```

### Errores

- `400` -> `"Email and password are required"`

El registro no devuelve token. Hay que hacer login después.

---

## 2. Login

Valida las credenciales y devuelve el token JWT.

| | |
|---|---|
| Método | `POST` |
| URL | `/api/v1/auth/login` |
| Auth | No |

### Body (JSON)

```json
{
  "email": "juan@correo.com",
  "password": "miPassword123"
}
```

### Respuesta exitosa - 200

```json
{
  "error": false,
  "status": 200,
  "body": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 5,
      "email": "juan@correo.com"
    }
  }
}
```

Guarda el `token` y mándalo en `Authorization: Bearer <token>` en las rutas protegidas. El `user.id` lo vas a necesitar para editar u obtener ese usuario.

### Errores

- `400` -> `"Email and password are required"`
- `401` -> `"Invalid credentials"`

---

## 3. Editar usuario

Actualiza un usuario existente. Requiere token.

| | |
|---|---|
| Método | `POST` |
| URL | `/api/v1/users/:id` |
| Auth | `Bearer <token>` |

`:id` es el ID del usuario a editar.

### Headers

```
Authorization: Bearer <token>
Content-Type: application/json
```

### Body (JSON)

Todos los campos son opcionales, solo se actualizan los que mandes. El `id` va en la URL, no en el body.

```json
{
  "name": "Juan P. Actualizado",
  "phoneNumber": "3009998888",
  "email": "nuevo@correo.com",
  "password": "nuevaPassword"
}
```

Si solo quieres cambiar el teléfono, mandas `{ "phoneNumber": "3009998888" }`.

### Respuesta exitosa - 200

`created: false` significa que se actualizó un usuario existente.

```json
{
  "error": false,
  "status": 200,
  "body": {
    "created": false,
    "id": 5,
    "name": "Juan P. Actualizado",
    "phoneNumber": "3009998888"
  }
}
```

### Errores

- `401` -> `"No authorization token provided"` / `"Invalid authorization format"` / `"Invalid or expired token"`

---

## 4. Logout

Cierra la sesión y la registra en auditoría. Requiere token.

| | |
|---|---|
| Método | `POST` |
| URL | `/api/v1/auth/logout` |
| Auth | `Bearer <token>` |

### Headers

```
Authorization: Bearer <token>
```

### Body

Sin body.

### Respuesta exitosa - 200

```json
{
  "error": false,
  "status": 200,
  "body": {
    "message": "Logged out successfully"
  }
}
```

### Errores

- `401` -> `"Invalid or expired token"`

El logout es solo para auditoría, el token sigue válido hasta que expire. El front debe borrar el token al cerrar sesión.

---

## 5. Listar usuarios

Devuelve todos los usuarios. Requiere token.

| | |
|---|---|
| Método | `GET` |
| URL | `/api/v1/users/` |
| Auth | `Bearer <token>` |

### Headers

```
Authorization: Bearer <token>
```

### Respuesta exitosa - 200

El `body` es un array de usuarios.

```json
{
  "error": false,
  "status": 200,
  "body": [
    {
      "id": 1,
      "name": "Juan Pérez",
      "phoneNumber": "3001234567"
    },
    {
      "id": 2,
      "name": "Ana Gómez",
      "phoneNumber": "3017654321"
    }
  ]
}
```

### Errores

- `401` -> `"No authorization token provided"` / `"Invalid authorization format"` / `"Invalid or expired token"`

---

## 6. Obtener un usuario

Devuelve un usuario por su `id`. Requiere token.

| | |
|---|---|
| Método | `GET` |
| URL | `/api/v1/users/:id` |
| Auth | `Bearer <token>` |

`:id` es el ID del usuario a consultar.

### Headers

```
Authorization: Bearer <token>
```

### Respuesta exitosa - 200

```json
{
  "error": false,
  "status": 200,
  "body": {
    "id": 5,
    "name": "Juan Pérez",
    "phoneNumber": "3001234567"
  }
}
```

### Errores

- `404` -> `"User not found"`
- `401` -> `"No authorization token provided"` / `"Invalid authorization format"` / `"Invalid or expired token"`

---

## Resumen

| Acción | Método | Ruta | Token |
|---|---|---|---|
| Registrarse | `POST` | `/api/v1/users/` | No |
| Login | `POST` | `/api/v1/auth/login` | No |
| Editar | `POST` | `/api/v1/users/:id` | Sí |
| Logout | `POST` | `/api/v1/auth/logout` | Sí |
| Listar usuarios | `GET` | `/api/v1/users/` | Sí |
| Obtener un usuario | `GET` | `/api/v1/users/:id` | Sí |
