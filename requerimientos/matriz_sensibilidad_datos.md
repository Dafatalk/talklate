# Matriz de sensibilidad de datos - TalkLate

**Fase 2 - exigida por `convenciones/seguridad.md` seccion 1.** Clasifica cada dato del sistema y dice que control lo protege y donde esta implementado.

Esta matriz la empezamos el 14/10/2026, cuando el backend ya guardaba usuarios, conversaciones y mensajes y teniamos que decidir como proteger cada dato (ADR-010). La convencion de seguridad del proyecto la exige, pero tambien nos sirvio para algo practico: recorrer dato por dato y responder quien lo puede ver, si va cifrado, si puede aparecer en los logs y donde esta el codigo que lo protege. De ese ejercicio salieron decisiones como cifrar en reposo el contenido de los mensajes y no escribir nunca el correo en los logs.

La matriz cambia cuando cambia la app. La ultima actualizacion fue el 12/11/2026: en la revision OWASP del dia anterior nos dimos cuenta de que el genero que inferimos de la voz se guardaba por mensaje y no aparecia aqui, y de que el texto ya salia a Google Cloud (Vertex) y a ElevenLabs sin que la matriz ni la politica de datos los nombraran. Agregamos esas filas y la seccion de envio a terceros.

Clasificaciones: **Publico**, **Interno** (solo usuarios autenticados), **Confidencial** (roles especificos), **PII** (identifica personas naturales).

| Entidad | Dato | Clasificacion | Controles | Donde se implementa |
| --- | --- | --- | --- | --- |
| Usuario | identificador | Interno | JWT | `backend/src/aplicacion/sesiones.js` |
| Usuario | nombre, apellido | PII | JWT, solo el dueno lo ve, se borra al eliminar la cuenta | `aplicacion/cuentas.js` (`/usuarios/yo`) |
| Usuario | correo | PII | JWT; nunca se escribe en los logs; unico (Usuario-RN-1) | `compartido/log.js` filtra `correo` |
| Usuario | fecha de nacimiento | PII | Solo para validar la edad minima (13 anos); no se muestra a terceros | `dominio/validaciones.js` |
| Usuario | contrasena | Confidencial | Solo se guarda el hash (bcrypt); nunca en logs ni respuestas | `aplicacion/cuentas.js` |
| Usuario | rol | Confidencial | Solo el servidor lo asigna; RBAC en rutas de administrador | `adaptadores/http/sesion.js` (`requerirAdmin`) |
| Usuario | consentimiento de datos | PII | Fecha de aceptacion de la politica (Ley 1581) | `usuario.consentimiento_datos` |
| Sesion | token de acceso | Confidencial | JWT de 15 minutos, revocable; nunca en logs | `aplicacion/sesiones.js` |
| Sesion | token de refresco | Confidencial | 30 dias, se guarda solo su hash, se rota y se revoca al cerrar sesion | tabla `token_refresco` |
| Recuperacion | codigo de 6 digitos | Confidencial | Hash, 15 minutos, un solo uso, limite de solicitudes; nunca en logs | `aplicacion/cuentas.js` |
| Conversacion | nombre, fechas | PII (asociado a la persona) | Solo el dueno; se borra con la cuenta | `aplicacion/conversaciones.js` |
| MensajeOriginal | contenido (texto o voz transcrita) | PII | **Cifrado en reposo** AES-256-GCM; solo el dueno; nunca en logs; se borra con la conversacion o la cuenta | `adaptadores/cifrado/aesGcm.js` |
| MensajeDestino | contenido traducido | PII | Igual que el mensaje original | `adaptadores/cifrado/aesGcm.js` |
| MensajeDestino | nota cultural, motor, estado | Interno | JWT | - |
| Reporte | motivo, sugerencia | PII | Solo el autor (al crearlo) y el administrador; se borra con la cuenta | `aplicacion/reportes.js` |
| Lenguaje, Region, Pais, Canal, Entonacion | catalogo | Interno | JWT para leer; solo administrador para cambiar | `aplicacion/catalogo.js` |
| Mensaje hablado | audio grabado y medidas de volumen | PII | Viaja por HTTPS, se transcribe en el servidor (Whisper local) y no se guarda: solo queda el texto cifrado; tipo y tamano validados (maximo 10 MB) | `aplicacion/conversaciones.js` |
| Genero inferido de la voz | hombre o mujer, estimado por el pitch del audio | PII (dato inferido) | Se guarda por mensaje (`mensaje_original.genero`) solo para elegir la voz de salida y viaja a ElevenLabs; no se muestra a terceros; se borra con la cuenta | `adaptadores/audio/genero.js` |
| Problema de la app | descripcion, categoria, contacto (texto libre) | PII | Solo el autor (al crearlo) y el administrador; maximo 10 por hora por usuario; se borra con la cuenta | `aplicacion/problemas.js` |
| Voz sintetizada | audio de la traduccion | PII | Solo en memoria del servidor, con id aleatorio de 128 bits que vence en 5 minutos; nunca en la base ni en logs | `aplicacion/voz.js` |
| Logs | eventos | Interno | JSON, solo identificadores (nunca correo, contrasena, token, codigo ni contenido) | `compartido/log.js` |

## Envio a terceros

- **Claude Sonnet en Google Vertex AI (traduccion):** es el motor principal (ADR-020). El texto del mensaje y el contexto del prompt (idiomas, region, tono y, en voz, una descripcion de como hablo la persona) se envian a Google Cloud para traducirlo.
- **Qwen local (Ollama):** adaptador alternativo que corre en el servidor de TalkLate y no envia nada a terceros; no se usa en la configuracion actual.
- **Whisper local:** corre en el servidor de TalkLate; el audio original no sale a terceros.
- **ElevenLabs (voz):** recibe el texto ya traducido, el tono, el genero de quien habla y la velocidad para generar el audio; nunca recibe el audio original.
- **Azure Speech u OpenAI (respaldo de voz):** si se usan, reciben solo el texto ya traducido para convertirlo en voz.

Todo esto se informa en la politica de tratamiento de datos (`politica_tratamiento_datos.md`), que el usuario acepta al registrarse.

## Retencion

Los datos se conservan mientras la cuenta exista. La persona puede borrar conversaciones o su cuenta completa en cualquier momento (derecho al olvido). Los tokens revocados y vencidos se limpian automaticamente.

## Pendiente para produccion

- TLS (HTTPS) en todos los tramos.
- Cifrado de la base y de los respaldos por el proveedor (SurrealDB Cloud).
- Servicio de correo real conectado al puerto `Notificador` para el codigo de recuperacion (hoy no hay servicio de correo: en desarrollo el adaptador `adaptadores/correo/consola.js` devuelve el codigo en la respuesta para poder probar).
