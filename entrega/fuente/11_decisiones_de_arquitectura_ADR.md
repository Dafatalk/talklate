# 11. Decisiones de arquitectura (ADR) - TalkLate

**Fase 3 - Arquitectura de software y base de datos**

**Version:** 1.0 (29/10/2026)

## Como fuimos decidiendo

Este documento no se escribio antes de programar, y preferimos decirlo de entrada. En la reunion presencial de octubre el mentor nos autorizo a "empezar a construir y despues justificar", con una condicion que repitio varias veces: las alternativas tenian que ser reales ("muestreme cuales evaluaron"). Por eso el 14/10/2026 armamos una prueba de concepto con Expo, Node y SQLite, y casi todos los ADR de la primera tanda (del 001 al 011) llevan esa fecha. Son decisiones que tomamos con el codigo en la mano y que despues escribimos con calma, comparando contra lo que habriamos podido hacer distinto.

Varias de esas decisiones no aguantaron el contacto con la realidad, y aqui quedan tal como pasaron. SQLite duro un dia como base principal. VoiceStudio duro una semana: lo aceptamos el 29/10 y lo sacamos el 05/11 cuando por fin lo medimos en la Mac. Qwen local era el motor de traduccion principal desde el primer dia y termino reemplazado por Claude Sonnet en Vertex el 12/11, sin que alcanzaramos a hacerle la medicion que nosotros mismos nos habiamos puesto como prioridad. En cada caso dejamos el ADR viejo con su estado (reemplazado o revertido) en vez de borrarlo, porque el razonamiento original sigue explicando por que el codigo tiene la forma que tiene.

Tambien hubo un punto de quiebre a mitad de camino: el 22/10 hicimos una revision critica de la arquitectura (con ayuda de IA, en la sesion de trabajo de Julian) que abrio cuatro frentes: medir de verdad con Qwen, reconsiderar SurrealDB frente a PostgreSQL, desplegar y volver hexagonal el monolito. De ahi salieron ADR-012 en su forma final y ADR-013. Los pormenores de cada discusion estan en `seguimiento/bitacora.md` y en `arquitectura/revision_recomendaciones.md`; aqui contamos lo que pesa para entender cada decision. Cada ADR responde a uno o mas drivers (`06_drivers_de_arquitectura.md`) y, cuando aplica, citamos el patron del catalogo de patrones arquitectonicos del proyecto.

| ADR | Decision | Patron del catalogo | Estado |
| --- | --- | --- | --- |
| ADR-001 | App movil con Expo (React Native) y NativeWind | - | aceptada |
| ADR-002 | Backend monolitico en Node.js con Express, API REST sincrona | Request-Reply (2.3) | aceptada |
| ADR-003 | SQLite como base de datos inicial | - | reemplazada por ADR-012 (queda para pruebas sin servidor) |
| ADR-004 | Traduccion con Qwen local, Claude Sonnet de respaldo y motor de reglas | Circuit Breaker (4.1) con degradacion aceptable | aceptada; el motor principal cambio por ADR-020 |
| ADR-005 | Voz: dictado en el cliente y expo-speech para la salida | - | reemplazada en la entrada por ADR-014 y en la salida por ADR-015 (expo-speech queda de respaldo) |
| ADR-006 | Autenticacion con JWT de acceso corto y token de refresco rotativo | Token-Based Authentication (5.1) | aceptada |
| ADR-007 | Interfaz basada en el template Luna | - | aceptada |
| ADR-008 | Ajustes al modelo de dominio al implementarlo | - | aceptada |
| ADR-009 | Identificadores del dominio en espanol (lenguaje ubicuo) | - | aceptada (excepcion: esquema de SurrealDB en ingles, ver ADR-012) |
| ADR-010 | Proteccion de datos personales | Structured Logging (6.1) | aceptada |
| ADR-011 | API v1 segun la convencion REST y documentada con OpenAPI | Request-Reply (2.3) | aceptada |
| ADR-012 | SurrealDB como fuente de verdad, detras de un repositorio (esquema en ingles, instancia remota) | Repository | aceptada (PostgreSQL evaluado y descartado) |
| ADR-013 | Arquitectura hexagonal (puertos y adaptadores) dentro del monolito modular | Puertos y adaptadores | aceptada |
| ADR-014 | Voz en Expo Go: grabacion en el celular, Whisper en el servidor y entonacion por texto y voz | - | aceptada |
| ADR-015 | Voz natural con emocion en el servidor (puerto Sintetizador) | Cadena de respaldo | aceptada |
| ADR-016 | VoiceStudio local como primer motor de voz con emocion | - | revertida (05/11/2026), reemplazada por ADR-019 |
| ADR-017 | Piramide de pruebas en tres niveles, todos en el CI | - | aceptada |
| ADR-018 | Escaneo de seguridad con Trivy en el CI | - | aceptada |
| ADR-019 | ElevenLabs (nube) como motor de voz; se revierte VoiceStudio | Cadena de respaldo | aceptada |
| ADR-020 | Claude Sonnet en Google Vertex AI como motor de traduccion principal | Circuit Breaker | aceptada |

Hay patrones del catalogo que **no** usamos, y conviene decir por que: Database per Service, API Gateway y BFF no tienen sentido con un solo cliente y un solo backend (el mismo catalogo lo indica asi para el MVP); Strangler Fig sirve para migrar un sistema legado y aqui no hay ninguno; CQRS y Event Sourcing no se justifican porque el historial es un CRUD simple y no hay requisito de auditoria completa. Si crece el volumen o aparecen nuevos clientes, los volvemos a mirar.

---

## ADR-001: App movil con Expo (React Native) y NativeWind

**Fecha:** 2026-10-14 · **Estado:** aceptada · **Responde a:** DRV-07

### Contexto
Somos dos desarrollando, la app tiene que servir en iOS y en Android, y el template de interfaz que compramos (Luna) ya venia hecho en Expo.

### Decision
Expo con React Native, expo-router para la navegacion y NativeWind (Tailwind) para los estilos. Empezamos con el SDK 54 y el 15/10/2026 pasamos al SDK 57 para que la app abriera en la version actual de Expo Go (PR #31); despues, con la rama del glosario cultural que integramos el 05/11/2026, pasamos al SDK 58. La misma base de codigo corre en web, y eso nos deja probar sin celular.

### Alternativas que comparamos
- **Flutter:** una sola base de codigo tambien, pero obliga a aprender Dart y no aprovecha el template ya comprado.
- **Nativo (Swift y Kotlin):** mejor acceso al dispositivo, pero son dos desarrollos para un equipo de dos.
- **Web responsiva (PWA):** mas simple, pero el microfono, la voz y la experiencia movil son mas limitados.

### Consecuencias
Se prueba en Expo Go sin compilar. El reconocimiento de voz nativo y las notificaciones pueden requerir un "development build" mas adelante.

## ADR-002: Backend monolitico en Node.js con Express, API REST sincrona

**Fecha:** 2026-10-14 · **Estado:** aceptada · **Responde a:** DRV-07, DRV-08 · **Patron:** Request-Reply

### Contexto
Hay un solo cliente (la app) y el equipo es pequeno. La traduccion es "bajo demanda con respuesta inmediata esperada por el usuario", que es justo el caso de uso que el catalogo asigna a Request-Reply.

### Decision
Monolito modular en Node.js 22 con Express: rutas por recurso y reglas separadas de HTTP (desde ADR-013, en capas hexagonales: `src/dominio`, `src/aplicacion`, `src/adaptadores`), API REST sincrona. Usamos el mismo lenguaje (JavaScript/TypeScript) que la app.

### Alternativas que comparamos
- **Microservicios** (traduccion aparte): el catalogo los reserva para despliegue y escalado independientes; aqui solo agregan complejidad.
- **WebSocket o streaming:** el catalogo lo menciona para tiempo real estricto; como la traduccion es por turno (documento 1, Vision y contexto), REST basta. Si se pasa a traduccion simultanea, se revisa.
- **Python (FastAPI):** buena opcion para IA, pero agrega otro lenguaje; la IA se consume por HTTP (Ollama, Anthropic), no se entrena aqui.
- **Java (Spring Boot):** muy maduro, pero mucho mas pesado para este alcance.

### Consecuencias
Un solo lenguaje en todo el proyecto. Si crece, el modulo de traduccion se puede separar sin cambiar el contrato de la API.

## ADR-003: SQLite como base de datos inicial

**Fecha:** 2026-10-14 · **Estado:** reemplazada por ADR-012 el 2026-10-15 (SQLite sigue como motor de las pruebas sin servidor) · **Responde a:** DRV-04, DRV-08

### Contexto
Hacia falta guardar usuarios, conversaciones y mensajes con integridad referencial, y que cualquiera de los dos pudiera correr el proyecto sin instalar un servidor de base de datos.

### Decision
SQLite con `node:sqlite` (incluido en Node 22) y solo consultas parametrizadas. El esquema sigue el modelo de dominio (`backend/src/adaptadores/persistencia/sqlite/esquema.js`). Las pruebas usan base en memoria.

### Alternativas que comparamos
- **PostgreSQL:** mejor para produccion y concurrencia; en ese momento lo veiamos como el siguiente paso (F10).
- **MySQL:** similar a PostgreSQL, sin ventaja para este caso.
- **MongoDB:** no encaja con un modelo tan relacional (combinaciones unicas, relaciones muchos a muchos).
- **ORM (Prisma, Sequelize):** util con muchas entidades; con 11 tablas y consultas simples, las consultas parametrizadas cumplen la regla de seguridad sin otra dependencia.

### Consecuencias
Instalacion cero. Para produccion habia que migrar a un servidor de base de datos; el SQL es estandar, asi que el cambio parecia acotado. `node:sqlite` aun es experimental en Node 22.

Esta decision duro un dia como base principal: al dia siguiente entro SurrealDB (ADR-012). No fue tiempo perdido, porque el adaptador SQLite se quedo como el motor de las pruebas sin servidor y hoy la suite de la API corre contra los dos.

## ADR-004: Traduccion con Qwen local, Claude Sonnet de respaldo y motor de reglas

**Fecha:** 2026-10-14 · **Estado:** aceptada · **Responde a:** DRV-01, DRV-02, DRV-05, DRV-06, DRV-08 · **Patron:** Circuit Breaker con degradacion aceptable

### Contexto
El valor de TalkLate es traducir conservando tono, intencion y modismos; un traductor literal no lo logra. Decidimos arrancar con **Qwen corriendo local** y volver a **Claude Sonnet** si no funcionaba.

### Decision
Una fachada (`backend/src/aplicacion/traduccion.js`) prueba los motores en orden: primero **Qwen** servido por Ollama en el servidor de TalkLate, despues **Claude Sonnet** (API de Anthropic, si hay clave) y por ultimo un **motor de reglas** espanol/ingles con modismos y variantes por pais. Los dos modelos reciben el mismo prompt (equivalente cultural segun la region destino; devuelven tono, region de origen y nota cultural).
Aqui el patron del catalogo si aporta: es un **Circuit Breaker**. Si un motor falla, se "abre" durante un minuto (no se le vuelve a llamar) y el sistema **degrada** al siguiente; el catalogo habla justamente de "traduccion literal como degradacion aceptable", que es el papel del motor de reglas. No usamos Retry con backoff dentro de una misma peticion porque el usuario esta esperando: preferimos pasar de inmediato al siguiente motor.

### Alternativas que comparamos
- **DeepL o Google Translate:** buena calidad literal, pero no explican ni adaptan modismos por region.
- **Solo Claude:** mejor calidad esperada, pero costo por mensaje, dependencia de internet y los mensajes salen a un tercero.
- **Solo motor de reglas:** gratis y rapido, pero no escala a mas idiomas ni a jerga nueva.
- **Otros modelos abiertos de traduccion (NLLB, Argos):** traducen frases, pero no siguen instrucciones de tono ni explican modismos.

### Consecuencias
Qwen local no cuesta por mensaje y no envia datos a terceros (DRV-03, DRV-06), pero necesita un servidor con Ollama y el modelo descargado; su velocidad depende de ese equipo. Qwen corre en el **servidor**, no en el celular. La medicion real de tiempo y calidad se hace con `npm run medir` (DRV-01, DRV-02).

### Que paso despues
La primera medicion que corrimos (14/10, `arquitectura/medicion_traduccion.md`) dio 14 de 15 modismos adaptados, y por un momento parecio una buena noticia. En la revision del 22/10 nos dimos cuenta de que no valia como evidencia: la corrio el motor de reglas, y ese motor se habia construido con esos mismos 15 modismos. Basta leer la tabla para ver el problema real, con salidas como "Parce, that's awesome of plan" o "Sorry about that with you, me can ayudar?". Tambien encontramos que el tiempo de espera de Qwen estaba en 60 s, de modo que si Ollama se colgaba, el primer mensaje esperaba un minuto antes de saltar al siguiente motor, justo lo contrario de lo que el Circuit Breaker debia proteger.

Medir con Qwen quedo como prioridad 1 en la bitacora del 23/10 y en la lista para la reunion con Farid, pero no lo alcanzamos a hacer antes de cambiar de motor (ADR-020). Lo dejamos dicho asi para no presentar como validado algo que no lo esta.

## ADR-005: Voz: dictado en el cliente y expo-speech para la salida

**Fecha:** 2026-10-14 · **Estado:** reemplazada por ADR-014 (entrada) y ADR-015 (salida); `expo-speech` sigue como voz de respaldo · **Responde a:** DRV-07

### Contexto
El usuario habla y escucha la traduccion. Transcribir audio en el servidor exige otro servicio y subir audio, que es un dato personal.

### Decision
El dictado se hace en el cliente (reconocimiento de voz del navegador en web; teclado del sistema en celular) y llega como texto con `canal: "voz"`. La traduccion se escucha con `expo-speech`, ajustando tono y velocidad segun la entonacion detectada.

### Alternativas que comparamos
- **Whisper u otro servicio de transcripcion en el servidor:** mas preciso y uniforme, y permitiria analizar el acento por el sonido; pero sube audio y requiere mas infraestructura.
- **Reconocimiento nativo dentro de la app:** requiere un development build de Expo.

### Consecuencias
Sin costos extra y sin subir audio. En la practica el dictado del teclado no funciono de forma uniforme en Expo Go y no permitia medir la voz; por eso ADR-014 lo reemplazo con grabacion en el celular y Whisper en el servidor. Ademas, la revision para la sustentacion nos hizo ver una incoherencia: la vision prometia reconocer acentos y a la API solo le llegaba texto.

## ADR-006: Autenticacion con JWT de acceso corto y token de refresco rotativo

**Fecha:** 2026-10-14 · **Estado:** aceptada · **Responde a:** DRV-03 · **Patron:** Token-Based Authentication

### Contexto
Usuario-RN-5 y RN-10, y la convencion de seguridad del proyecto: "tokens con expiracion (access corto, refresh mas largo)". El catalogo advierte que los JWT "no son revocables sin infraestructura adicional".

### Decision
Token de acceso JWT de 15 minutos y token de refresco de 30 dias guardado solo como hash, que se rota en cada uso. Esa es la "infraestructura adicional": al cerrar sesion se revocan el token de acceso (lista de revocados) y el de refresco; al cambiar la contrasena se cierran las demas sesiones. Contrasenas con bcrypt, limite de intentos y codigo de recuperacion de un solo uso.

### Alternativas que comparamos
- **Sesiones en servidor:** revocacion trivial, pero guardan estado por sesion; JWT es lo que el catalogo recomienda para una app movil.
- **Proveedor externo (Firebase Auth, Auth0):** menos codigo propio, pero depende de un tercero y saca datos personales del sistema.

### Consecuencias
La app renueva la sesion sola. El codigo de recuperacion sale por el puerto `Notificador`: en desarrollo se devuelve en la respuesta y en produccion lo envia un proveedor de correo conectado al mismo puerto.

## ADR-007: Interfaz basada en el template Luna

**Fecha:** 2026-10-14 · **Estado:** aceptada

### Contexto
Compramos el template Luna (un chatbot) para no disenar la interfaz desde cero.

### Decision
Conservamos su sistema de componentes y su tema (claro y oscuro) y reemplazamos sus vistas por las de TalkLate; retiramos los componentes y dependencias que no usabamos. El template original queda en `componentes/template/native-luna`.

### Consecuencias
La interfaz sale consistente sin tener que disenar cada pantalla. La correspondencia entre cada etapa del journey y su pantalla esta en `13_especificacion_vistas_ui.md`.

## ADR-008: Ajustes al modelo de dominio al implementarlo

**Fecha:** 2026-10-14 · **Estado:** aceptada · **Responde a:** DRV-04

### Contexto
Al implementar aparecieron diferencias con el modelo de dominio enriquecido.

### Decision
1. **Lenguaje - Region muchos a muchos** (`LenguajeRegion`): Conversacion-RN-1 pide validar que la region sea valida para el idioma, y un idioma se habla en varias regiones. Asi el nombre del lenguaje puede seguir siendo unico.
2. **Tablas de soporte** (`reporte`, `token_refresco`, `sesion_revocada`, `recuperacion`): no son objetos del modelo de dominio (los reportes son dinamicos y no tienen estructura fija, como nos indico el mentor en la reunion presencial), pero el sistema las necesita para funcionar.
3. **Usuario** gana `contrasena` (hash), `rol` y `consentimientoDatos`; **MensajeDestino.mensajeOriginal** pasa a ser referencia.

### Consecuencias
`12_modelo_de_datos.md` refleja estos cambios y su correspondencia con la base de datos.

## ADR-009: Identificadores del dominio en espanol (lenguaje ubicuo)

**Fecha:** 2026-10-14 · **Estado:** aceptada

### Contexto
La regla transversal 1 de F0 pedia identificadores en ingles, pero todo el descubrimiento (modelo de dominio, reglas de negocio, historias) estaba en espanol: Usuario, Conversacion, MensajeOriginal, Conversacion-RN-2...

### Decision
Usar en el codigo los mismos nombres del modelo de dominio, en espanol (lenguaje ubicuo de Domain-Driven Design): tablas `conversacion`, `mensaje_original`; funciones `traducir`, `validarNombreConversacion`. Los terminos tecnicos y de librerias quedan en ingles. Preferimos cambiar nuestra propia convencion antes que traducir cada concepto, y la regla de nombres quedo actualizada.

### Alternativas que comparamos
- **Todo en ingles:** es la practica comun, pero obliga a traducir cada concepto y rompe la trazabilidad con el modelo de dominio y las reglas de negocio.

### Consecuencias
Trazabilidad directa: una regla como Conversacion-RN-2 se encuentra en el codigo con el mismo nombre. A cambio, el codigo mezcla idiomas (dominio en espanol, framework en ingles).
Excepcion (2026-10-15): el esquema de SurrealDB usa nombres en ingles para alinearse con el modelo de dominio en ingles; la traduccion de nombres queda encerrada en el adaptador (ver ADR-012).

## ADR-010: Proteccion de datos personales

**Fecha:** 2026-10-14 · **Estado:** aceptada · **Responde a:** DRV-03 · **Patron:** Structured Logging

### Contexto
TalkLate guarda conversaciones personales (PII segun la convencion de seguridad del proyecto) y opera en Colombia (Ley 1581 de 2012).

### Decision
- Matriz de sensibilidad de datos (documento 16).
- Consentimiento obligatorio al registrarse y politica de tratamiento de datos.
- Eliminar la cuenta con todos sus datos (derecho al olvido).
- Contenido de mensajes **cifrado en reposo** con AES-256-GCM (clave por variable de entorno).
- Logs JSON que nunca guardan correo, contrasena, tokens, codigos ni contenido (patron Structured Logging, obligatorio en el catalogo).
- CORS con origenes explicitos y limites de uso, en especial sobre la traduccion.

### Alternativas que comparamos
- **Cifrar toda la base** (SQLCipher): protege todo, pero agrega una dependencia nativa; se deja para produccion junto con el cifrado del proveedor.

### Consecuencias
No se puede buscar por contenido de mensajes en la base (hoy no lo necesitamos). Sin la clave no se pueden leer los mensajes. La revision del 22/10 nos mostro lo que falta: politica de custodia y rotacion de la clave, y exigir una clave fuerte en produccion (`arquitectura/revision_recomendaciones.md`, punto 4).

## ADR-011: API v1 segun la convencion REST y documentada con OpenAPI

**Fecha:** 2026-10-14 · **Estado:** aceptada · **Patron:** Request-Reply (el mismo de ADR-002)

### Contexto
La convencion REST del proyecto define versionado, formato de error, codigos, paginacion, health check y OpenAPI.

### Decision
Base `/api/v1`; errores `{ statusCode, error, message, timestamp, path }`; `201` con `Location`; `204` al eliminar; `422` para reglas de negocio; listas `{ data, pagination }`; `GET /health`; contrato en `backend/openapi.yaml` con Swagger UI en `/api/v1/docs`.
Los campos de las respuestas usan los nombres del dominio en snake_case (por ejemplo `fecha_inicio`) y `id`, para coincidir con las columnas (ADR-009); el ejemplo `identificador`/`fechaCreacion` de la convencion lo tomamos como ilustrativo.

### Consecuencias
Contrato claro para la app y para pruebas; cambios incompatibles van en `/api/v2`.

## ADR-012: SurrealDB como fuente de verdad, detras de un repositorio

**Fecha:** 2026-10-15 · **Estado:** aceptada (decision cerrada el 2026-10-23) · **Reemplaza:** ADR-003 · **Responde a:** DRV-01, DRV-03, DRV-04, DRV-08

### Contexto
ADR-003 dejo SQLite como base inicial y anoto que para produccion habia que pasar a un servidor de base de datos. Julian construyo el cambio (PR #29): el modelo de dominio tiene muchas relaciones (conversacion, lenguaje por conversacion, mensaje original y destino, reporte) y combinaciones unicas que queriamos expresar directo en la base.

### Decision
- **SurrealDB 3.x** es la fuente de verdad del backend. El esquema esta en `backend/db/surreal/schema.surql` (SCHEMAFULL) y se aplica al arrancar.
- Las relaciones son enlaces nativos (`record<...>`); las combinaciones unicas son indices `UNIQUE`; los valores permitidos (rol, estado, remitente) son `ASSERT` en el campo.
- El acceso a datos pasa por un **repositorio** con la misma interfaz para dos motores: `src/adaptadores/persistencia/surreal/repositorio.js` (ejecucion) y `src/adaptadores/persistencia/sqlite/repositorio.js` (pruebas sin servidor). Las rutas no conocen el motor; `DB_DRIVER` elige cual usar.
- La conexion es por HTTP (`/sql`) sin dependencias nuevas. Se entra una vez con `/signin` y se reutiliza el token; los valores se escriben como literales serializados (`lit`, `rid`), nunca concatenando texto del usuario.

### Alternativas que comparamos
- **Seguir con SQLite:** instalacion cero, pero es un archivo local; para varios usuarios a la vez y para produccion habia que cambiarla igual.
- **PostgreSQL:** muy maduro y era el paso previsto en ADR-003; las relaciones se modelan con llaves foraneas y JOIN. Elegimos SurrealDB porque los enlaces entre registros siguen el modelo de dominio sin tablas intermedias de mas y el esquema con ASSERT deja reglas del dominio en la base.
- **SDK oficial de SurrealDB:** mas comodo, pero agrega una dependencia; el endpoint HTTP basta para estas consultas.

### Consecuencias
- Hace falta un servidor SurrealDB 3.x: el remoto para usar la app, o uno local para las pruebas (`backend/README-surreal.md`). Con la 2.x el esquema no carga; el backend lo revisa al arrancar.
- Mandar usuario y clave en cada consulta costaba unos 35 ms por consulta (unos 420 ms por mensaje); con el token de sesion bajo a unos 28 ms por mensaje. Sigue por encima de SQLite (unos 7 ms), pero muy lejos del limite de 3 s de DRV-01.
- La renovacion de la sesion revoca el token de refresco en un solo paso (`tokens.consumir`), porque con un servidor dos pedidos pueden llegar al mismo tiempo.
- CI corre la suite de la API contra los dos motores (job `backend-surreal`).
- En produccion son obligatorias `SURREAL_USER` y `SURREAL_PASS` (no se acepta root/root).
- Algunas consultas filtran recorriendo enlaces (por ejemplo, los mensajes de una conversacion); al crecer el volumen se agregan indices sobre esos campos.

### Como lo vivimos
El cambio de SQLite a SurrealDB fue rapido: Julian lo tuvo funcionando el 15/10, un dia despues de la prueba de concepto, y ese mismo dia salio el esquema en ingles (PR #30). Lo que no fue rapido fue la primera version del adaptador. Mandaba usuario y clave en cada consulta, y SurrealDB verificaba la clave cada vez; un mensaje, que hace varias consultas, tardaba unos 420 ms solo en la base. Al pasar a entrar una vez con `/signin` y reutilizar el token bajo a unos 28 ms por mensaje. En el mismo PR aparecio otro problema que con SQLite nunca habiamos visto: dos pedidos simultaneos con el mismo token de refresco obtenian dos sesiones, y por eso `tokens.consumir` ahora revoca y entrega el token en un solo paso.

La discusion de fondo llego una semana despues. La revision del 22/10 nos dijo, con razon, que el dominio es relacional y que el patron Repository ya aislaba la base, asi que pasar a PostgreSQL seria barato; lo estimamos en talla L, unas 24 horas, y tuvimos el tema abierto como "validar con el mentor". Para cerrarla pusimos las dos opciones lado a lado con criterios que pudieramos defender como ingenieros. En rendimiento no habia una diferencia significativa para el volumen de TalkLate: los 28 ms por mensaje estan muy lejos del limite de 3 s, y PostgreSQL no nos iba a dar algo que el usuario notara. Lo que inclino la balanza fue el resto. SurrealDB es una base nueva, pero nos aportaba valor por varios lados: el modelo de enlaces sigue el dominio tal cual, trae servidor MCP y una interfaz grafica (Surrealist) muy clara que nos facilito configurarla y entender el esquema y los datos, y en precio nos convenia con su capa gestionada. Las razones completas estan abajo.

Lo que aprendimos: una base menos conocida se puede defender si el riesgo esta controlado, y lo que lo controla aqui no es SurrealDB sino ADR-013. Si algun dia hay que cambiarla, es un adaptador nuevo.

### Evaluacion frente a PostgreSQL
Comparamos SurrealDB con PostgreSQL contra lo que pide TalkLate y elegimos **SurrealDB** por estas razones:

1. **El dominio es una cadena de relaciones y SurrealDB las guarda como enlaces nativos.** La conversacion tiene idiomas, cada idioma de la conversacion tiene mensajes originales, cada original tiene su traduccion y cada traduccion puede tener reportes. Cada campo `record<...>` apunta directo al registro relacionado, y una consulta lo recorre sin JOIN. Ejemplo real del adaptador: para saber si una traduccion es del usuario se escribe `original_message.conversation_language.conversation.user = $usuario` en una sola expresion (REQ-CONV-007, REQ-REP-001).
2. **Las reglas del dominio tambien viven en la base (defensa en profundidad).** El esquema es SCHEMAFULL: las combinaciones unicas del modelo de datos son indices `UNIQUE` (correo, nombre y codigo de idioma, region dentro del pais, un reporte por traduccion y usuario); los valores permitidos son `ASSERT` (rol, estado del reporte, remitente, estado de entrega); y hay validaciones de formato y longitud (correo con `string::is_email`, nombre de conversacion de 3 a 80 caracteres). Si un error en la API dejara pasar un dato invalido, la base lo rechaza.
3. **Es multimodelo, y eso encaja con lo que viene sin agregar otra base.** Los reportes son dinamicos (sin estructura fija): SurrealDB admite campos flexibles junto a tablas estrictas. La evolucion prevista, usar los reportes y un glosario de modismos para mejorar la traduccion, puede apoyarse en sus indices vectoriales (HNSW) y en relaciones de grafo (`RELATE`) para equivalencias entre regiones, todo en la misma base.
4. **Gestionada y con control de acceso fino.** SurrealDB Cloud nos evita instalar y operar un servidor de base de datos, algo que pesa en un equipo de dos. Permite crear usuarios con permisos limitados a un namespace o a una base; el backend usa un usuario de base propio, limitado a `talklate/app`, y no el root (minimo privilegio, ADR-010).
5. **Herramientas y costo.** SurrealDB trae servidor MCP y una interfaz grafica (Surrealist) donde se ve el esquema, las relaciones y los datos; eso nos bajo mucho la curva de configuracion y de depuracion. Su capa gestionada nos sale mas barata que mantener un PostgreSQL administrado, y para el volumen del MVP el rendimiento entre las dos no cambia de forma significativa.
6. **Ya estaba construida y probada.** Funciona contra una instancia real y CI corre la suite de la API contra SurrealDB en cada cambio.

**Lo que aceptamos a cambio, y como lo manejamos:**
- Es mas joven que PostgreSQL y su comunidad es menor. Usamos la version 3.x fija en CI, y el acceso a datos queda aislado detras del puerto `Repositorio` (ADR-013): si algun dia hubiera que cambiar de base, seria un adaptador nuevo y no una reescritura.
- No hay consultas preparadas como en SQL: el adaptador nunca concatena texto del usuario; todo valor pasa por `lit`/`rid` y hay pruebas de inyeccion (comillas, saltos de linea, `"; DELETE ...`).
- Las consultas que recorren enlaces no usan indices: las revisamos con mas datos y agregamos indices donde haga falta.

**En una frase (para la sustentacion):** "Elegimos SurrealDB porque nuestro dominio es una cadena de relaciones (conversacion, mensajes, traducciones, reportes) que guarda como enlaces nativos, porque nos deja poner las reglas del dominio en el propio esquema y porque, al ser multimodelo, soporta lo que viene (reportes flexibles, busqueda vectorial de modismos) sin agregar otra base. Ademas trae herramientas que nos facilitaron el trabajo (servidor MCP y Surrealist) y su capa gestionada cuesta menos, con un rendimiento equivalente para nuestro volumen. Su riesgo, ser una tecnologia mas joven, lo controlamos con la arquitectura hexagonal: la base esta detras de un puerto y se puede cambiar sin tocar las reglas."

### Esquema e instancia
- **Esquema en ingles:** las tablas y campos de SurrealDB estan en ingles (`user`, `conversation`, `original_message`, `translated_message`...), alineados con el modelo de dominio en ingles. Es una excepcion a ADR-009 solo para la base: la API, el codigo y los valores de los enumerados (`origen`/`destino`, `abierto`...) siguen en espanol, y el adaptador (`src/adaptadores/persistencia/surreal/repositorio.js`) traduce los nombres en cada consulta.
- **Instancia remota:** la app usa por defecto una instancia de SurrealDB Cloud; las credenciales van en `backend/.env` (fuera del repo). Las pruebas y CI usan un SurrealDB local para no crear ni borrar datos en el remoto.

## ADR-013: Arquitectura hexagonal (puertos y adaptadores) dentro del monolito modular

**Fecha:** 2026-10-23 · **Estado:** aceptada · **Complementa:** ADR-002, ADR-004, ADR-012 · **Responde a:** DRV-04, DRV-05, DRV-08

### Contexto
La revision de la arquitectura del 22/10 confirmo que el monolito modular era la decision correcta (ADR-002), pero mostro que su modularidad no era explicita: las rutas HTTP mezclaban reglas de negocio, acceso a datos y cifrado, y la fachada de traduccion conocia cada motor por su nombre. Queriamos poder responder a la pregunta "y si manana crece?" sin partir el sistema en microservicios.

### Decision
Organizar la API en capas de **puertos y adaptadores** (Alistair Cockburn), sin cambiar su contrato:
- **Dominio** (`src/dominio`): validaciones, errores de negocio, analisis de texto, prosodia de la voz y expresion de cada tono. No depende de nada externo.
- **Aplicacion** (`src/aplicacion`): un caso de uso por epica (cuentas, sesiones, conversaciones, traduccion, voz, catalogo, reportes). Solo importa el dominio y los puertos.
- **Puertos** (`src/puertos`): contratos `Repositorio`, `MotorTraduccion`, `Transcriptor`, `Sintetizador`, `Notificador`, `Cifrador`, `Hasheador` y `FirmadorTokens`, verificados al arrancar (`DetectorGenero` se sumo despues con ADR-019, y son 9 puertos).
- **Adaptadores** (`src/adaptadores`): de entrada, HTTP con Express; de salida, SurrealDB y SQLite, Claude (Vertex), Qwen y reglas, Whisper, ElevenLabs, Azure y OpenAI, detector de genero, correo y AES-GCM.
- **Composicion** (`src/composicion.js`): unico lugar que conoce los adaptadores concretos; los elige segun el entorno y arma los casos de uso.

El subsistema de traduccion queda detras del puerto `MotorTraduccion`: el caso de uso aplica el Circuit Breaker (ADR-004) sobre cualquier lista de motores, sin saber cuales son.

### Alternativas que comparamos
- **Dejar el monolito como estaba:** funciona, pero las reglas viven en las rutas y cambiar un motor o la base obliga a tocar varios archivos.
- **Microservicios (traduccion aparte):** limites claros, pero agrega red, despliegue y fallas distribuidas que un equipo de dos no necesita (ADR-002).
- **Capas clasicas (controlador, servicio, repositorio) sin puertos:** separa responsabilidades, pero el servicio sigue dependiendo de implementaciones concretas.
- **Clean Architecture completa con un framework de inyeccion de dependencias:** mas ceremonia y dependencias para el mismo resultado; aqui la composicion manual basta.

### Consecuencias
- Limites claros sin el costo distribuido: cambiar de base de datos (por ejemplo a PostgreSQL) o agregar un motor es escribir un adaptador nuevo; los casos de uso no cambian.
- El caso de uso de traduccion y el Circuit Breaker se prueban con motores falsos, sin red ni HTTP (`test/motores.test.js`).
- Un adaptador incompleto falla al arrancar (`asegurarPuerto`), no a mitad de una peticion.
- Mas archivos y una indireccion mas. El contrato de la API, la base y las pruebas de punta a punta no cambiaron (las mismas 16 pruebas de la API pasan con SQLite y con SurrealDB).
- Los nombres siguen ADR-009 (dominio en espanol).
- Las reglas de dependencia entre capas se verifican con dependency-cruiser (`backend/.dependency-cruiser.cjs`, `npm run arch:check`): dominio puro, aplicacion sin adaptadores, puertos como contratos y adaptadores que no se cruzan entre categorias. El chequeo corre en el CI en cada pull request y hoy no marca ninguna violacion: el hash de contrasenas (bcrypt) y los tokens (JWT) tambien entran por puertos (`Hasheador` y `FirmadorTokens`).

### Como lo vivimos
En la reunion del 15/10 el mentor nos pidio revisar el codigo en seguridad, capas, separacion de responsabilidades y trazabilidad, y justificar cada cosa con un ADR. Cuando miramos con ese lente, el monolito no aguantaba bien la pregunta: las rutas hacian de todo. La revision del 22/10 nos propuso volver explicita esa modularidad en lugar de partir el sistema, y fue lo que hicimos. El refactor se hizo en una rama aparte y entro con el PR #34; al final eran cuatro puertos (Repositorio, MotorTraduccion, Notificador y Cifrador) y el contrato de la API no cambio, con las 34 pruebas en SQLite y las 16 contra SurrealDB pasando igual.

El costo se sintio en el equipo mas que en el codigo. Se movieron todos los archivos de `backend/src`, y quien tuviera una rama abierta tenia que traer `develop` antes de seguir; en la bitacora dejamos una tabla de equivalencias archivo por archivo para Julian. Tampoco quedo limpio a la primera: cuando agregamos dependency-cruiser el 29/10, el chequeo marco dos violaciones (bcryptjs en `cuentas.js` y jsonwebtoken en `sesiones.js`, dentro de la capa de aplicacion), y no las cerramos sino hasta el 05/11 con los puertos `Hasheador` y `FirmadorTokens`.

La recompensa llego pronto. En las tres semanas siguientes cambiamos dos veces el motor de voz y una vez el de traduccion (ADR-016, ADR-019 y ADR-020), y en todos los casos el trabajo fue escribir o borrar un adaptador y tocar `composicion.js`.

## ADR-014: Voz en Expo Go con grabacion en el celular, Whisper en el servidor y entonacion por texto y voz

**Estado:** aceptada (23/10/2026). Reemplaza la parte de ADR-005 que usaba el dictado del teclado.

**Contexto:** Expo Go no trae reconocimiento de voz nativo, y el dictado del teclado no funciona de forma uniforme ni permite medir la voz. Ademas, queriamos que la traduccion sonara con la misma entonacion de quien habla.

**Decision:**
- La app graba con `expo-audio` (funciona en Expo Go) y mide el volumen cada 100 ms.
- El audio va en base64 a `POST /api/v1/conversaciones/:id/mensajes/voz`. El nuevo puerto `Transcriptor` lo pasa a texto con un adaptador Whisper (API compatible con OpenAI `/v1/audio/transcriptions`: faster-whisper/speaches o whisper.cpp locales). Variables: `TRANSCRIPCION_URL`, `TRANSCRIPCION_MODELO`.
- `dominio/prosodia.js` saca el tono de la voz (volumen, variacion y palabras por segundo). El tono del texto manda salvo que sea Neutral; la descripcion de la prosodia va al prompt del LLM y `entrega.ritmo_voz` ajusta la velocidad de la voz de salida.
- La interfaz tiene dos modos, como ChatGPT: la burbuja animada del template Luna (AiCircle) y el chat. El modo se recuerda en el celular.

**Consecuencias:** Se necesita un servidor Whisper. Recomendamos el modelo `small`, porque `tiny` confunde jerga como "parce". Sin `TRANSCRIPCION_URL` el endpoint de voz responde 503 y el texto sigue funcionando.

## ADR-015: Voz natural con emocion en el servidor (puerto Sintetizador)

**Estado:** aceptada (26/10/2026). Complementa ADR-014.

**Contexto:** La voz del celular (expo-speech) suena robotica y casi no cambia con la emocion; subir o bajar el tono no alcanza para que se note enojo o alegria.

**Decision:**
- Nuevo puerto `Sintetizador` con dos adaptadores, elegidos con `VOZ_MOTOR` (auto, azure, openai, ninguno):
  - **Azure Speech** (voces neuronales, capa gratis de 500 mil caracteres al mes). La emocion va en SSML con `mstts:express-as` (angry, cheerful, sad, friendly) mas prosodia de respaldo para voces sin estilos. La voz se elige por idioma y pais (ej. es-CO-SalomeNeural, en-US-JennyNeural).
  - **API compatible con OpenAI** (`/v1/audio/speech`). Con `gpt-4o-mini-tts` la emocion y el acento van como instruccion en lenguaje natural; tambien sirve un Kokoro-FastAPI local.
- `dominio/voz.js` define como suena cada tono (estilo, prosodia e instruccion); los adaptadores solo lo traducen a su API.
- `POST /api/v1/voz` devuelve una URL de mp3 que vence en 5 minutos (`GET /voz/audio/:id`, id aleatorio de 128 bits), para que el reproductor del celular la abra sin guardar archivos.
- Si no hay motor configurado o falla, la app vuelve a la voz del celular con tono y velocidad ajustados.

**Consecuencias:** Con clave de Azure o de OpenAI la voz ya no suena robotica y se nota la emocion; sin ellas todo sigue funcionando con la voz del celular. Los audios viven solo en memoria del servidor (no se guardan).

## ADR-016: VoiceStudio local como primer motor de voz con emocion

**Estado:** revertida (05/11/2026), reemplazada por ADR-019. Fue aceptada el 29/10/2026 y extendia ADR-015. Motivo: IndexTTS 2 no soporta Metal/MPS y en la Mac corre solo en CPU (unos 30 s por frase), inviable en una conversacion en vivo.

**Contexto:** Azure y OpenAI dan voz natural, pero cobran o piden clave y salen a internet. En ese momento traduciamos con Qwen local (ADR-004), y una voz local mantenia la misma linea: sin costo por uso y sin enviar la voz a terceros. VoiceStudio (github.com/debpalash/VoiceStudio) reune motores de voz locales; su motor IndexTTS 2 acepta la emocion como un vector de 8 pesos y habla espanol e ingles.

**Decision (ya revertida):**
- Nuevo adaptador `adaptadores/sintesis/voicestudio.js` del puerto `Sintetizador`.
  - Con IndexTTS 2 usaba `POST /generate` con `emo_vector`. Con los otros motores usaba `POST /v1/audio/speech` (compatible con OpenAI) y mandaba la emocion como instruccion en texto.
- Con `VOZ_MOTOR=auto` el orden era primero VoiceStudio, despues Azure, despues OpenAI y al final la voz del celular.
- El equipo de despliegue de referencia era una Mac con chip M5 y 32 GB de RAM, con instalacion nativa (Metal/MLX). En un equipo Intel sin GPU NVIDIA, IndexTTS en CPU tarda decenas de segundos por frase; ahi el primer motor era Azure (`VOZ_MOTOR=azure`).
- La guia de montaje y medicion estaba en `backend/VOICESTUDIO_MAC.md` (archivo retirado con ADR-019); `npm run medir:voz` se conserva.

**Consecuencias que esperabamos:**
- Voz con emocion gratis y local, y la posibilidad de clonar una voz con permiso.
- La latencia se mediria con `npm run medir:voz` en el equipo de despliegue (meta: mediana de 5 s o menos por frase, DRV-01).
- La licencia de VoiceStudio es AGPL-3.0 y cada modelo tiene la suya: es valida para el uso academico; para un uso comercial se usaria Azure u OpenAI detras del mismo puerto.
- El adaptador quedo cubierto por pruebas automaticas de las dos rutas (`/generate` y `/v1/audio/speech`), del vector de emocion y de los errores.

**Que paso:** aceptamos este ADR antes de medir, y ese fue el error. El 29/10 el adaptador tenia pruebas, la guia para montar todo en la Mac estaba escrita y en la bitacora quedo como pendiente "medir en la Mac y confirmar el id del motor y los campos de la API". Cuando lo medimos, IndexTTS 2 no usaba la GPU de Apple: corria solo en CPU y tardaba unos 30 s por frase, frente a una meta de 5 s. Los motores de VoiceStudio que si aprovechaban la GPU no hacian emocion de verdad, que era la razon de haberlo elegido. Una semana despues lo revertimos y borramos el adaptador, la guia de 179 lineas y su configuracion. Montarlo le tomo a Julian unos tres dias en su Mac, y el tiempo de respuesta lo mide la misma plataforma de VoiceStudio, asi que el numero no dejaba dudas.

Lo que nos llevamos de aqui es una regla sencilla: un motor de IA no se marca como aceptado hasta medirlo en el equipo donde va a correr. Las pruebas automaticas con servidores falsos nos decian que el adaptador hablaba bien el protocolo, pero no decian nada de cuanto tardaba.

## ADR-017: Piramide de pruebas en tres niveles, todos en el CI

**Estado:** aceptada (05/11/2026). **Responde a:** DRV-08, DRV-03.

**Contexto:** Las pruebas del backend estaban en cuatro archivos mezclados (reglas, adaptadores e integracion) y no habia pruebas de la app real en un navegador. No se veia que nivel cubria que, ni cuanto costaba correr cada uno.

**Decision:**
- Organizar las pruebas como piramide: **base** de unitarias (dominio, casos de uso y adaptadores con dobles; `backend/test/unitarias/` y `frontend/test/`), **medio** de integracion (API HTTP con base real; `backend/test/integracion/`, contra SQLite y SurrealDB) y **punta** de punta a punta (servidor real como proceso en `backend/test/e2e/` y app web con Playwright en `e2e/`).
- Un script por nivel (`test:unitarias`, `test:integracion`, `test:e2e`) y un paso por nivel en el CI; la app web corre en un job aparte (`e2e-web`) que solo arranca si los niveles de abajo pasaron.
- Cobertura minima de 80 % en unitarias + integracion, y `arch:check` (dependency-cruiser) en el CI. Para que pase, bcrypt y jsonwebtoken entran por los puertos `Hasheador` y `FirmadorTokens`.
- En las pruebas de punta a punta, los servicios de IA (Whisper y el motor de voz) se reemplazan por servidores HTTP falsos que hablan su mismo protocolo: se prueban los adaptadores reales sin depender de modelos pesados.

**Alternativas:**
- **Jest o Vitest en el backend:** mas funciones, pero `node:test` ya viene con Node 22, no agrega dependencias y tiene cobertura incluida.
- **Cypress para la web:** maduro, pero Playwright es mas liviano en CI, emula celulares y ya era la herramienta que usabamos para revisar la app.
- **Detox o Maestro en el celular:** prueban la app nativa, pero exigen emuladores en CI; la app web comparte el mismo codigo (ADR-001) y cubre el recorrido.

**Consecuencias:** 78 unitarias (73 del backend y 5 del frontend), 29 de integracion (18 de la API contra SQLite y SurrealDB, 11 de problemas contra SQLite) y 4 de punta a punta; cobertura de lineas del backend de 96.5 %. Cada falla dice en que nivel esta el problema. Detalle en `calidad/piramide_de_pruebas.md`.

## ADR-018: Escaneo de seguridad con Trivy en el CI

**Estado:** aceptada (05/11/2026). **Responde a:** DRV-03.

**Contexto:** TalkLate maneja datos personales (Ley 1581) y depende de cientos de paquetes de npm. Una dependencia vulnerable o una clave escrita en el codigo son riesgos que las pruebas funcionales no detectan.

**Decision:**
- Escanear el repositorio con Trivy: dependencias npm (de produccion y de desarrollo), secretos y configuraciones inseguras. Bloquea el merge si hay hallazgos HIGH o CRITICAL.
- Corre en cada pull request, en cada push a `develop` y `main` y cada lunes (los CVE nuevos aparecen aunque el codigo no cambie).
- Trivy se instala desde el binario oficial con version fija (0.69.3) y checksum SHA-256 verificado. No usamos `aquasecurity/trivy-action` ni `setup-trivy`, que fueron comprometidas en marzo de 2026.
- Las vulnerabilidades indirectas se corrigen con `overrides` de npm dentro de la misma version mayor. Lo que no tiene parche compatible va a `.trivyignore` con su razon, su riesgo real y una fecha de vencimiento.

**Alternativas:**
- **`npm audit`:** solo revisa npm y no busca secretos ni configuraciones; ademas no permite excepciones con vencimiento.
- **Dependabot o Snyk:** utiles, pero dependen de la configuracion de la organizacion en GitHub o de un servicio externo; Trivy corre igual en local y en CI.

**Consecuencias:** El primer escaneo encontro 1 HIGH en el backend y 1 CRITICAL + 50 HIGH en el frontend (produccion y desarrollo), y los corregimos todos. Queda 1 excepcion documentada (`decode-uri-component`, vence el 28/02/2027). Detalle en `calidad/seguridad_trivy.md`.

## ADR-019: ElevenLabs (nube) como motor de voz; se revierte VoiceStudio

**Estado:** aceptada (05/11/2026). Reemplaza ADR-016; extiende ADR-015.

**Contexto:** VoiceStudio con IndexTTS 2 (ADR-016) daba voz local con emocion, pero IndexTTS no soporta Metal/MPS: en la Mac (Apple Silicon) corre solo en CPU, unos 30 s por frase, inviable para una conversacion en vivo. Los motores de VoiceStudio que si usan la GPU (omnivoice, mlx-audio) no hacen emocion real. Necesitabamos voz natural, con emocion, con acento regional (paisa, New York) y rapida.

**Decision:**
- Se elimina el adaptador VoiceStudio y se agrega `adaptadores/sintesis/elevenlabs.js` (puerto `Sintetizador`), que llama la API REST de ElevenLabs (`POST /v1/text-to-speech/{voice_id}`, modelo `eleven_multilingual_v2`) con `fetch` (sin SDK, igual que azure/openai).
- La emocion va en `voice_settings` (menos `stability` da una voz mas expresiva; `style` exagera los modismos) y la velocidad en `speed`, derivadas del tono y la prosodia que ya se detectaban (ADR-015).
- La voz se elige por locale y genero: es-CO = paisa (hombre/mujer), en-US = New York (hombre/mujer). El genero lo infiere el mismo modelo de traduccion (campo `genero` en su JSON, sin llamada extra) y viaja por `entrega.genero` hasta el adaptador; si no hay pista usa `ELEVENLABS_GENERO` (por defecto hombre).
- Config: `ELEVENLABS_API_KEY`, `ELEVENLABS_VOZ_PAISA_HOMBRE/MUJER`, `ELEVENLABS_VOZ_NY_HOMBRE/MUJER`, `ELEVENLABS_GENERO`, `ELEVENLABS_MODELO`. Con `VOZ_MOTOR=auto` el orden es ElevenLabs, despues Azure, despues OpenAI y al final la voz del celular.

**Consecuencias:**
- Voz natural, con emocion y acento regional, en 1 a 5 s por frase.
- Es un servicio en la nube: cambia el enfoque local-first de ADR-015/016 (el texto traducido sale a ElevenLabs). Las voces de la Voice Library requieren plan pago para usarse via API (el plan free las bloquea).
- La deteccion de genero por texto es imperfecta, sobre todo en ingles; cuando no hay pista usa el genero por defecto. Ese mismo 05/11 se agrego la deteccion por la agudeza (pitch) del audio con ffmpeg para los mensajes de voz (`adaptadores/audio/genero.js`), y el genero se guarda por mensaje.
- Los limites de creditos, el uso comercial y la atribucion dependen del plan de ElevenLabs contratado.

**Como lo vivimos:** este cambio nos dolio un poco, porque significaba renunciar a la idea de que todo corriera en nuestro propio equipo, que era parte de como habiamos defendido el proyecto desde ADR-004. Pero entre una voz local que tarda 30 s y una en la nube que tarda entre 1 y 5, en una conversacion no habia mucho que pensar. Julian hizo el cambio en un dia: borro VoiceStudio, escribio el adaptador de ElevenLabs y dejo configuradas cuatro voces: paisa y de New York, hombre y mujer.

Las primeras pruebas tenian un detalle raro: siempre salia voz de hombre. El modelo si devolvia el campo `genero`, pero el servicio de traduccion lo descartaba antes de llegar a la voz. Corregido eso, vimos que adivinar el genero por el texto funciona mal en ingles, y ese mismo dia sumamos la deteccion por la agudeza del audio. Lo que queda abierto es el costo: las voces de la Voice Library solo se pueden usar por API con plan pago, y el texto traducido ahora sale a un tercero, cosa que tuvimos que agregar a la politica de datos. Para la presentacion usamos el plan mas basico (5 dolares) y para la version real calculamos unos 100.000 pesos.

## ADR-020: Claude Sonnet en Google Vertex AI como motor de traduccion principal

**Estado:** aceptada (12/11/2026). Ajusta ADR-004. **Responde a:** DRV-02, DRV-05. **Riesgos nuevos:** DRV-03, DRV-06.

**Contexto:** ADR-004 dejo prevista esta salida: empezabamos con Qwen local y volveriamos a Claude Sonnet si no funcionaba. La prioridad del producto es la calidad cultural de la traduccion (DRV-02). Adoptamos Claude Sonnet como motor principal, servido por Google Vertex AI (pull request 53).

**Decision:**
- Nuevo adaptador `adaptadores/traduccion/vertex.js` del puerto `MotorTraduccion`, con el SDK oficial de Anthropic para Vertex. Se autentica con las credenciales de Google (ADC), no con una clave de API en el codigo. Variables: `ANTHROPIC_USE_VERTEX`, `ANTHROPIC_VERTEX_PROJECT_ID` y `TALKLATE_VERTEX_REGION` (por defecto `global`: Claude no se sirve en todas las regiones). Modelo por defecto del adaptador: `claude-sonnet-4-6`, configurable con `TALKLATE_MODEL`.
- La configuracion del equipo (`run-talklate.sh`) arranca con `TRADUCTOR=claude`: primero Claude (Vertex) y, si falla, el motor de reglas. Qwen (Ollama) sigue disponible como motor alternativo (`TRADUCTOR=auto` o `qwen`).
- El prompt pasa a **transcreacion cultural**: primero entiende la intencion, la situacion y el tono, y luego lo reexpresa como lo diria un nativo de la region destino; incluye ejemplos reales del glosario (few-shot) para los modismos detectados.
- El adaptador tiene tiempo limite de 30 s y desactiva los reintentos del SDK: si falla, el Circuit Breaker pasa al siguiente motor (ADR-004).
- **El motor de reglas deja de traducir sin modismos conocidos:** si el texto no contiene ninguna frase del diccionario, falla con un error claro en vez de entregar una traduccion palabra por palabra.

**Alternativas:**
- **Seguir solo con Qwen local:** sin costo por mensaje y sin datos a terceros, pero con la capacidad de un modelo de 7B parametros.
- **API directa de Anthropic:** el adaptador `claude.js` sigue disponible (necesita `ANTHROPIC_API_KEY`); Vertex evita guardar esa clave y usa las credenciales de Google.

**Consecuencias:**
- **Privacidad (DRV-03):** el texto de cada mensaje sale del servidor hacia Google Cloud para que Claude lo procese. Ya no es cierto que la traduccion no envie datos a terceros; actualizamos la politica de tratamiento de datos y la matriz de sensibilidad.
- **Costo (DRV-06):** cada traduccion tiene costo por uso y hace falta un proyecto de Google Cloud con facturacion. Se mantienen los limites por usuario; falta un tope de gasto diario.
- **Continuidad (DRV-05):** el respaldo es parcial. Si Claude falla, el motor de reglas solo traduce los modismos que conoce; en los demas casos la persona recibe un mensaje de error y no una traduccion literal de mala calidad.
- **Dependencia de la nube:** sin internet o sin credenciales de Google no hay traduccion general.
- **Pendiente:** medir calidad y tiempo (DRV-01, DRV-02) con este motor.

**Que paso:** este ADR es, en buena parte, el reconocimiento de que el plan de ADR-004 no salio como pensabamos. Qwen 2.5 de 7B corriendo en nuestro equipo era la apuesta por algo gratis y privado, pero nunca llegamos a hacerle la medicion seria que teniamos planeada desde el 23/10 (glosario aparte de unos 40 modismos, tres repeticiones, equipo registrado). Para el 12/11 decidimos que la calidad cultural pesaba mas y Julian monto Claude Sonnet en Vertex. Qwen no quedo descartado: por eso el motor esta detras de un puerto, y tanto Qwen como Claude siguen disponibles. Sabemos que la calidad sube o baja segun el modelo, y eso depende de muchas cosas (el modelo, el equipo donde corre, el prompt), pero en nuestras pruebas a mano Claude fue mucho mas confiable con los modismos y el tono, y por eso quedo como principal.

El dia del cambio tuvo sus tropiezos. Primero parecio que `claude-sonnet-4-6` no estaba habilitado en nuestro proyecto de Google y probamos con `claude-sonnet-5-5`; al verificar resulto al reves, la 5-5 no tenia acceso y la 4-6 si, y volvimos a ella el mismo dia. Tambien nos dimos cuenta de que, sin Vertex, la cadena caia al motor de reglas y este respondia con sustituciones palabra por palabra como "eat go", con total confianza. Preferimos que falle con un mensaje claro: para una app cuyo valor es no traducir literal, entregar una traduccion literal mala era peor que no entregar nada.

El precio de este cambio esta en las consecuencias de arriba y no lo queremos esconder: perdimos el argumento de privacidad que teniamos con Qwen, ahora cada mensaje cuesta, y la medicion de DRV-01 y DRV-02 sigue pendiente con el motor que realmente usamos.
