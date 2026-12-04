# Modelo de Datos - TalkLate

**Fase 3 · Arquitectura de Software & Base de Datos**

**Estado:** las combinaciones unicas son una propuesta por entidad, pendiente de validar con el profesor Farid. Alineado con la base de datos (`backend/src/adaptadores/persistencia/sqlite/esquema.js`) desde el 14/10/2026: ver "Correspondencia con la base de datos" al final.

Cada entidad documenta sus atributos, sus reglas de negocio y sus **combinaciones unicas** (restricciones de unicidad simples o compuestas). La explicacion completa del profesor sobre las combinaciones unicas, con el ejemplo de Pais y Departamento, esta en `seguimiento/records/2026-08-15-mentoria.md`.

## Como llegamos a este modelo

El modelo de datos empezo como una hoja de Excel, el `Modelo de Dominio Enriquecido.xlsx` (`seguimiento/follow-up/modelo_dominio/`), donde escribimos cada objeto de dominio con sus atributos, responsabilidades, reglas de negocio y datos simulados. En la mentoria del 15/08/2026 el profesor Wider Farid Sanchez Garzon nos hizo ver que a casi todas las entidades les faltaban las combinaciones unicas. Nos lo explico con el ejemplo de Pais y Departamento: el nombre de un pais no se repite, pero el nombre de un departamento solo no se repite dentro del mismo pais. Con esa idea revisamos entidad por entidad y el 04/10/2026 cerramos la propuesta de combinaciones unicas para todas (seccion final de este documento).

El segundo cambio grande llego al programar. El 14/10/2026 implementamos el backend con SQLite (ADR-003) y, al pasar el Excel a tablas, aparecieron diferencias que registramos en ADR-008:

- En el Excel cada Lenguaje tenia un identificador de region. Asi "Espanol" tendria que repetirse por cada region donde se habla y su nombre dejaria de ser unico. Lo cambiamos por una relacion muchos a muchos (`LenguajeRegion`), que ademas sirve para validar Conversacion-RN-1.
- En MensajeDestino el mensaje original era un campo de texto que copiaba el contenido. Lo volvimos una referencia a MensajeOriginal, para que el contenido tenga un solo origen, y agregamos `notaCultural`, `aproximada` y `motor`, que el traductor necesitaba guardar.
- Usuario gano `contrasena` (solo el hash), `rol` y `consentimientoDatos`. La contrasena aparecia en los datos simulados y en las reglas RN-4 a RN-9, pero no en la lista de atributos del Excel. La fecha de nacimiento paso a marcarse como dato sensible; el Excel la marcaba por error como identificador junto con el correo.
- El canal ya no queda fijo para toda la conversacion: cada mensaje lleva el suyo, porque la persona puede alternar entre hablar y escribir. Por lo mismo Conversacion-RN-2 cambio: el idioma origen se detecta con el primer mensaje, sea de voz o de texto, y no solo con el primer audio.
- El catalogo de entonaciones paso de Formal, Informal y Tecnico a Neutral, Amigable, Alegre, Preocupado, Enojado y Formal.
- En la reunion de la semana del 14/10/2026 el profesor nos dijo que los reportes son dinamicos y no hacen parte del modelo de dominio inicial. Por eso `reporte`, `token_refresco`, `sesion_revocada` y `recuperacion` quedaron como tablas de soporte y no como objetos de dominio.

El tercer cambio fue de base de datos. El 15/10/2026 SurrealDB reemplazo a SQLite como fuente de verdad (ADR-012) y SQLite quedo solo para las pruebas que corren sin servidor. Las combinaciones unicas quedaron como indices `UNIQUE` en `backend/db/surreal/schema.surql`. Ese esquema usa nombres en ingles (`user`, `original_message`, `translated_message`), mientras que SQLite conserva los nombres en espanol del dominio; la traduccion de nombres queda encerrada en el adaptador (excepcion a ADR-009). Al escribirlo resolvimos otras ambiguedades del Excel, anotadas en `seguimiento/follow-up/modelo_dominio/schema/DECISIONES.md`: por ejemplo, el Excel marcaba Conversacion con LenguajePorConversacion como N:1, pero sus propios datos simulados ponian LC1 y LC2 en la misma conversacion, asi que lo modelamos como 1:N. El 23/10/2026 evaluamos pasar a PostgreSQL y decidimos quedarnos con SurrealDB, con la justificacion que esta en ADR-012.

Lo que todavia no esta al dia en este documento:

- La tabla de problemas reportados de la app (`problema` en SQLite, `problem_report` en SurrealDB) y el campo del genero inferido de la voz en el mensaje original ya existen en la base, pero aun no estan descritos aqui. Estan en la matriz de sensibilidad.
- Los datos simulados de Lenguaje y Region conservan California, Paris y Rio de Janeiro, heredados del Excel. El catalogo que carga la app hoy solo tiene Antioquia (Colombia) y New York (Estados Unidos).
- Las combinaciones unicas las reviso el profesor Farid el 02/12/2026 y nos pidio ajustarlas; ese ajuste esta en curso.
- La version del Excel del modelo de dominio y de su diagrama que esta en el repositorio es del 02/10/2026, anterior a ADR-008, y todavia no muestra estos cambios (por ejemplo `LenguajeRegion`, `notaCultural` o el consentimiento de datos). Falta subir la version actualizada.

Diagrama editable de referencia: [`diagramas/modelo_dominio.drawio`](diagramas/modelo_dominio.drawio).

---

## Objetos de dominio

| Objeto de dominio | Descripción |
| --- | --- |
| Usuario | Entidad que define a un usuario registrado en la aplicación, guardando de él sus datos personales y de interés. |
| Conversación | Entidad que representa una sesión de comunicación entre usuarios, conteniendo múltiples mensajes intercambiados a través de un canal específico. |
| Lenguaje | Entidad que representa un idioma disponible en el sistema para traducción y comunicación. |
| LenguajePorConversación | Entidad de relación que almacena las configuraciones de idioma específicas para cada conversación individual. |
| MensajeOriginal | Entidad que almacena el contenido original del mensaje antes de cualquier procesamiento o traducción. |
| MensajeDestino | Entidad que almacena el mensaje procesado/traducido listo para ser entregado al destinatario en su idioma preferido. |
| Canal | Entidad que define el medio a través del cual se transmiten los mensajes. |
| Entonación | Entidad que define el tono o estilo comunicativo a aplicar en los mensajes (formal, informal, técnico, etc.). |
| Región | Entidad que representa una región geográfica que puede influir en variaciones dialectales y culturales del lenguaje. |
| País | Entidad que representa un país específico, utilizado para contexto geográfico y configuraciones regionales. |

---

## Usuario

**Combinaciones unicas (propuesta, validar con Farid):**

| N. | Tipo | Atributos | Por que |
| --- | --- | --- | --- |
| 1 | Simple | correo | Usuario-RN-1: no puede haber dos cuentas con el mismo correo. |

| Atributo | Tipo | Longitud | Obligatorio | Sensible | Descripción |
| --- | --- | --- | --- | --- | --- |
| identificador | Alfanumérico (UUID) | 36 | Sí | No | Identifica de manera única a un usuario. Autogenerado. |
| nombre | Alfanumérico | 1–50 | Sí | No | Nombre del usuario. |
| apellido | Alfanumérico | 1–50 | Sí | No | Apellido del usuario. |
| correo | Alfanumérico | 5–320 | Sí | **Sí** | Correo electrónico, usado para contacto privado y seguridad. |
| fechaNacimiento | Fecha | - | Sí | **Sí** | Fecha de nacimiento; no puede ser mayor a la actual. |
| contrasena | Alfanumérico (hash bcrypt) | 60 | Sí | **Sí** | Solo se guarda el hash (Usuario-RN-4); nunca se devuelve ni se registra. |
| rol | Alfanumérico | 5–7 | Sí | No | `cliente` (por defecto) o `admin`. Lo asigna el sistema. |
| consentimientoDatos | Fecha y tiempo | - | Sí | **Sí** | Cuándo aceptó la política de tratamiento de datos (Ley 1581 de 2012). |

### Responsabilidades y reglas de negocio

| Responsabilidad | Entrada | Salida | Regla | Descripción | Excepción | Respuesta al usuario |
| --- | --- | --- | --- | --- | --- | --- |
| Registrar Usuario | identificador, nombre, apellido, correo, fecha de nacimiento | estado, mensaje | Usuario-RN-1 | Verificar que el correo no esté asociado previamente a una cuenta activa. | Ya existe un usuario con el mismo correo | "El correo electrónico ingresado ya está registrado en TalkLate. Por favor inicie sesión." |
| Registrar Usuario | | | Usuario-RN-2 | La edad calculada desde la fecha de nacimiento debe ser ≥ 13 años. | Usuario menor de 13 años | "Lo sentimos, debes ser mayor de 13 años para crear una cuenta." |
| Registrar Usuario | | | Usuario-RN-3 | El correo debe cumplir el formato estándar (usuario@dominio.com). | Formato inválido | "El formato del correo es inválido. Por favor revíselo." |
| Registrar Usuario | | | Usuario-RN-4 | La contraseña debe tener mínimo 8 caracteres, incluyendo mayúscula, número y carácter especial. | Contraseña débil | "La contraseña es débil. Debe tener al menos 8 caracteres, números y símbolos." |
| Iniciar sesión | correo, contraseña | estado, mensaje, token | Usuario-RN-5 | Verificar que el correo exista y la contraseña coincida. | Credenciales incorrectas | "Usuario o contraseña incorrectos. Por favor verifique sus credenciales." |
| Solicitar Recuperación de contraseña | correo | estado, mensaje | Usuario-RN-6 | Buscar cuenta activa vinculada al correo. | Correo no registrado | "No encontramos una cuenta asociada a este correo electrónico." |
| Solicitar Recuperación de contraseña | | | Usuario-RN-7 | Verificar envío exitoso del correo con el código. | Fallo en servicio de mensajería | "Ocurrió un error al enviar el código. Por favor intente nuevamente más tarde." |
| Restablecer Contraseña | correo, código, nueva contraseña | estado, mensaje | Usuario-RN-8 | El código debe coincidir con el generado y no haber expirado (ej. 15 min). | Código incorrecto/expirado | "El código de verificación es inválido o ha expirado. Solicite uno nuevo." |
| Restablecer Contraseña | | | Usuario-RN-9 | La nueva contraseña debe cumplir las mismas políticas que Usuario-RN-4. | Contraseña no válida | "La nueva contraseña no es segura. Use al menos 8 caracteres, números y símbolos." |
| Cerrar Sesión | - | estado, mensaje | Usuario-RN-10 | El token de autenticación debe ser válido, no expirado y corresponder a una sesión activa. | Sesión inactiva | "La sesión ya ha expirado o no es válida." |

### Datos simulados (muestra)

| Identificador | Nombre | Apellido | Correo | Fecha de nacimiento |
| --- | --- | --- | --- | --- |
| f256dadb-... | Julian David | Diaz Medina | diazjulian460@gmail.com | 2002-04-16 |
| d72f77e6-... | Diego Alejandro | Franco Atehortua | dafa123.daf@gmail.com | 2002-04-29 |

---

## Conversación

**Combinaciones unicas (propuesta, validar con Farid):** ninguna. El nombre tiene valor por defecto "Nueva Conversacion", asi que se repite. El identificador no cuenta porque ya es unico.

| Atributo | Tipo | Longitud | Obligatorio | Descripción |
| --- | --- | --- | --- | --- |
| identificador | Alfanumérico (UUID) | 36 | Sí | Autogenerado. |
| nombre | Alfanumérico | 3–80 | Sí | Default "Nueva Conversación"; no puede contener caracteres especiales o palabras ofensivas (Conversacion-RN-4). No se puede modificar el identificador (Conversacion-RN-5). |
| fecha y hora de inicio | Fecha y tiempo | - | Sí | Autogenerado. |
| usuario | Referencia a Usuario | - | Sí | Usuario que crea la conversación. |
| lenguajePorConversacion | Referencia a LenguajePorConversacion | - | Sí | Configuración de idiomas de la conversación. |

### Reglas de negocio

| Regla | Descripción |
| --- | --- |
| Conversacion-RN-1 | Una conversación debe tener definido un idioma destino antes de iniciar la traducción; la Región seleccionada debe ser válida para el Lenguaje elegido. |
| Conversacion-RN-2 | El idioma origen se detecta automáticamente con el primer mensaje (de voz o de texto) y no puede cambiar durante esa conversación. |
| Conversacion-RN-3 | Los pares de idiomas origen-destino deben estar soportados por el sistema antes de iniciar la conversación. |
| Conversacion-RN-4 | El nombre de la conversación no puede contener caracteres especiales o palabras ofensivas. |
| Conversacion-RN-5 | No se puede modificar el identificador. |

### Responsabilidades

| Responsabilidad | Entrada | Salida | Descripción |
| --- | --- | --- | --- |
| Configurar Parámetros de Traducción | Lenguaje, Región | estado, mensaje | Establece el contexto antes de enviar mensajes; idioma y región destino obligatorios, origen opcional. |
| Traducir Mensaje | MensajeOriginal | estado, mensaje, MensajeDestino | Funcionalidad principal: recibe el mensaje (audio o texto), detecta origen si falta, procesa modismos/contexto emocional y genera el MensajeDestino por el mismo canal de entrada. Valida formato de audio compatible (mp3, wav, m4a), no vacío, dentro de límites de duración. |
| Consultar historial de conversaciones | identificador | Lista\<Conversacion\> | Recupera mensajes origen y destino vinculados al ID de conversación. |
| Registrar / Eliminar / Consultar Conversación | - | - | CRUD estándar sobre la entidad. |

### Datos simulados (muestra)

| Identificador | Nombre | Usuario | Lenguaje por conversación |
| --- | --- | --- | --- |
| 1520f08a-... | Conversación 1 | Julian David | LC1 |
| cbe289b6-... | Conversación 2 | Diego Alejandro | LC2 |

---

## Lenguaje

**Combinaciones unicas (propuesta, validar con Farid):**

| N. | Tipo | Atributos | Por que |
| --- | --- | --- | --- |
| 1 | Simple | nombre | La regla del lenguaje dice que el nombre no puede repetirse. |
| 2 | Simple | codigo | El codigo ISO (es, en, fr) identifica un idioma. |

Como la region ya no es un atributo del lenguaje sino una relacion muchos a muchos (`LenguajeRegion`), el nombre del lenguaje si puede ser unico: "Espanol" existe una vez y se relaciona con Antioquia, Bogota, Madrid, etc. Decision registrada en ADR-008.

| Atributo | Tipo | Longitud | Obligatorio | Descripción |
| --- | --- | --- | --- | --- |
| identificador | Alfanumérico (UUID) | 36 | Sí | Autogenerado. |
| nombre | Alfanumérico | 1–50 | Sí | Nombre del idioma. No puede repetirse. |
| regiones | Referencia a Región (varias) | - | No | Regiones donde se habla el lenguaje (relación muchos a muchos `LenguajeRegion`, ver abajo). |
| codigo | Alfanumérico | 2–5 | Sí | Formato ISO 639-1 / 639-2 (es, en, fr, etc.). |
| activo | Lógico | - | Sí | Indica si el idioma está disponible para traducción. Default `false`. |

### Reglas de negocio y responsabilidades

| Responsabilidad | Regla | Descripción |
| --- | --- | --- |
| Listar lenguajes disponibles | - | El nombre de un lenguaje no puede repetirse; no pueden existir dos lenguajes con identificadores iguales. |
| Generar reporte de mala traducción | - | Permite reportar una mala traducción del modelo, promoviendo su mejora. |

### Datos simulados (muestra)

| Nombre | Región |
| --- | --- |
| Español | Antioquia |
| Inglés | California |
| Francés | Paris |
| Portugués | Rio de Janeiro |

---

## LenguajePorConversación

**Combinaciones unicas (propuesta, validar con Farid):**

| N. | Tipo | Atributos | Por que |
| --- | --- | --- | --- |
| 1 | Compuesta | conversacion + lenguaje | Un mismo lenguaje no puede estar dos veces en la misma conversacion. |

| Atributo | Tipo | Longitud | Obligatorio | Descripción |
| --- | --- | --- | --- | --- |
| identificador | Alfanumérico (UUID) | 36 | Sí | Autogenerado. |
| nombre | Alfanumérico | 3–5 | Sí | Autogenerado y calculado, formato `LC{n}` incrementado por registro. |
| conversacion | Referencia a Conversación | - | Sí | Conversación a la que pertenece el lenguaje. |
| lenguaje | Referencia a Lenguaje | - | Sí | Lenguaje en el que está dada la conversación. |

### Reglas de negocio

No se puede modificar el identificador; no pueden existir dos registros con identificadores
iguales.

### Datos simulados (muestra)

| Nombre | Conversación | Lenguaje |
| --- | --- | --- |
| LC1 | Conversación 1 | Español |
| LC2 | Conversación 1 | Inglés |

---

## MensajeOriginal

**Combinaciones unicas (propuesta, validar con Farid):** ninguna. Dos mensajes pueden tener el mismo contenido ("Hola") en la misma conversacion.

| Atributo | Tipo | Longitud | Obligatorio | Sensible | Descripción |
| --- | --- | --- | --- | --- | --- |
| identificador | Alfanumérico (UUID) | 36 | Sí | No | Autogenerado. |
| contenido | Texto | 1–5000 | Sí | **Sí** | Contenido textual del mensaje en su idioma original; no puede ser solo espacios. |
| fechaCreacion | Fecha | - | Sí | No | Autogenerado, no mayor a la actual. |
| lenguajeConversacion | Referencia a LenguajePorConversacion | - | Sí | Lenguaje en el que fue expresado el mensaje. |
| canal | Referencia a Canal | - | Sí | Canal por el cual se transmite el mensaje. |
| entonación | Referencia a Entonación | - | Sí | Entonación con la que se dio el mensaje. |

### Datos simulados (muestra)

| LenguajeConversación | Canal | Contenido | Entonación |
| --- | --- | --- | --- |
| LC1 | Voz | "Hay que ponerse las pilas con el trabajo" | Preocupado |
| LC2 | Voz | "Let's start now" | Neutral |

---

## MensajeDestino

**Combinaciones unicas (propuesta, validar con Farid):** ninguna por ahora. Si se decide que un mensaje original tiene una sola traduccion por lenguaje, seria (mensajeOriginal + lenguajeConversacion).

| Atributo | Tipo | Longitud | Obligatorio | Descripción |
| --- | --- | --- | --- | --- |
| identificador | Alfanumérico (UUID) | 36 | Sí | Autogenerado. |
| mensajeOriginal | Referencia a MensajeOriginal | - | Sí | Mensaje del que sale esta traducción. |
| contenidoTraducido | Texto (cifrado) | 1–5000 | Sí | Contenido del mensaje traducido; se guarda cifrado (AES-256-GCM). |
| notaCultural | Texto | 0–2000 | No | Explicación del modismo adaptado, si lo hubo. |
| aproximada | Lógico | - | Sí | Verdadero si quedaron palabras sin traducir. |
| motor | Alfanumérico | 1–60 | Sí | Motor que tradujo (`qwen:...`, `claude:...` o `local`). |
| fechaCreacion | Fecha | - | Sí | Autogenerado, no mayor a la actual. |
| estadoEntrega | Alfanumérico | 1–15 | Sí | Valores: `Pendiente` (default), `Enviado`, `Entregado`, `Fallido`. |
| lenguajeConversacion | Referencia a LenguajePorConversacion | - | Sí | Lenguaje al que se tradujo el mensaje. |

### Datos simulados (muestra)

| LenguajeConversación | Mensaje Original | Contenido Traducido |
| --- | --- | --- |
| LC2 | "Hay que ponerse las pilas con el trabajo" | "We need to get cracking on the work." |
| LC1 | "Let's start now" | "Empecemos de una vez." |

---

## Canal

**Combinaciones unicas (propuesta, validar con Farid):**

| N. | Tipo | Atributos | Por que |
| --- | --- | --- | --- |
| 1 | Simple | nombre | No puede haber dos canales llamados "Voz" o "Texto". |

| Atributo | Tipo | Longitud | Obligatorio | Descripción |
| --- | --- | --- | --- | --- |
| identificador | Alfanumérico (UUID) | 36 | Sí | Autogenerado. |
| nombre | Alfanumérico | 3–50 | Sí | Nombre descriptivo del canal (ej. Texto, Voz). |

### Responsabilidades

- Mostrar las opciones por las que se puede enviar o entregar un mensaje (cuadro de texto o
  captura por voz) una vez configuradas las opciones de traducción.
- Identificar el canal por el cual llegó cada mensaje (cada mensaje lleva su propio canal: la persona
  puede alternar entre hablar y escribir dentro de la misma conversación).
- Entregar el mensaje traducido aplicando el canal configurado.

### Datos simulados

| Nombre |
| --- |
| Texto |
| Voz |

---

## Entonación

**Combinaciones unicas (propuesta, validar con Farid):**

| N. | Tipo | Atributos | Por que |
| --- | --- | --- | --- |
| 1 | Simple | nombre | No puede haber dos entonaciones con el mismo nombre. |

| Atributo | Tipo | Longitud | Obligatorio | Descripción |
| --- | --- | --- | --- | --- |
| identificador | Alfanumérico (UUID) | 36 | Sí | Autogenerado. |
| nombre | Alfanumérico | 3–30 | Sí | Nombre de la entonación. Catálogo inicial: Neutral, Amigable, Alegre, Preocupado, Enojado, Formal. |
| activo | Booleano | - | Sí | Default `true`. Indica si está disponible para uso. |

### Responsabilidades

- Identificar el tono y matices de un mensaje origen recibido.
- Aplicar el tono y matices identificados al mensaje destino generado.

### Datos simulados

| Nombre |
| --- |
| Preocupado |
| Amigable |
| Neutral |
| Enojado |

---

## Región

**Combinaciones unicas (propuesta, validar con Farid):**

| N. | Tipo | Atributos | Por que |
| --- | --- | --- | --- |
| 1 | Compuesta | nombre + identificador de pais | El nombre de una region no se repite dentro del mismo pais (caso del ejemplo de Farid). Si puede repetirse en paises distintos. |

| Atributo | Tipo | Longitud | Obligatorio | Descripción |
| --- | --- | --- | --- | --- |
| identificador | Alfanumérico (UUID) | 36 | Sí | Autogenerado. |
| nombre | Alfanumérico | 2–100 | Sí | Nombre de la región geográfica. |
| identificador de País | Alfanumérico (UUID) | 36 | Sí | País al que pertenece la región. |

### Responsabilidades

- Listar regiones disponibles al configurar opciones de traducción.
- Configurar región destino para la conversación.
- Identificar automáticamente la región origen a partir del mensaje.
- Aplicar matices culturales de la región destino al mensaje de forma automática.

### Datos simulados

| Nombre | País |
| --- | --- |
| Antioquia | Colombia |
| California | Estados Unidos |
| Paris | Francia |
| Rio de Janeiro | Brasil |

---

## País

**Combinaciones unicas (propuesta, validar con Farid):**

| N. | Tipo | Atributos | Por que |
| --- | --- | --- | --- |
| 1 | Simple | nombre | No pueden existir dos paises con el mismo nombre. |
| 2 | Simple | codigo | No debe repetirse el codigo del pais (ISO 3166-1). |

| Atributo | Tipo | Longitud | Obligatorio | Descripción |
| --- | --- | --- | --- | --- |
| identificador | Alfanumérico (UUID) | 36 | Sí | Autogenerado. |
| nombre | Alfanumérico | 1–50 | Sí | Nombre del país. **Combinación única.** |
| código | Alfanumérico | 2–5 | Sí | Formato ISO 3166-1 alfa-2 (CO, ES, MX, etc.). |

### Responsabilidades

- Identificar automáticamente el país al cual pertenece una región.

### Datos simulados

| Nombre |
| --- |
| Colombia |
| Estados Unidos |
| Francia |
| Brasil |

---

## LenguajeRegion (relación)

Relación muchos a muchos entre Lenguaje y Región: una región puede hablar varios idiomas (Texas: inglés y español) y un idioma se habla en varias regiones. Permite validar Conversacion-RN-1 ("la región seleccionada debe ser válida para el lenguaje elegido").

**Combinación única:** compuesta (lenguaje + región).

## Tablas de soporte (no son objetos de dominio)

El mentor indicó que los reportes son dinámicos y no hacen parte del modelo de dominio inicial. Estas tablas existen solo para que el sistema funcione y se documentan para que el MER coincida con la base de datos (`backend/src/adaptadores/persistencia/sqlite/esquema.js`):

| Tabla | Para qué |
| --- | --- |
| `reporte` | Guarda el reporte de mala traducción (responsabilidad "Generar reporte de mala traducción" de Lenguaje): mensaje, motivo, sugerencia, estado. Combinación única: mensaje destino + usuario. |
| `token_refresco` | Sesiones: hash del token de refresco, vencimiento y si fue revocado. |
| `sesion_revocada` | Tokens de acceso invalidados al cerrar sesión (Usuario-RN-10). |
| `recuperacion` | Código de recuperación de contraseña (hash, vencimiento de 15 minutos, usado) (Usuario-RN-8). |

## Correspondencia con la base de datos

Los nombres de las tablas siguen el modelo de dominio (lenguaje ubicuo, ADR-009): `usuario`, `conversacion`, `lenguaje`, `lenguaje_por_conversacion`, `mensaje_original`, `mensaje_destino`, `canal`, `entonacion`, `region`, `pais`, `lenguaje_region`. `MensajeOriginal.contenido` y `MensajeDestino.contenidoTraducido` se guardan cifrados (ver `requerimientos/matriz_sensibilidad_datos.md`).

## Nota metodológica sobre combinaciones únicas (ya aplicada como propuesta a todas las entidades)

Explicada por el mentor en la sesión del 2026-08-15: las combinaciones únicas indican qué datos
no se pueden repetir dentro de un registro (numeradas Combinación Única 1, 2, 3... si hay más de
una, cada una con un color distintivo en la hoja de muestreo original). Pueden ser:

- **Simples**: un solo atributo no se repite (ej. País.nombre).
- **Compuestas**: la combinación de varios atributos no se repite, incluso si cada atributo por
  separado sí podría repetirse (ej. Región.nombre no se repite *dentro del mismo* País; la
  combinación (nombre, país) sí es única aunque "Antioquia" podría en teoría existir como nombre
  de región en otro país).

El identificador nunca se marca como combinación única (ya es único por definición). No es
obligatorio que un objeto de dominio tenga combinaciones únicas, pero es normal que tenga más de
una. Al principio solo Region y Pais tenian el caso identificado; desde el 04/10/2026 la propuesta
cubre todas las entidades (ver la tabla de combinaciones unicas de cada una).
