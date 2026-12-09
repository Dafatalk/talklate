# Decisiones del esquema de SurrealDB

Aquí dejamos cómo resolvimos las ambigüedades del Excel del modelo de dominio enriquecido al
pasarlo al esquema de SurrealDB.

## Idioma de los identificadores

El 14/10/2026 decidimos que las tablas y los campos del esquema van en inglés y en snake_case. El
dominio del Excel está en español, pero el esquema y el seed siguen la convención de los
artefactos técnicos. Las tablas quedaron así: `pais` es `country`, `lenguaje` es `language`,
`usuario` es `user`, `canal` es `channel`, `entonacion` es `tone`, `conversacion` es
`conversation`, `lenguaje_por_conversacion` es `conversation_language`, `mensaje_original` es
`original_message` y `mensaje_destino` es `translated_message`. `region` ya estaba en inglés.

Los valores de los enum también van en inglés, por ejemplo
`delivery_status INSIDE ['Pending','Sent','Delivered','Failed']`.

## Identificadores

Usamos el `id` nativo de cada registro de SurrealDB (`country:uuid`, etc.) en vez de un campo
`identifier` con un UUID repetido. Se crea con `CREATE table:rand::uuid() SET ...` o dejando que
Surreal asigne el id. Las claves de negocio (correo, códigos ISO, nombres de catálogo) son campos
con índice `UNIQUE`, no la llave primaria.

## Referencias tipadas

`language.region` pasa a `record<region>` y `region.country` a `record<country>`; en el Excel
venían como UUID alfanuméricos. Las demás llaves foráneas ya eran objetos de dominio y quedaron
como `record<tabla>` con nombres en snake_case.

## Conversation y ConversationLanguage

La relación es 1:N y la modelamos solo con `conversation_language.conversation`. No pusimos un
campo `conversation_language` en `conversation`: el Excel lo marca como N:1, pero en los datos
simulados LC1 y LC2 apuntan a la misma "Conversación 1". Así evitamos una relación circular y
seguimos el patrón de tabla puente.

## TranslatedMessage y OriginalMessage

Agregamos `translated_message.original_message` como `record<original_message>` y quitamos el campo
de texto libre `mensajeOriginal` del Excel, que repetía el contenido. `translated_content` se
queda. Lo hicimos por integridad referencial y para que el contenido original tenga un solo
origen.

## User y contraseña

Agregamos `password_hash` (`string`). Aparece en los datos simulados y en RN-4 a RN-9, pero no
estaba en la lista de atributos del Excel. Solo guardamos el hash, nunca la contraseña en texto, y
la complejidad se valida en la aplicación.

`email` es UNIQUE y es el identificador de negocio. `birth_date` no es identificador (el Excel lo
marcaba por error junto con el correo); es un `datetime` con ASSERT `<= time::now()`, y la edad
mínima de 13 años (RN-2) se valida en la aplicación. `nombre` y `apellido` del Excel pasan a
`first_name` y `last_name`.

## Enum y valores por defecto

- `translated_message.delivery_status`: ASSERT `INSIDE ['Pending','Sent','Delivered','Failed']`,
  por defecto `'Pending'`.
- `language.active` por defecto `false` y `tone.active` por defecto `true`, como dice el Excel.
- `conversation.name` por defecto `'New Conversation'`.
- `started_at` y `created_at` son `datetime` con valor por defecto `time::now()`. El Excel a veces
  los tipa solo como "Fecha", pero las descripciones y los datos simulados incluyen la hora.

## Nombres

Tablas y campos en snake_case en inglés: `birth_date`, `started_at`, `created_at`,
`translated_content`, `delivery_status`, `password_hash`, `conversation_language`, etc. Usamos
`country.code` en vez del campo "código" con tilde del Excel, para que SurrealQL quede en ASCII, e ignoramos los errores de
escritura del Excel ("Lenguage", "Paisales").

## Índices UNIQUE

| Tabla | Campos |
|---|---|
| `user` | `email` |
| `language` | `name`; `code` |
| `channel` | `name` |
| `tone` | `name` |
| `country` | `name`; `code` |
| `region` | `name` + `country` |
| `conversation_language` | `conversation` + `language` |

El profesor revisó las combinaciones únicas el 02/12/2026 y nos pidió ajustarlas. Ese ajuste está
en curso, así que esta tabla puede cambiar.

## Datos base del seed (`seed_catalogos.surql`)

En el seed dejamos solo dos contextos regionales: inglés con `country:united_states` /
`region:miami` y español con `country:colombia` / `region:antioquia`. (Después cambiamos la región
de ejemplo de Miami a New York en la app.)

El seed trae los catálogos (country, region, language, channel, tone) y también datos
transaccionales (user, conversation, conversation_language, original_message,
translated_message) que repiten las muestras de simulación de `arquitectura/modelo_datos.md` y las
reglas de negocio: correo único y válido, solo `password_hash`, edad de 13 años o más, unicidad
compuesta de región y el enum de `delivery_status`. Las traducciones del seed tienen en cuenta el
matiz cultural (por ejemplo, "parcero" pasa a "buddy") y no son palabra por palabra.

## Lo que el esquema no cubre

Los permisos finos (`PERMISSIONS`) los dejamos para cuando se defina el despliegue. Los tokens de
sesión y los códigos de recuperación no son entidades del Excel y viven en la capa de
autenticación. En el dominio no hay herencia.
