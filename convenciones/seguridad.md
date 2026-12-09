# Convenciones - Seguridad y protección de datos

**Fase 0 - Línea base (SoftVerse)**

Aplica a todo el proyecto. Nos la tomamos en serio porque TalkLate guarda **conversaciones y mensajes personales**
(texto y voz): lo que una persona le dice a otra. Esta convención la heredamos de SoftVerse y de ella salieron
varias cosas que hoy están en el código: el cifrado de los mensajes, los logs sin datos personales y los límites de
uso. En la sección 11 contamos qué está aplicado y qué sigue pendiente, porque no todo lo que pide la convención está
hecho.

## 1. Clasificación de Datos

Toda entidad de datos del sistema debe clasificarse según la Matriz de Sensibilidad (F2, ver `requerimientos/matriz_sensibilidad_datos.md`):

| Clasificación | Descripción | Controles requeridos |
| --- | --- | --- |
| **Público** | Accesible sin autenticación | TLS en tránsito |
| **Interno** | Solo usuarios autenticados | TLS + autenticación JWT |
| **Confidencial** | Roles específicos con permisos | TLS + JWT + RBAC + logs de acceso |
| **PII** | Identifica personas naturales (correo, nombre, fecha de nacimiento, contenido de mensajes/conversaciones) | TLS + JWT + RBAC + cifrado en reposo + retención limitada |

> Según el Modelo de Dominio Enriquecido (`arquitectura/modelo_datos.md`), los atributos `correo` (Usuario) y `contenido` (MensajeOriginal) ya están marcados como **sensibles**: deben tratarse como PII desde el diseño.

## 2. Manejo de Secretos

| Regla | Detalle |
| --- | --- |
| Almacenamiento | Solo en Secret Manager / gestor de secretos, o variables de entorno fuera del repo |
| En código | Prohibido: nunca escritos en archivos fuente |
| En `.env` | Solo para desarrollo local, listado en `.gitignore` |
| Rotación | Credenciales de BD y API keys (incluyendo las del motor de traducción/IA) rotan periódicamente |

## 3. Autenticación

| Aspecto | Estándar |
| --- | --- |
| Protocolo | JWT (JSON Web Token) firmado por el backend de TalkLate (o un proveedor de identidad si se adopta uno) |
| Sesiones | Tokens con expiración (access corto, refresh más largo) |
| Recuperación de contraseña | Código con tiempo de validez limitado (ver Usuario-RN-8 en `arquitectura/modelo_datos.md`) |

## 4. Autorización

| Principio | Detalle |
| --- | --- |
| Granularidad | Por recurso/acción a medida que existan roles más allá de "Cliente Traductor" |
| Principio de mínimo privilegio | Cada rol solo tiene los permisos estrictamente necesarios |

## 5. Seguridad en Tránsito

| Capa | Medida |
| --- | --- |
| De la app al backend | TLS 1.2+ obligatorio |
| Del backend al motor de traducción o de voz | TLS obligatorio, especialmente si es un servicio de terceros |
| Del backend a la base de datos | Conexión cifrada |

## 6. Seguridad en Reposo

| Dato | Medida |
| --- | --- |
| BD transaccional | Cifrado por defecto del proveedor |
| Contenido de mensajes (MensajeOriginal, MensajeDestino) | Cifrado adicional recomendado dado que almacenan comunicación personal |
| Backups | Cifrado automático |

## 7. Seguridad de Aplicación

| Medida | Implementación |
| --- | --- |
| Validación de inputs | Según reglas de negocio definidas por entidad en `arquitectura/modelo_datos.md` |
| SQL Injection | Consultas parametrizadas u ORM, nunca SQL concatenado (TalkLate usa consultas parametrizadas en SQLite y, en SurrealDB, literales serializados con `lit`/`rid`; nunca texto del usuario concatenado) |
| Rate limiting | En la capa de API, especialmente sobre los endpoints de traducción (costo de cómputo/IA) |
| CORS | Configuración centralizada, orígenes explícitos |
| Dependency scanning | Automatizado en pipeline CI cuando exista |

## 8. Logging de Seguridad

| Evento | Se loguea |
| --- | --- |
| Login exitoso/fallido | Sí (sin contraseña) |
| Cambio de permisos | Sí |
| Acceso a contenido de conversaciones | Sí |
| Errores de autenticación/autorización | Sí |

**NUNCA loguear**: contraseñas, tokens JWT completos, contenido textual/de audio de los mensajes de los usuarios.

## 9. Cumplimiento Regulatorio

| Regulación | Aplica si | Medidas clave |
| --- | --- | --- |
| Ley 1581/2012 (Colombia) | Datos personales de ciudadanos colombianos | Consentimiento, finalidad, minimización, derecho al olvido |
| Protección de menores | Registro de usuarios | Edad mínima 13 años (ver Usuario-RN-2 en `arquitectura/modelo_datos.md`) |
| GDPR | Si hay usuarios en la UE | Consentimiento explícito, portabilidad, derecho al olvido |

## 10. Respuesta a Incidentes

| Paso | Acción |
| --- | --- |
| 1 | Detección |
| 2 | Contención (revocar accesos, aislar componentes) |
| 3 | Investigación |
| 4 | Remediación |
| 5 | Post-mortem |


## 11. Qué está aplicado y qué falta

Aplicado en el código:

- Contenido de los mensajes cifrado con AES-256-GCM (`TALKLATE_CLAVE_CIFRADO`), contraseñas con bcrypt y sesiones con
  JWT de 15 minutos y token de refresco rotativo.
- Logs en JSON sin correos, contraseñas, tokens, códigos ni contenido de mensajes.
- Límites de uso en login, registro, recuperación, mensajes y reportes de problemas; CORS con orígenes explícitos.
- Consentimiento al registrarse, edad mínima de 13 años y eliminación de la cuenta con todos sus datos (Ley 1581).
- Escaneo de dependencias, secretos y configuración con Trivy en cada pull request y cada semana (ADR-018).
- En producción el servidor exige `ADMIN_PASSWORD` y no acepta `root/root` como usuario de SurrealDB.

Pendiente:

- Política de custodia y rotación de claves: el prefijo `enc:v1:` no dice qué clave se usó, así que hoy cambiar la
  clave dejaría ilegibles los mensajes viejos (ver `arquitectura/revision_recomendaciones.md`, punto 4).
- Avisar en la app que el texto de los mensajes sale a Google Cloud (Vertex AI) y a ElevenLabs; hoy solo lo dice la
  política de datos.
- Tope de gasto diario en los servicios de IA.
- El despliegue será en Google Cloud (GCP); ahí falta definir el gestor de secretos y las copias de seguridad.
