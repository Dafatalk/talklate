# Convenciones - Diseño de APIs REST

**Fase 0 - Línea base (SoftVerse)**

Esta convención venía en el catálogo de SoftVerse antes de que tuviéramos una sola ruta, y la seguimos al construir
la API de TalkLate (`backend/`). La mayor parte se cumple tal cual: la base `/api/v1`, los códigos de respuesta, el
formato de error y la paginación. Hay detalles en que la API se aparta, como los nombres de los campos o el parámetro
`sort`; los dejamos anotados en la sección 10 en vez de esconderlos. El contrato completo está en
`backend/openapi.yaml`.

## 1. Estructura de URLs

```
{protocolo}://{host}/api/v{version}/{recurso}
```

| Elemento | Convención | Ejemplo |
| --- | --- | --- |
| Base path | `/api/v1/` | `http://localhost:3000/api/v1/` |
| Recurso | plural, kebab-case | `/conversaciones`, `/reportes` |
| Sub-recurso | anidado | `/conversaciones/{id}/mensajes` |
| Máximo anidamiento | 2 niveles | `/conversaciones/{id}/mensajes/{id}` |

## 2. Métodos HTTP

| Método | Uso | Idempotente | Body |
| --- | --- | --- | --- |
| `GET` | Obtener recurso(s) | Sí | No |
| `POST` | Crear recurso | No | Sí |
| `PUT` | Reemplazar recurso completo | Sí | Sí |
| `PATCH` | Actualizar parcialmente | No | Sí |
| `DELETE` | Eliminar recurso | Sí | No |

## 3. Códigos de Respuesta

| Código | Significado | Cuándo usar |
| --- | --- | --- |
| `200` | OK | GET exitoso, PUT/PATCH exitoso |
| `201` | Created | POST exitoso (incluir header `Location`) |
| `204` | No Content | DELETE exitoso |
| `400` | Bad Request | Validación fallida |
| `401` | Unauthorized | Token faltante o inválido |
| `403` | Forbidden | Token válido pero sin permisos |
| `404` | Not Found | Recurso no encontrado |
| `409` | Conflict | Duplicado o conflicto de estado |
| `422` | Unprocessable Entity | Regla de negocio violada (ej. par de idiomas no soportado) |
| `429` | Too Many Requests | Rate limit excedido |
| `500` | Internal Server Error | Error no controlado |
| `503` | Service Unavailable | Falta un servicio externo (por ejemplo, la transcripción de voz) |

## 4. Formato de Respuesta

### Respuesta exitosa (recurso)

```json
{
  "identificador": "uuid",
  "campo1": "valor",
  "fechaCreacion": "2026-08-15T10:00:00Z"
}
```

### Respuesta exitosa (lista con paginación)

```json
{
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

### Respuesta de error

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "El campo 'correo' es obligatorio",
  "timestamp": "2026-08-15T10:00:00Z",
  "path": "/api/v1/usuarios"
}
```

> Los mensajes de error orientados al usuario final deben seguir el tono ya definido en las reglas de negocio de `arquitectura/modelo_datos.md` (ej. "El correo electrónico ingresado ya está registrado en TalkLate. Por favor inicie sesión.").

## 5. Paginación

| Parámetro | Default | Ejemplo |
| --- | --- | --- |
| `page` | 1 | `?page=2` |
| `limit` | 20 | `?limit=50` (máximo 100) |
| `sort` | `fechaCreacion,desc` | `?sort=nombre,asc` |

## 6. Versionado

- En la URL: `/api/v1/`, `/api/v2/`.
- Solo crear nueva versión si hay breaking changes.

## 7. Autenticación

```
Authorization: Bearer <jwt>
```

## 8. Health Check

Todo servicio expone:

```
GET /health
```

## 9. Documentación

- Toda API documentada con OpenAPI 3 (Swagger). En TalkLate: `backend/openapi.yaml`, servida en `/api/v1/docs`.

## 10. Cómo la aplicamos en TalkLate

- **Campos en español y con guion bajo.** Las respuestas usan los nombres del dominio en `snake_case` (`fecha_inicio`,
  `total_mensajes`, `nota_cultural`), no `camelCase` como el ejemplo de la sección 4. Los campos de la paginación sí
  siguen la convención (`page`, `limit`, `total`, `totalPages`).
- **Sin parámetro `sort`.** Las listas vienen ordenadas por el servidor (el historial, por el último mensaje). Solo
  se aceptan `page` y `limit` (máximo 100).
- **Sin `PUT`.** Las actualizaciones son parciales con `PATCH`.
- **Rutas de administrador** bajo `/api/v1/admin/...` (idiomas, regiones, reportes y problemas).
- **`503`** cuando falta un servicio externo, por ejemplo la transcripción de voz sin Whisper configurado.
- **Health check** en `GET /health`, fuera de `/api/v1`. Dice si la base responde y qué cadena de motores de
  traducción quedó activa.
