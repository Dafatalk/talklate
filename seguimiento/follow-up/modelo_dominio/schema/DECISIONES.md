# Decisiones del esquema de SurrealDB

Aqui dejamos como resolvimos las ambiguedades del Excel del modelo de dominio enriquecido al
pasarlo al esquema de SurrealDB.

## Idioma de los identificadores

El 14/10/2026 decidimos que las tablas y los campos del esquema van en ingles y en snake_case. El
dominio del Excel esta en espanol, pero el esquema y el seed siguen la convencion de los
artefactos tecnicos. Las tablas quedaron asi: `pais` es `country`, `lenguaje` es `language`,
`usuario` es `user`, `canal` es `channel`, `entonacion` es `tone`, `conversacion` es
`conversation`, `lenguaje_por_conversacion` es `conversation_language`, `mensaje_original` es
`original_message` y `mensaje_destino` es `translated_message`. `region` ya estaba en ingles.

Los valores de los enum tambien van en ingles, por ejemplo
`delivery_status INSIDE ['Pending','Sent','Delivered','Failed']`.

## Identificadores

Usamos el `id` nativo de cada registro de SurrealDB (`country:uuid`, etc.) en vez de un campo
`identifier` con un UUID repetido. Se crea con `CREATE table:rand::uuid() SET ...` o dejando que
Surreal asigne el id. Las claves de negocio (correo, codigos ISO, nombres de catalogo) son campos
con indice `UNIQUE`, no la llave primaria.

## Referencias tipadas

`language.region` pasa a `record<region>` y `region.country` a `record<country>`; en el Excel
venian como UUID alfanumericos. Las demas llaves foraneas ya eran objetos de dominio y quedaron
como `record<tabla>` con nombres en snake_case.

## Conversation y ConversationLanguage

La relacion es 1:N y la modelamos solo con `conversation_language.conversation`. No pusimos un
campo `conversation_language` en `conversation`: el Excel lo marca como N:1, pero en los datos
simulados LC1 y LC2 apuntan a la misma "Conversacion 1". Asi evitamos una relacion circular y
seguimos el patron de tabla puente.

## TranslatedMessage y OriginalMessage

Agregamos `translated_message.original_message` como `record<original_message>` y quitamos el campo
de texto libre `mensajeOriginal` del Excel, que repetia el contenido. `translated_content` se
queda. Lo hicimos por integridad referencial y para que el contenido original tenga un solo
origen.

## User y contrasena

Agregamos `password_hash` (`string`). Aparece en los datos simulados y en RN-4 a RN-9, pero no
estaba en la lista de atributos del Excel. Solo guardamos el hash, nunca la contrasena en texto, y
la complejidad se valida en la aplicacion.

`email` es UNIQUE y es el identificador de negocio. `birth_date` no es identificador (el Excel lo
marcaba por error junto con el correo); es un `datetime` con ASSERT `<= time::now()`, y la edad
minima de 13 anos (RN-2) se valida en la aplicacion. `nombre` y `apellido` del Excel pasan a
`first_name` y `last_name`.

## Enum y valores por defecto

- `translated_message.delivery_status`: ASSERT `INSIDE ['Pending','Sent','Delivered','Failed']`,
  por defecto `'Pending'`.
- `language.active` por defecto `false` y `tone.active` por defecto `true`, como dice el Excel.
- `conversation.name` por defecto `'New Conversation'`.
- `started_at` y `created_at` son `datetime` con valor por defecto `time::now()`. El Excel a veces
  los tipa solo como "Fecha", pero las descripciones y los datos simulados incluyen la hora.

## Nombres

Tablas y campos en snake_case en ingles: `birth_date`, `started_at`, `created_at`,
`translated_content`, `delivery_status`, `password_hash`, `conversation_language`, etc. Usamos
`country.code` en vez del campo "codigo" con tilde del Excel, para que SurrealQL quede en ASCII, e ignoramos los errores de
escritura del Excel ("Lenguage", "Paisales").

## Indices UNIQUE

| Tabla | Campos |
|---|---|
| `user` | `email` |
| `language` | `name`; `code` |
| `channel` | `name` |
| `tone` | `name` |
| `country` | `name`; `code` |
| `region` | `name` + `country` |
| `conversation_language` | `conversation` + `language` |

El profesor reviso las combinaciones unicas el 02/12/2026 y nos pidio ajustarlas. Ese ajuste esta
en curso, asi que esta tabla puede cambiar.

## Datos base del seed (`seed_catalogos.surql`)

En el seed dejamos solo dos contextos regionales: ingles con `country:united_states` /
`region:miami` y espanol con `country:colombia` / `region:antioquia`. (Despues cambiamos la region
de ejemplo de Miami a New York en la app.)

El seed trae los catalogos (country, region, language, channel, tone) y tambien datos
transaccionales (user, conversation, conversation_language, original_message,
translated_message) que repiten las muestras de simulacion de `arquitectura/modelo_datos.md` y las
reglas de negocio: correo unico y valido, solo `password_hash`, edad de 13 anos o mas, unicidad
compuesta de region y el enum de `delivery_status`. Las traducciones del seed tienen en cuenta el
matiz cultural (por ejemplo, "parcero" pasa a "buddy") y no son palabra por palabra.

## Lo que el esquema no cubre

Los permisos finos (`PERMISSIONS`) los dejamos para cuando se defina el despliegue. Los tokens de
sesion y los codigos de recuperacion no son entidades del Excel y viven en la capa de
autenticacion. En el dominio no hay herencia.
