# Matriz de sensibilidad de datos - TalkLate

**Fase 2 - exigida por `convenciones/seguridad.md` sección 1.** Clasifica cada dato del sistema y dice qué control lo protege y dónde está implementado.

Esta matriz la empezamos el 14/10/2026, cuando el backend ya guardaba usuarios, conversaciones y mensajes y teníamos que decidir cómo proteger cada dato (ADR-010). La convención de seguridad del proyecto la exige, pero también nos sirvió para algo práctico: recorrer dato por dato y responder quién lo puede ver, si va cifrado, si puede aparecer en los logs y dónde está el código que lo protege. De ese ejercicio salieron decisiones como cifrar en reposo el contenido de los mensajes y no escribir nunca el correo en los logs.

La matriz cambia cuando cambia la app. La última actualización fue el 12/11/2026: en la revisión OWASP del día anterior nos dimos cuenta de que el género que inferimos de la voz se guardaba por mensaje y no aparecía aquí, y de que el texto ya salía a Google Cloud (Vertex) y a ElevenLabs sin que la matriz ni la política de datos los nombraran. Agregamos esas filas y la sección de envío a terceros.

Clasificaciones: **Público**, **Interno** (solo usuarios autenticados), **Confidencial** (roles específicos), **PII** (identifica personas naturales).

| Entidad | Dato | Clasificación | Controles | Dónde se implementa |
| --- | --- | --- | --- | --- |
| Usuario | identificador | Interno | JWT | `backend/src/aplicacion/sesiones.js` |
| Usuario | nombre, apellido | PII | JWT, solo el dueño lo ve, se borra al eliminar la cuenta | `aplicacion/cuentas.js` (`/usuarios/yo`) |
| Usuario | correo | PII | JWT; nunca se escribe en los logs; único (Usuario-RN-1) | `compartido/log.js` filtra `correo` |
| Usuario | fecha de nacimiento | PII | Solo para validar la edad mínima (13 años); no se muestra a terceros | `dominio/validaciones.js` |
| Usuario | contraseña | Confidencial | Solo se guarda el hash (bcrypt); nunca en logs ni respuestas | `aplicacion/cuentas.js` |
| Usuario | rol | Confidencial | Solo el servidor lo asigna; RBAC en rutas de administrador | `adaptadores/http/sesion.js` (`requerirAdmin`) |
| Usuario | consentimiento de datos | PII | Fecha de aceptación de la política (Ley 1581) | `usuario.consentimiento_datos` |
| Sesión | token de acceso | Confidencial | JWT de 15 minutos, revocable; nunca en logs | `aplicacion/sesiones.js` |
| Sesión | token de refresco | Confidencial | 30 días, se guarda solo su hash, se rota y se revoca al cerrar sesión | tabla `token_refresco` |
| Recuperación | código de 6 dígitos | Confidencial | Hash, 15 minutos, un solo uso, límite de solicitudes; nunca en logs | `aplicacion/cuentas.js` |
| Conversación | nombre, fechas | PII (asociado a la persona) | Solo el dueño; se borra con la cuenta | `aplicacion/conversaciones.js` |
| MensajeOriginal | contenido (texto o voz transcrita) | PII | **Cifrado en reposo** AES-256-GCM; solo el dueño; nunca en logs; se borra con la conversación o la cuenta | `adaptadores/cifrado/aesGcm.js` |
| MensajeDestino | contenido traducido | PII | Igual que el mensaje original | `adaptadores/cifrado/aesGcm.js` |
| MensajeDestino | nota cultural, motor, estado | Interno | JWT | - |
| Reporte | motivo, sugerencia | PII | Solo el autor (al crearlo) y el administrador; se borra con la cuenta | `aplicacion/reportes.js` |
| Lenguaje, Región, País, Canal, Entonación | catálogo | Interno | JWT para leer; solo administrador para cambiar | `aplicacion/catalogo.js` |
| Mensaje hablado | audio grabado y medidas de volumen | PII | Viaja por HTTPS, se transcribe en el servidor (Whisper local) y no se guarda: solo queda el texto cifrado; tipo y tamaño validados (máximo 10 MB) | `aplicacion/conversaciones.js` |
| Género inferido de la voz | hombre o mujer, estimado por el pitch del audio | PII (dato inferido) | Se guarda por mensaje (`mensaje_original.genero`) solo para elegir la voz de salida y viaja a ElevenLabs; no se muestra a terceros; se borra con la cuenta | `adaptadores/audio/genero.js` |
| Problema de la app | descripción, categoría, contacto (texto libre) | PII | Solo el autor (al crearlo) y el administrador; máximo 10 por hora por usuario; se borra con la cuenta | `aplicacion/problemas.js` |
| Voz sintetizada | audio de la traducción | PII | Solo en memoria del servidor, con id aleatorio de 128 bits que vence en 5 minutos; nunca en la base ni en logs | `aplicacion/voz.js` |
| Logs | eventos | Interno | JSON, solo identificadores (nunca correo, contraseña, token, código ni contenido) | `compartido/log.js` |

## Envío a terceros

- **Claude Sonnet en Google Vertex AI (traducción):** es el motor principal (ADR-020). El texto del mensaje y el contexto del prompt (idiomas, región, tono y, en voz, una descripción de cómo habló la persona) se envían a Google Cloud para traducirlo.
- **Qwen local (Ollama):** adaptador alternativo que corre en el servidor de TalkLate y no envía nada a terceros; no se usa en la configuración actual.
- **Whisper local:** corre en el servidor de TalkLate; el audio original no sale a terceros.
- **ElevenLabs (voz):** recibe el texto ya traducido, el tono, el género de quien habla y la velocidad para generar el audio; nunca recibe el audio original.
- **Azure Speech u OpenAI (respaldo de voz):** si se usan, reciben solo el texto ya traducido para convertirlo en voz.

Todo esto se informa en la política de tratamiento de datos (`politica_tratamiento_datos.md`), que el usuario acepta al registrarse.

## Retención

Los datos se conservan mientras la cuenta exista. La persona puede borrar conversaciones o su cuenta completa en cualquier momento (derecho al olvido). Los tokens revocados y vencidos se limpian automáticamente.

## Pendiente para producción

- TLS (HTTPS) en todos los tramos.
- Cifrado de la base y de los respaldos por el proveedor (SurrealDB Cloud).
- Servicio de correo real conectado al puerto `Notificador` para el código de recuperación (hoy no hay servicio de correo: en desarrollo el adaptador `adaptadores/correo/consola.js` devuelve el código en la respuesta para poder probar).
