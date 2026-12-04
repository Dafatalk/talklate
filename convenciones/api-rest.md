# Convenciones - Diseno de APIs REST

**Fase 0 - Linea base (SoftVerse)**

Esta convencion venia en el catalogo de SoftVerse antes de que tuvieramos una sola ruta, y la seguimos al construir
la API de TalkLate (`backend/`). La mayor parte se cumple tal cual: la base `/api/v1`, los codigos de respuesta, el
formato de error y la paginacion. Hay detalles en que la API se aparta, como los nombres de los campos o el parametro
`sort`; los dejamos anotados en la seccion 10 en vez de esconderlos. El contrato completo esta en
`backend/openapi.yaml`.

## 1. Estructura de URLs

```
{protocolo}://{host}/api/v{version}/{recurso}
```

| Elemento | Convencion | Ejemplo |
| --- | --- | --- |
| Base path | `/api/v1/` | `http://localhost:3000/api/v1/` |
| Recurso | plural, kebab-case | `/conversaciones`, `/reportes` |
| Sub-recurso | anidado | `/conversaciones/{id}/mensajes` |
| Maximo anidamiento | 2 niveles | `/conversaciones/{id}/mensajes/{id}` |

## 2. Metodos HTTP

| Metodo | Uso | Idempotente | Body |
| --- | --- | --- | --- |
| `GET` | Obtener recurso(s) | Si | No |
| `POST` | Crear recurso | No | Si |
| `PUT` | Reemplazar recurso completo | Si | Si |
| `PATCH` | Actualizar parcialmente | No | Si |
| `DELETE` | Eliminar recurso | Si | No |

## 3. Codigos de Respuesta

| Codigo | Significado | Cuando usar |
| --- | --- | --- |
| `200` | OK | GET exitoso, PUT/PATCH exitoso |
| `201` | Created | POST exitoso (incluir header `Location`) |
| `204` | No Content | DELETE exitoso |
| `400` | Bad Request | Validacion fallida |
| `401` | Unauthorized | Token faltante o invalido |
| `403` | Forbidden | Token valido pero sin permisos |
| `404` | Not Found | Recurso no encontrado |
| `409` | Conflict | Duplicado o conflicto de estado |
| `422` | Unprocessable Entity | Regla de negocio violada (ej. par de idiomas no soportado) |
| `429` | Too Many Requests | Rate limit excedido |
| `500` | Internal Server Error | Error no controlado |
| `503` | Service Unavailable | Falta un servicio externo (por ejemplo, la transcripcion de voz) |

## 4. Formato de Respuesta

### Respuesta exitosa (recurso)

```json
{
  "identificador": "uuid",
  "campo1": "valor",
  "fechaCreacion": "2026-08-15T10:00:00Z"
}
```

### Respuesta exitosa (lista con paginacion)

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

> Los mensajes de error orientados al usuario final deben seguir el tono ya definido en las reglas de negocio de `arquitectura/modelo_datos.md` (ej. "El correo electronico ingresado ya esta registrado en TalkLate. Por favor inicie sesion.").

## 5. Paginacion

| Parametro | Default | Ejemplo |
| --- | --- | --- |
| `page` | 1 | `?page=2` |
| `limit` | 20 | `?limit=50` (maximo 100) |
| `sort` | `fechaCreacion,desc` | `?sort=nombre,asc` |

## 6. Versionado

- En la URL: `/api/v1/`, `/api/v2/`.
- Solo crear nueva version si hay breaking changes.

## 7. Autenticacion

```
Authorization: Bearer <jwt>
```

## 8. Health Check

Todo servicio expone:

```
GET /health
```

## 9. Documentacion

- Toda API documentada con OpenAPI 3 (Swagger). En TalkLate: `backend/openapi.yaml`, servida en `/api/v1/docs`.

## 10. Como la aplicamos en TalkLate

- **Campos en espanol y con guion bajo.** Las respuestas usan los nombres del dominio en `snake_case` (`fecha_inicio`,
  `total_mensajes`, `nota_cultural`), no `camelCase` como el ejemplo de la seccion 4. Los campos de la paginacion si
  siguen la convencion (`page`, `limit`, `total`, `totalPages`).
- **Sin parametro `sort`.** Las listas vienen ordenadas por el servidor (el historial, por el ultimo mensaje). Solo
  se aceptan `page` y `limit` (maximo 100).
- **Sin `PUT`.** Las actualizaciones son parciales con `PATCH`.
- **Rutas de administrador** bajo `/api/v1/admin/...` (idiomas, regiones, reportes y problemas).
- **`503`** cuando falta un servicio externo, por ejemplo la transcripcion de voz sin Whisper configurado.
- **Health check** en `GET /health`, fuera de `/api/v1`. Dice si la base responde y que cadena de motores de
  traduccion quedo activa.
