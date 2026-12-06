# Convenciones - Seguridad y proteccion de datos

**Fase 0 - Linea base (SoftVerse)**

Aplica a todo el proyecto. Nos la tomamos en serio porque TalkLate guarda **conversaciones y mensajes personales**
(texto y voz): lo que una persona le dice a otra. Esta convencion la heredamos de SoftVerse y de ella salieron
varias cosas que hoy estan en el codigo: el cifrado de los mensajes, los logs sin datos personales y los limites de
uso. En la seccion 11 contamos que esta aplicado y que sigue pendiente, porque no todo lo que pide la convencion esta
hecho.

## 1. Clasificacion de Datos

Toda entidad de datos del sistema debe clasificarse segun la Matriz de Sensibilidad (F2, ver `requerimientos/matriz_sensibilidad_datos.md`):

| Clasificacion | Descripcion | Controles requeridos |
| --- | --- | --- |
| **Publico** | Accesible sin autenticacion | TLS en transito |
| **Interno** | Solo usuarios autenticados | TLS + autenticacion JWT |
| **Confidencial** | Roles especificos con permisos | TLS + JWT + RBAC + logs de acceso |
| **PII** | Identifica personas naturales (correo, nombre, fecha de nacimiento, contenido de mensajes/conversaciones) | TLS + JWT + RBAC + cifrado en reposo + retencion limitada |

> Segun el Modelo de Dominio Enriquecido (`arquitectura/modelo_datos.md`), los atributos `correo` (Usuario) y `contenido` (MensajeOriginal) ya estan marcados como **sensibles**: deben tratarse como PII desde el diseno.

## 2. Manejo de Secretos

| Regla | Detalle |
| --- | --- |
| Almacenamiento | Solo en Secret Manager / gestor de secretos, o variables de entorno fuera del repo |
| En codigo | Prohibido: nunca escritos en archivos fuente |
| En `.env` | Solo para desarrollo local, listado en `.gitignore` |
| Rotacion | Credenciales de BD y API keys (incluyendo las del motor de traduccion/IA) rotan periodicamente |

## 3. Autenticacion

| Aspecto | Estandar |
| --- | --- |
| Protocolo | JWT (JSON Web Token) firmado por el backend de TalkLate (o un proveedor de identidad si se adopta uno) |
| Sesiones | Tokens con expiracion (access corto, refresh mas largo) |
| Recuperacion de contrasena | Codigo con tiempo de validez limitado (ver Usuario-RN-8 en `arquitectura/modelo_datos.md`) |

## 4. Autorizacion

| Principio | Detalle |
| --- | --- |
| Granularidad | Por recurso/accion a medida que existan roles mas alla de "Cliente Traductor" |
| Principio de minimo privilegio | Cada rol solo tiene los permisos estrictamente necesarios |

## 5. Seguridad en Transito

| Capa | Medida |
| --- | --- |
| De la app al backend | TLS 1.2+ obligatorio |
| Del backend al motor de traduccion o de voz | TLS obligatorio, especialmente si es un servicio de terceros |
| Del backend a la base de datos | Conexion cifrada |

## 6. Seguridad en Reposo

| Dato | Medida |
| --- | --- |
| BD transaccional | Cifrado por defecto del proveedor |
| Contenido de mensajes (MensajeOriginal, MensajeDestino) | Cifrado adicional recomendado dado que almacenan comunicacion personal |
| Backups | Cifrado automatico |

## 7. Seguridad de Aplicacion

| Medida | Implementacion |
| --- | --- |
| Validacion de inputs | Segun reglas de negocio definidas por entidad en `arquitectura/modelo_datos.md` |
| SQL Injection | Consultas parametrizadas u ORM, nunca SQL concatenado (TalkLate usa consultas parametrizadas en SQLite y, en SurrealDB, literales serializados con `lit`/`rid`; nunca texto del usuario concatenado) |
| Rate limiting | En la capa de API, especialmente sobre los endpoints de traduccion (costo de computo/IA) |
| CORS | Configuracion centralizada, origenes explicitos |
| Dependency scanning | Automatizado en pipeline CI cuando exista |

## 8. Logging de Seguridad

| Evento | Se loguea |
| --- | --- |
| Login exitoso/fallido | Si (sin contrasena) |
| Cambio de permisos | Si |
| Acceso a contenido de conversaciones | Si |
| Errores de autenticacion/autorizacion | Si |

**NUNCA loguear**: contrasenas, tokens JWT completos, contenido textual/de audio de los mensajes de los usuarios.

## 9. Cumplimiento Regulatorio

| Regulacion | Aplica si | Medidas clave |
| --- | --- | --- |
| Ley 1581/2012 (Colombia) | Datos personales de ciudadanos colombianos | Consentimiento, finalidad, minimizacion, derecho al olvido |
| Proteccion de menores | Registro de usuarios | Edad minima 13 anos (ver Usuario-RN-2 en `arquitectura/modelo_datos.md`) |
| GDPR | Si hay usuarios en la UE | Consentimiento explicito, portabilidad, derecho al olvido |

## 10. Respuesta a Incidentes

| Paso | Accion |
| --- | --- |
| 1 | Deteccion |
| 2 | Contencion (revocar accesos, aislar componentes) |
| 3 | Investigacion |
| 4 | Remediacion |
| 5 | Post-mortem |


## 11. Que esta aplicado y que falta

Aplicado en el codigo:

- Contenido de los mensajes cifrado con AES-256-GCM (`TALKLATE_CLAVE_CIFRADO`), contrasenas con bcrypt y sesiones con
  JWT de 15 minutos y token de refresco rotativo.
- Logs en JSON sin correos, contrasenas, tokens, codigos ni contenido de mensajes.
- Limites de uso en login, registro, recuperacion, mensajes y reportes de problemas; CORS con origenes explicitos.
- Consentimiento al registrarse, edad minima de 13 anos y eliminacion de la cuenta con todos sus datos (Ley 1581).
- Escaneo de dependencias, secretos y configuracion con Trivy en cada pull request y cada semana (ADR-018).
- En produccion el servidor exige `ADMIN_PASSWORD` y no acepta `root/root` como usuario de SurrealDB.

Pendiente:

- Politica de custodia y rotacion de claves: el prefijo `enc:v1:` no dice que clave se uso, asi que hoy cambiar la
  clave dejaria ilegibles los mensajes viejos (ver `arquitectura/revision_recomendaciones.md`, punto 4).
- Avisar en la app que el texto de los mensajes sale a Google Cloud (Vertex AI) y a ElevenLabs; hoy solo lo dice la
  politica de datos.
- Tope de gasto diario en los servicios de IA.
- El despliegue sera en Google Cloud (GCP); ahi falta definir el gestor de secretos y las copias de seguridad.
