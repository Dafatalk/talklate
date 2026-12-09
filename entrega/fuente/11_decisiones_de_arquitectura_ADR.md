# 11. Decisiones de arquitectura (ADR) - TalkLate

**Fase 3 - Arquitectura de software y base de datos**

**Versión:** 1.0 (29/10/2026)

## Cómo fuimos decidiendo

Este documento no se escribió antes de programar, y preferimos decirlo de entrada. En la reunión presencial de octubre el mentor nos autorizó a "empezar a construir y después justificar", con una condición que repitió varias veces: las alternativas tenían que ser reales ("muéstreme cuáles evaluaron"). Por eso el 14/10/2026 armamos una prueba de concepto con Expo, Node y SQLite, y casi todos los ADR de la primera tanda (del 001 al 011) llevan esa fecha. Son decisiones que tomamos con el código en la mano y que después escribimos con calma, comparando contra lo que habríamos podido hacer distinto.

Varias de esas decisiones no aguantaron el contacto con la realidad, y aquí quedan tal como pasaron. SQLite duró un día como base principal. VoiceStudio duró una semana: lo aceptamos el 29/10 y lo sacamos el 05/11 cuando por fin lo medimos en la Mac. Qwen local era el motor de traducción principal desde el primer día y terminó reemplazado por Claude Sonnet en Vertex el 12/11, sin que alcanzáramos a hacerle la medición que nosotros mismos nos habíamos puesto como prioridad. En cada caso dejamos el ADR viejo con su estado (reemplazado o revertido) en vez de borrarlo, porque el razonamiento original sigue explicando por qué el código tiene la forma que tiene.

También hubo un punto de quiebre a mitad de camino: el 22/10 hicimos una revisión crítica de la arquitectura (con ayuda de IA, en la sesión de trabajo de Julian) que abrió cuatro frentes: medir de verdad con Qwen, reconsiderar SurrealDB frente a PostgreSQL, desplegar y volver hexagonal el monolito. De ahí salieron ADR-012 en su forma final y ADR-013. Los pormenores de cada discusión están en `seguimiento/bitacora.md` y en `arquitectura/revision_recomendaciones.md`; aquí contamos lo que pesa para entender cada decisión. Cada ADR responde a uno o más drivers (`06_drivers_de_arquitectura.md`) y, cuando aplica, citamos el patrón del catálogo de patrones arquitectónicos del proyecto.

| ADR | Decisión | Patrón del catálogo | Estado |
| --- | --- | --- | --- |
| ADR-001 | App móvil con Expo (React Native) y NativeWind | - | aceptada |
| ADR-002 | Backend monolítico en Node.js con Express, API REST síncrona | Request-Reply (2.3) | aceptada |
| ADR-003 | SQLite como base de datos inicial | - | reemplazada por ADR-012 (queda para pruebas sin servidor) |
| ADR-004 | Traducción con Qwen local, Claude Sonnet de respaldo y motor de reglas | Circuit Breaker (4.1) con degradación aceptable | aceptada; el motor principal cambió por ADR-020 |
| ADR-005 | Voz: dictado en el cliente y expo-speech para la salida | - | reemplazada en la entrada por ADR-014 y en la salida por ADR-015 (expo-speech queda de respaldo) |
| ADR-006 | Autenticación con JWT de acceso corto y token de refresco rotativo | Token-Based Authentication (5.1) | aceptada |
| ADR-007 | Interfaz basada en el template Luna | - | aceptada |
| ADR-008 | Ajustes al modelo de dominio al implementarlo | - | aceptada |
| ADR-009 | Identificadores del dominio en español (lenguaje ubicuo) | - | aceptada (excepción: esquema de SurrealDB en inglés, ver ADR-012) |
| ADR-010 | Protección de datos personales | Structured Logging (6.1) | aceptada |
| ADR-011 | API v1 según la convención REST y documentada con OpenAPI | Request-Reply (2.3) | aceptada |
| ADR-012 | SurrealDB como fuente de verdad, detrás de un repositorio (esquema en inglés, instancia remota) | Repository | aceptada (PostgreSQL evaluado y descartado) |
| ADR-013 | Arquitectura hexagonal (puertos y adaptadores) dentro del monolito modular | Puertos y adaptadores | aceptada |
| ADR-014 | Voz en Expo Go: grabación en el celular, Whisper en el servidor y entonación por texto y voz | - | aceptada |
| ADR-015 | Voz natural con emoción en el servidor (puerto Sintetizador) | Cadena de respaldo | aceptada |
| ADR-016 | VoiceStudio local como primer motor de voz con emoción | - | revertida (05/11/2026), reemplazada por ADR-019 |
| ADR-017 | Pirámide de pruebas en tres niveles, todos en el CI | - | aceptada |
| ADR-018 | Escaneo de seguridad con Trivy en el CI | - | aceptada |
| ADR-019 | ElevenLabs (nube) como motor de voz; se revierte VoiceStudio | Cadena de respaldo | aceptada |
| ADR-020 | Claude Sonnet en Google Vertex AI como motor de traducción principal | Circuit Breaker | aceptada |

Hay patrones del catálogo que **no** usamos, y conviene decir por qué: Database per Service, API Gateway y BFF no tienen sentido con un solo cliente y un solo backend (el mismo catálogo lo indica así para el MVP); Strangler Fig sirve para migrar un sistema legado y aquí no hay ninguno; CQRS y Event Sourcing no se justifican porque el historial es un CRUD simple y no hay requisito de auditoría completa. Si crece el volumen o aparecen nuevos clientes, los volvemos a mirar.

---

## ADR-001: App móvil con Expo (React Native) y NativeWind

**Fecha:** 2026-10-14 · **Estado:** aceptada · **Responde a:** DRV-07

### Contexto
Somos dos desarrollando, la app tiene que servir en iOS y en Android, y el template de interfaz que compramos (Luna) ya venía hecho en Expo.

### Decisión
Expo con React Native, expo-router para la navegación y NativeWind (Tailwind) para los estilos. Empezamos con el SDK 54 y el 15/10/2026 pasamos al SDK 57 para que la app abriera en la versión actual de Expo Go (PR #31); después, con la rama del glosario cultural que integramos el 05/11/2026, pasamos al SDK 58. La misma base de código corre en web, y eso nos deja probar sin celular.

### Alternativas que comparamos
- **Flutter:** una sola base de código también, pero obliga a aprender Dart y no aprovecha el template ya comprado.
- **Nativo (Swift y Kotlin):** mejor acceso al dispositivo, pero son dos desarrollos para un equipo de dos.
- **Web responsiva (PWA):** más simple, pero el micrófono, la voz y la experiencia móvil son más limitados.

### Consecuencias
Se prueba en Expo Go sin compilar. El reconocimiento de voz nativo y las notificaciones pueden requerir un "development build" más adelante.

## ADR-002: Backend monolítico en Node.js con Express, API REST síncrona

**Fecha:** 2026-10-14 · **Estado:** aceptada · **Responde a:** DRV-07, DRV-08 · **Patrón:** Request-Reply

### Contexto
Hay un solo cliente (la app) y el equipo es pequeño. La traducción es "bajo demanda con respuesta inmediata esperada por el usuario", que es justo el caso de uso que el catálogo asigna a Request-Reply.

### Decisión
Monolito modular en Node.js 22 con Express: rutas por recurso y reglas separadas de HTTP (desde ADR-013, en capas hexagonales: `src/dominio`, `src/aplicacion`, `src/adaptadores`), API REST síncrona. Usamos el mismo lenguaje (JavaScript/TypeScript) que la app.

### Alternativas que comparamos
- **Microservicios** (traducción aparte): el catálogo los reserva para despliegue y escalado independientes; aquí solo agregan complejidad.
- **WebSocket o streaming:** el catálogo lo menciona para tiempo real estricto; como la traducción es por turno (documento 1, Visión y contexto), REST basta. Si se pasa a traducción simultánea, se revisa.
- **Python (FastAPI):** buena opción para IA, pero agrega otro lenguaje; la IA se consume por HTTP (Ollama, Anthropic), no se entrena aquí.
- **Java (Spring Boot):** muy maduro, pero mucho más pesado para este alcance.

### Consecuencias
Un solo lenguaje en todo el proyecto. Si crece, el módulo de traducción se puede separar sin cambiar el contrato de la API.

## ADR-003: SQLite como base de datos inicial

**Fecha:** 2026-10-14 · **Estado:** reemplazada por ADR-012 el 2026-10-15 (SQLite sigue como motor de las pruebas sin servidor) · **Responde a:** DRV-04, DRV-08

### Contexto
Hacía falta guardar usuarios, conversaciones y mensajes con integridad referencial, y que cualquiera de los dos pudiera correr el proyecto sin instalar un servidor de base de datos.

### Decisión
SQLite con `node:sqlite` (incluido en Node 22) y solo consultas parametrizadas. El esquema sigue el modelo de dominio (`backend/src/adaptadores/persistencia/sqlite/esquema.js`). Las pruebas usan base en memoria.

### Alternativas que comparamos
- **PostgreSQL:** mejor para producción y concurrencia; en ese momento lo veíamos como el siguiente paso (F10).
- **MySQL:** similar a PostgreSQL, sin ventaja para este caso.
- **MongoDB:** no encaja con un modelo tan relacional (combinaciones únicas, relaciones muchos a muchos).
- **ORM (Prisma, Sequelize):** útil con muchas entidades; con 11 tablas y consultas simples, las consultas parametrizadas cumplen la regla de seguridad sin otra dependencia.

### Consecuencias
Instalación cero. Para producción había que migrar a un servidor de base de datos; el SQL es estándar, así que el cambio parecía acotado. `node:sqlite` aún es experimental en Node 22.

Esta decisión duró un día como base principal: al día siguiente entró SurrealDB (ADR-012). No fue tiempo perdido, porque el adaptador SQLite se quedó como el motor de las pruebas sin servidor y hoy la suite de la API corre contra los dos.

## ADR-004: Traducción con Qwen local, Claude Sonnet de respaldo y motor de reglas

**Fecha:** 2026-10-14 · **Estado:** aceptada · **Responde a:** DRV-01, DRV-02, DRV-05, DRV-06, DRV-08 · **Patrón:** Circuit Breaker con degradación aceptable

### Contexto
El valor de TalkLate es traducir conservando tono, intención y modismos; un traductor literal no lo logra. Decidimos arrancar con **Qwen corriendo local** y volver a **Claude Sonnet** si no funcionaba.

### Decisión
Una fachada (`backend/src/aplicacion/traduccion.js`) prueba los motores en orden: primero **Qwen** servido por Ollama en el servidor de TalkLate, después **Claude Sonnet** (API de Anthropic, si hay clave) y por último un **motor de reglas** español/inglés con modismos y variantes por país. Los dos modelos reciben el mismo prompt (equivalente cultural según la región destino; devuelven tono, región de origen y nota cultural).
Aquí el patrón del catálogo sí aporta: es un **Circuit Breaker**. Si un motor falla, se "abre" durante un minuto (no se le vuelve a llamar) y el sistema **degrada** al siguiente; el catálogo habla justamente de "traducción literal como degradación aceptable", que es el papel del motor de reglas. No usamos Retry con backoff dentro de una misma petición porque el usuario está esperando: preferimos pasar de inmediato al siguiente motor.

### Alternativas que comparamos
- **DeepL o Google Translate:** buena calidad literal, pero no explican ni adaptan modismos por región.
- **Solo Claude:** mejor calidad esperada, pero costo por mensaje, dependencia de internet y los mensajes salen a un tercero.
- **Solo motor de reglas:** gratis y rápido, pero no escala a más idiomas ni a jerga nueva.
- **Otros modelos abiertos de traducción (NLLB, Argos):** traducen frases, pero no siguen instrucciones de tono ni explican modismos.

### Consecuencias
Qwen local no cuesta por mensaje y no envía datos a terceros (DRV-03, DRV-06), pero necesita un servidor con Ollama y el modelo descargado; su velocidad depende de ese equipo. Qwen corre en el **servidor**, no en el celular. La medición real de tiempo y calidad se hace con `npm run medir` (DRV-01, DRV-02).

### Qué pasó después
La primera medición que corrimos (14/10, `arquitectura/medicion_traduccion.md`) dio 14 de 15 modismos adaptados, y por un momento pareció una buena noticia. En la revisión del 22/10 nos dimos cuenta de que no valía como evidencia: la corrió el motor de reglas, y ese motor se había construido con esos mismos 15 modismos. Basta leer la tabla para ver el problema real, con salidas como "Parce, that's awesome of plan" o "Sorry about that with you, me can ayudar?". También encontramos que el tiempo de espera de Qwen estaba en 60 s, de modo que si Ollama se colgaba, el primer mensaje esperaba un minuto antes de saltar al siguiente motor, justo lo contrario de lo que el Circuit Breaker debía proteger.

Medir con Qwen quedó como prioridad 1 en la bitácora del 23/10 y en la lista para la reunión con Farid, pero no lo alcanzamos a hacer antes de cambiar de motor (ADR-020). Lo dejamos dicho así para no presentar como validado algo que no lo está.

## ADR-005: Voz: dictado en el cliente y expo-speech para la salida

**Fecha:** 2026-10-14 · **Estado:** reemplazada por ADR-014 (entrada) y ADR-015 (salida); `expo-speech` sigue como voz de respaldo · **Responde a:** DRV-07

### Contexto
El usuario habla y escucha la traducción. Transcribir audio en el servidor exige otro servicio y subir audio, que es un dato personal.

### Decisión
El dictado se hace en el cliente (reconocimiento de voz del navegador en web; teclado del sistema en celular) y llega como texto con `canal: "voz"`. La traducción se escucha con `expo-speech`, ajustando tono y velocidad según la entonación detectada.

### Alternativas que comparamos
- **Whisper u otro servicio de transcripción en el servidor:** más preciso y uniforme, y permitiría analizar el acento por el sonido; pero sube audio y requiere más infraestructura.
- **Reconocimiento nativo dentro de la app:** requiere un development build de Expo.

### Consecuencias
Sin costos extra y sin subir audio. En la práctica el dictado del teclado no funcionó de forma uniforme en Expo Go y no permitía medir la voz; por eso ADR-014 lo reemplazó con grabación en el celular y Whisper en el servidor. Además, la revisión para la sustentación nos hizo ver una incoherencia: la visión prometía reconocer acentos y a la API solo le llegaba texto.

## ADR-006: Autenticación con JWT de acceso corto y token de refresco rotativo

**Fecha:** 2026-10-14 · **Estado:** aceptada · **Responde a:** DRV-03 · **Patrón:** Token-Based Authentication

### Contexto
Usuario-RN-5 y RN-10, y la convención de seguridad del proyecto: "tokens con expiración (access corto, refresh más largo)". El catálogo advierte que los JWT "no son revocables sin infraestructura adicional".

### Decisión
Token de acceso JWT de 15 minutos y token de refresco de 30 días guardado solo como hash, que se rota en cada uso. Esa es la "infraestructura adicional": al cerrar sesión se revocan el token de acceso (lista de revocados) y el de refresco; al cambiar la contraseña se cierran las demás sesiones. Contraseñas con bcrypt, límite de intentos y código de recuperación de un solo uso.

### Alternativas que comparamos
- **Sesiones en servidor:** revocación trivial, pero guardan estado por sesión; JWT es lo que el catálogo recomienda para una app móvil.
- **Proveedor externo (Firebase Auth, Auth0):** menos código propio, pero depende de un tercero y saca datos personales del sistema.

### Consecuencias
La app renueva la sesión sola. El código de recuperación sale por el puerto `Notificador`: en desarrollo se devuelve en la respuesta y en producción lo envía un proveedor de correo conectado al mismo puerto.

## ADR-007: Interfaz basada en el template Luna

**Fecha:** 2026-10-14 · **Estado:** aceptada

### Contexto
Compramos el template Luna (un chatbot) para no diseñar la interfaz desde cero.

### Decisión
Conservamos su sistema de componentes y su tema (claro y oscuro) y reemplazamos sus vistas por las de TalkLate; retiramos los componentes y dependencias que no usábamos. El template original queda en `componentes/template/native-luna`.

### Consecuencias
La interfaz sale consistente sin tener que diseñar cada pantalla. La correspondencia entre cada etapa del journey y su pantalla está en `13_especificacion_vistas_ui.md`.

## ADR-008: Ajustes al modelo de dominio al implementarlo

**Fecha:** 2026-10-14 · **Estado:** aceptada · **Responde a:** DRV-04

### Contexto
Al implementar aparecieron diferencias con el modelo de dominio enriquecido.

### Decisión
1. **Lenguaje - Región muchos a muchos** (`LenguajeRegion`): Conversacion-RN-1 pide validar que la región sea válida para el idioma, y un idioma se habla en varias regiones. Así el nombre del lenguaje puede seguir siendo único.
2. **Tablas de soporte** (`reporte`, `token_refresco`, `sesion_revocada`, `recuperacion`): no son objetos del modelo de dominio (los reportes son dinámicos y no tienen estructura fija, como nos indicó el mentor en la reunión presencial), pero el sistema las necesita para funcionar.
3. **Usuario** gana `contrasena` (hash), `rol` y `consentimientoDatos`; **MensajeDestino.mensajeOriginal** pasa a ser referencia.

### Consecuencias
`12_modelo_de_datos.md` refleja estos cambios y su correspondencia con la base de datos.

## ADR-009: Identificadores del dominio en español (lenguaje ubicuo)

**Fecha:** 2026-10-14 · **Estado:** aceptada

### Contexto
La regla transversal 1 de F0 pedía identificadores en inglés, pero todo el descubrimiento (modelo de dominio, reglas de negocio, historias) estaba en español: Usuario, Conversación, MensajeOriginal, Conversacion-RN-2...

### Decisión
Usar en el código los mismos nombres del modelo de dominio, en español (lenguaje ubicuo de Domain-Driven Design): tablas `conversacion`, `mensaje_original`; funciones `traducir`, `validarNombreConversacion`. Los términos técnicos y de librerías quedan en inglés. Preferimos cambiar nuestra propia convención antes que traducir cada concepto, y la regla de nombres quedó actualizada.

### Alternativas que comparamos
- **Todo en inglés:** es la práctica común, pero obliga a traducir cada concepto y rompe la trazabilidad con el modelo de dominio y las reglas de negocio.

### Consecuencias
Trazabilidad directa: una regla como Conversacion-RN-2 se encuentra en el código con el mismo nombre. A cambio, el código mezcla idiomas (dominio en español, framework en inglés).
Excepción (2026-10-15): el esquema de SurrealDB usa nombres en inglés para alinearse con el modelo de dominio en inglés; la traducción de nombres queda encerrada en el adaptador (ver ADR-012).

## ADR-010: Protección de datos personales

**Fecha:** 2026-10-14 · **Estado:** aceptada · **Responde a:** DRV-03 · **Patrón:** Structured Logging

### Contexto
TalkLate guarda conversaciones personales (PII según la convención de seguridad del proyecto) y opera en Colombia (Ley 1581 de 2012).

### Decisión
- Matriz de sensibilidad de datos (documento 16).
- Consentimiento obligatorio al registrarse y política de tratamiento de datos.
- Eliminar la cuenta con todos sus datos (derecho al olvido).
- Contenido de mensajes **cifrado en reposo** con AES-256-GCM (clave por variable de entorno).
- Logs JSON que nunca guardan correo, contraseña, tokens, códigos ni contenido (patrón Structured Logging, obligatorio en el catálogo).
- CORS con orígenes explícitos y límites de uso, en especial sobre la traducción.

### Alternativas que comparamos
- **Cifrar toda la base** (SQLCipher): protege todo, pero agrega una dependencia nativa; se deja para producción junto con el cifrado del proveedor.

### Consecuencias
No se puede buscar por contenido de mensajes en la base (hoy no lo necesitamos). Sin la clave no se pueden leer los mensajes. La revisión del 22/10 nos mostró lo que falta: política de custodia y rotación de la clave, y exigir una clave fuerte en producción (`arquitectura/revision_recomendaciones.md`, punto 4).

## ADR-011: API v1 según la convención REST y documentada con OpenAPI

**Fecha:** 2026-10-14 · **Estado:** aceptada · **Patrón:** Request-Reply (el mismo de ADR-002)

### Contexto
La convención REST del proyecto define versionado, formato de error, códigos, paginación, health check y OpenAPI.

### Decisión
Base `/api/v1`; errores `{ statusCode, error, message, timestamp, path }`; `201` con `Location`; `204` al eliminar; `422` para reglas de negocio; listas `{ data, pagination }`; `GET /health`; contrato en `backend/openapi.yaml` con Swagger UI en `/api/v1/docs`.
Los campos de las respuestas usan los nombres del dominio en snake_case (por ejemplo `fecha_inicio`) y `id`, para coincidir con las columnas (ADR-009); el ejemplo `identificador`/`fechaCreacion` de la convención lo tomamos como ilustrativo.

### Consecuencias
Contrato claro para la app y para pruebas; cambios incompatibles van en `/api/v2`.

## ADR-012: SurrealDB como fuente de verdad, detrás de un repositorio

**Fecha:** 2026-10-15 · **Estado:** aceptada (decisión cerrada el 2026-10-23) · **Reemplaza:** ADR-003 · **Responde a:** DRV-01, DRV-03, DRV-04, DRV-08

### Contexto
ADR-003 dejó SQLite como base inicial y anoto que para producción había que pasar a un servidor de base de datos. Julian construyó el cambio (PR #29): el modelo de dominio tiene muchas relaciones (conversación, lenguaje por conversación, mensaje original y destino, reporte) y combinaciones únicas que queríamos expresar directo en la base.

### Decisión
- **SurrealDB 3.x** es la fuente de verdad del backend. El esquema está en `backend/db/surreal/schema.surql` (SCHEMAFULL) y se aplica al arrancar.
- Las relaciones son enlaces nativos (`record<...>`); las combinaciones únicas son índices `UNIQUE`; los valores permitidos (rol, estado, remitente) son `ASSERT` en el campo.
- El acceso a datos pasa por un **repositorio** con la misma interfaz para dos motores: `src/adaptadores/persistencia/surreal/repositorio.js` (ejecución) y `src/adaptadores/persistencia/sqlite/repositorio.js` (pruebas sin servidor). Las rutas no conocen el motor; `DB_DRIVER` elige cuál usar.
- La conexión es por HTTP (`/sql`) sin dependencias nuevas. Se entra una vez con `/signin` y se reutiliza el token; los valores se escriben como literales serializados (`lit`, `rid`), nunca concatenando texto del usuario.

### Alternativas que comparamos
- **Seguir con SQLite:** instalación cero, pero es un archivo local; para varios usuarios a la vez y para producción había que cambiarla igual.
- **PostgreSQL:** muy maduro y era el paso previsto en ADR-003; las relaciones se modelan con llaves foráneas y JOIN. Elegimos SurrealDB porque los enlaces entre registros siguen el modelo de dominio sin tablas intermedias de más y el esquema con ASSERT deja reglas del dominio en la base.
- **SDK oficial de SurrealDB:** más cómodo, pero agrega una dependencia; el endpoint HTTP basta para estas consultas.

### Consecuencias
- Hace falta un servidor SurrealDB 3.x: el remoto para usar la app, o uno local para las pruebas (`backend/README-surreal.md`). Con la 2.x el esquema no carga; el backend lo revisa al arrancar.
- Mandar usuario y clave en cada consulta costaba unos 35 ms por consulta (unos 420 ms por mensaje); con el token de sesión bajó a unos 28 ms por mensaje. Sigue por encima de SQLite (unos 7 ms), pero muy lejos del límite de 3 s de DRV-01.
- La renovación de la sesión revoca el token de refresco en un solo paso (`tokens.consumir`), porque con un servidor dos pedidos pueden llegar al mismo tiempo.
- CI corre la suite de la API contra los dos motores (job `backend-surreal`).
- En producción son obligatorias `SURREAL_USER` y `SURREAL_PASS` (no se acepta root/root).
- Algunas consultas filtran recorriendo enlaces (por ejemplo, los mensajes de una conversación); al crecer el volumen se agregan índices sobre esos campos.

### Cómo lo vivimos
El cambio de SQLite a SurrealDB fue rápido: Julian lo tuvo funcionando el 15/10, un día después de la prueba de concepto, y ese mismo día salió el esquema en inglés (PR #30). Lo que no fue rápido fue la primera versión del adaptador. Mandaba usuario y clave en cada consulta, y SurrealDB verificaba la clave cada vez; un mensaje, que hace varias consultas, tardaba unos 420 ms solo en la base. Al pasar a entrar una vez con `/signin` y reutilizar el token bajó a unos 28 ms por mensaje. En el mismo PR apareció otro problema que con SQLite nunca habíamos visto: dos pedidos simultáneos con el mismo token de refresco obtenían dos sesiones, y por eso `tokens.consumir` ahora revoca y entrega el token en un solo paso.

La discusión de fondo llegó una semana después. La revisión del 22/10 nos dijo, con razón, que el dominio es relacional y que el patrón Repository ya aislaba la base, así que pasar a PostgreSQL sería barato; lo estimamos en talla L, unas 24 horas, y tuvimos el tema abierto como "validar con el mentor". Para cerrarla pusimos las dos opciones lado a lado con criterios que pudiéramos defender como ingenieros. En rendimiento no había una diferencia significativa para el volumen de TalkLate: los 28 ms por mensaje están muy lejos del límite de 3 s, y PostgreSQL no nos iba a dar algo que el usuario notara. Lo que inclinó la balanza fue el resto. SurrealDB es una base nueva, pero nos aportaba valor por varios lados: el modelo de enlaces sigue el dominio tal cual, trae servidor MCP y una interfaz gráfica (Surrealist) muy clara que nos facilitó configurarla y entender el esquema y los datos, y en precio nos convenía con su capa gestionada. Las razones completas están abajo.

Lo que aprendimos: una base menos conocida se puede defender si el riesgo está controlado, y lo que lo controla aquí no es SurrealDB sino ADR-013. Si algún día hay que cambiarla, es un adaptador nuevo.

### Evaluación frente a PostgreSQL
Comparamos SurrealDB con PostgreSQL contra lo que pide TalkLate y elegimos **SurrealDB** por estas razones:

1. **El dominio es una cadena de relaciones y SurrealDB las guarda como enlaces nativos.** La conversación tiene idiomas, cada idioma de la conversación tiene mensajes originales, cada original tiene su traducción y cada traducción puede tener reportes. Cada campo `record<...>` apunta directo al registro relacionado, y una consulta lo recorre sin JOIN. Ejemplo real del adaptador: para saber si una traducción es del usuario se escribe `original_message.conversation_language.conversation.user = $usuario` en una sola expresión (REQ-CONV-007, REQ-REP-001).
2. **Las reglas del dominio también viven en la base (defensa en profundidad).** El esquema es SCHEMAFULL: las combinaciones únicas del modelo de datos son índices `UNIQUE` (correo, nombre y código de idioma, región dentro del país, un reporte por traducción y usuario); los valores permitidos son `ASSERT` (rol, estado del reporte, remitente, estado de entrega); y hay validaciones de formato y longitud (correo con `string::is_email`, nombre de conversación de 3 a 80 caracteres). Si un error en la API dejara pasar un dato inválido, la base lo rechaza.
3. **Es multimodelo, y eso encaja con lo que viene sin agregar otra base.** Los reportes son dinámicos (sin estructura fija): SurrealDB admite campos flexibles junto a tablas estrictas. La evolución prevista, usar los reportes y un glosario de modismos para mejorar la traducción, puede apoyarse en sus índices vectoriales (HNSW) y en relaciones de grafo (`RELATE`) para equivalencias entre regiones, todo en la misma base.
4. **Gestionada y con control de acceso fino.** SurrealDB Cloud nos evita instalar y operar un servidor de base de datos, algo que pesa en un equipo de dos. Permite crear usuarios con permisos limitados a un namespace o a una base; el backend usa un usuario de base propio, limitado a `talklate/app`, y no el root (mínimo privilegio, ADR-010).
5. **Herramientas y costo.** SurrealDB trae servidor MCP y una interfaz gráfica (Surrealist) donde se ve el esquema, las relaciones y los datos; eso nos bajó mucho la curva de configuración y de depuración. Su capa gestionada nos sale más barata que mantener un PostgreSQL administrado, y para el volumen del MVP el rendimiento entre las dos no cambia de forma significativa.
6. **Ya estaba construida y probada.** Funciona contra una instancia real y CI corre la suite de la API contra SurrealDB en cada cambio.

**Lo que aceptamos a cambio, y cómo lo manejamos:**
- Es más joven que PostgreSQL y su comunidad es menor. Usamos la versión 3.x fija en CI, y el acceso a datos queda aislado detrás del puerto `Repositorio` (ADR-013): si algún día hubiera que cambiar de base, sería un adaptador nuevo y no una reescritura.
- No hay consultas preparadas como en SQL: el adaptador nunca concatena texto del usuario; todo valor pasa por `lit`/`rid` y hay pruebas de inyección (comillas, saltos de línea, `"; DELETE ...`).
- Las consultas que recorren enlaces no usan índices: las revisamos con más datos y agregamos índices donde haga falta.

**En una frase (para la sustentación):** "Elegimos SurrealDB porque nuestro dominio es una cadena de relaciones (conversación, mensajes, traducciones, reportes) que guarda como enlaces nativos, porque nos deja poner las reglas del dominio en el propio esquema y porque, al ser multimodelo, soporta lo que viene (reportes flexibles, búsqueda vectorial de modismos) sin agregar otra base. Además trae herramientas que nos facilitaron el trabajo (servidor MCP y Surrealist) y su capa gestionada cuesta menos, con un rendimiento equivalente para nuestro volumen. Su riesgo, ser una tecnología más joven, lo controlamos con la arquitectura hexagonal: la base está detrás de un puerto y se puede cambiar sin tocar las reglas."

### Esquema e instancia
- **Esquema en inglés:** las tablas y campos de SurrealDB están en inglés (`user`, `conversation`, `original_message`, `translated_message`...), alineados con el modelo de dominio en inglés. Es una excepción a ADR-009 solo para la base: la API, el código y los valores de los enumerados (`origen`/`destino`, `abierto`...) siguen en español, y el adaptador (`src/adaptadores/persistencia/surreal/repositorio.js`) traduce los nombres en cada consulta.
- **Instancia remota:** la app usa por defecto una instancia de SurrealDB Cloud; las credenciales van en `backend/.env` (fuera del repo). Las pruebas y CI usan un SurrealDB local para no crear ni borrar datos en el remoto.

## ADR-013: Arquitectura hexagonal (puertos y adaptadores) dentro del monolito modular

**Fecha:** 2026-10-23 · **Estado:** aceptada · **Complementa:** ADR-002, ADR-004, ADR-012 · **Responde a:** DRV-04, DRV-05, DRV-08

### Contexto
La revisión de la arquitectura del 22/10 confirmó que el monolito modular era la decisión correcta (ADR-002), pero mostró que su modularidad no era explícita: las rutas HTTP mezclaban reglas de negocio, acceso a datos y cifrado, y la fachada de traducción conocía cada motor por su nombre. Queríamos poder responder a la pregunta "y si mañana crece?" sin partir el sistema en microservicios.

### Decisión
Organizar la API en capas de **puertos y adaptadores** (Alistair Cockburn), sin cambiar su contrato:
- **Dominio** (`src/dominio`): validaciones, errores de negocio, análisis de texto, prosodia de la voz y expresión de cada tono. No depende de nada externo.
- **Aplicación** (`src/aplicacion`): un caso de uso por épica (cuentas, sesiones, conversaciones, traducción, voz, catálogo, reportes). Solo importa el dominio y los puertos.
- **Puertos** (`src/puertos`): contratos `Repositorio`, `MotorTraduccion`, `Transcriptor`, `Sintetizador`, `Notificador`, `Cifrador`, `Hasheador` y `FirmadorTokens`, verificados al arrancar (`DetectorGenero` se sumó después con ADR-019, y son 9 puertos).
- **Adaptadores** (`src/adaptadores`): de entrada, HTTP con Express; de salida, SurrealDB y SQLite, Claude (Vertex), Qwen y reglas, Whisper, ElevenLabs, Azure y OpenAI, detector de género, correo y AES-GCM.
- **Composición** (`src/composicion.js`): único lugar que conoce los adaptadores concretos; los elige según el entorno y arma los casos de uso.

El subsistema de traducción queda detrás del puerto `MotorTraduccion`: el caso de uso aplica el Circuit Breaker (ADR-004) sobre cualquier lista de motores, sin saber cuáles son.

### Alternativas que comparamos
- **Dejar el monolito como estaba:** funciona, pero las reglas viven en las rutas y cambiar un motor o la base obliga a tocar varios archivos.
- **Microservicios (traducción aparte):** límites claros, pero agrega red, despliegue y fallas distribuidas que un equipo de dos no necesita (ADR-002).
- **Capas clásicas (controlador, servicio, repositorio) sin puertos:** separa responsabilidades, pero el servicio sigue dependiendo de implementaciones concretas.
- **Clean Architecture completa con un framework de inyección de dependencias:** más ceremonia y dependencias para el mismo resultado; aquí la composición manual basta.

### Consecuencias
- Límites claros sin el costo distribuido: cambiar de base de datos (por ejemplo a PostgreSQL) o agregar un motor es escribir un adaptador nuevo; los casos de uso no cambian.
- El caso de uso de traducción y el Circuit Breaker se prueban con motores falsos, sin red ni HTTP (`test/motores.test.js`).
- Un adaptador incompleto falla al arrancar (`asegurarPuerto`), no a mitad de una petición.
- Más archivos y una indirección más. El contrato de la API, la base y las pruebas de punta a punta no cambiaron (las mismas 16 pruebas de la API pasan con SQLite y con SurrealDB).
- Los nombres siguen ADR-009 (dominio en español).
- Las reglas de dependencia entre capas se verifican con dependency-cruiser (`backend/.dependency-cruiser.cjs`, `npm run arch:check`): dominio puro, aplicación sin adaptadores, puertos como contratos y adaptadores que no se cruzan entre categorías. El chequeo corre en el CI en cada pull request y hoy no marca ninguna violación: el hash de contraseñas (bcrypt) y los tokens (JWT) también entran por puertos (`Hasheador` y `FirmadorTokens`).

### Cómo lo vivimos
En la reunión del 15/10 el mentor nos pidió revisar el código en seguridad, capas, separación de responsabilidades y trazabilidad, y justificar cada cosa con un ADR. Cuando miramos con ese lente, el monolito no aguantaba bien la pregunta: las rutas hacían de todo. La revisión del 22/10 nos propuso volver explícita esa modularidad en lugar de partir el sistema, y fue lo que hicimos. El refactor se hizo en una rama aparte y entro con el PR #34; al final eran cuatro puertos (Repositorio, MotorTraduccion, Notificador y Cifrador) y el contrato de la API no cambió, con las 34 pruebas en SQLite y las 16 contra SurrealDB pasando igual.

El costo se sintió en el equipo más que en el código. Se movieron todos los archivos de `backend/src`, y quien tuviera una rama abierta tenía que traer `develop` antes de seguir; en la bitácora dejamos una tabla de equivalencias archivo por archivo para Julian. Tampoco quedó limpio a la primera: cuando agregamos dependency-cruiser el 29/10, el chequeo marcó dos violaciones (bcryptjs en `cuentas.js` y jsonwebtoken en `sesiones.js`, dentro de la capa de aplicación), y no las cerramos sino hasta el 05/11 con los puertos `Hasheador` y `FirmadorTokens`.

La recompensa llegó pronto. En las tres semanas siguientes cambiamos dos veces el motor de voz y una vez el de traducción (ADR-016, ADR-019 y ADR-020), y en todos los casos el trabajo fue escribir o borrar un adaptador y tocar `composicion.js`.

## ADR-014: Voz en Expo Go con grabación en el celular, Whisper en el servidor y entonación por texto y voz

**Estado:** aceptada (23/10/2026). Reemplaza la parte de ADR-005 que usaba el dictado del teclado.

**Contexto:** Expo Go no trae reconocimiento de voz nativo, y el dictado del teclado no funciona de forma uniforme ni permite medir la voz. Además, queríamos que la traducción sonara con la misma entonación de quien habla.

**Decisión:**
- La app graba con `expo-audio` (funciona en Expo Go) y mide el volumen cada 100 ms.
- El audio va en base64 a `POST /api/v1/conversaciones/:id/mensajes/voz`. El nuevo puerto `Transcriptor` lo pasa a texto con un adaptador Whisper (API compatible con OpenAI `/v1/audio/transcriptions`: faster-whisper/speaches o whisper.cpp locales). Variables: `TRANSCRIPCION_URL`, `TRANSCRIPCION_MODELO`.
- `dominio/prosodia.js` saca el tono de la voz (volumen, variación y palabras por segundo). El tono del texto manda salvo que sea Neutral; la descripción de la prosodia va al prompt del LLM y `entrega.ritmo_voz` ajusta la velocidad de la voz de salida.
- La interfaz tiene dos modos, como ChatGPT: la burbuja animada del template Luna (AiCircle) y el chat. El modo se recuerda en el celular.

**Consecuencias:** Se necesita un servidor Whisper. Recomendamos el modelo `small`, porque `tiny` confunde jerga como "parce". Sin `TRANSCRIPCION_URL` el endpoint de voz responde 503 y el texto sigue funcionando.

## ADR-015: Voz natural con emoción en el servidor (puerto Sintetizador)

**Estado:** aceptada (26/10/2026). Complementa ADR-014.

**Contexto:** La voz del celular (expo-speech) suena robótica y casi no cambia con la emoción; subir o bajar el tono no alcanza para que se note enojo o alegría.

**Decisión:**
- Nuevo puerto `Sintetizador` con dos adaptadores, elegidos con `VOZ_MOTOR` (auto, azure, openai, ninguno):
  - **Azure Speech** (voces neuronales, capa gratis de 500 mil caracteres al mes). La emoción va en SSML con `mstts:express-as` (angry, cheerful, sad, friendly) más prosodia de respaldo para voces sin estilos. La voz se elige por idioma y país (ej. es-CO-SalomeNeural, en-US-JennyNeural).
  - **API compatible con OpenAI** (`/v1/audio/speech`). Con `gpt-4o-mini-tts` la emoción y el acento van como instrucción en lenguaje natural; también sirve un Kokoro-FastAPI local.
- `dominio/voz.js` define cómo suena cada tono (estilo, prosodia e instrucción); los adaptadores solo lo traducen a su API.
- `POST /api/v1/voz` devuelve una URL de mp3 que vence en 5 minutos (`GET /voz/audio/:id`, id aleatorio de 128 bits), para que el reproductor del celular la abra sin guardar archivos.
- Si no hay motor configurado o falla, la app vuelve a la voz del celular con tono y velocidad ajustados.

**Consecuencias:** Con clave de Azure o de OpenAI la voz ya no suena robótica y se nota la emoción; sin ellas todo sigue funcionando con la voz del celular. Los audios viven solo en memoria del servidor (no se guardan).

## ADR-016: VoiceStudio local como primer motor de voz con emoción

**Estado:** revertida (05/11/2026), reemplazada por ADR-019. Fue aceptada el 29/10/2026 y extendía ADR-015. Motivo: IndexTTS 2 no soporta Metal/MPS y en la Mac corre solo en CPU (unos 30 s por frase), inviable en una conversación en vivo.

**Contexto:** Azure y OpenAI dan voz natural, pero cobran o piden clave y salen a internet. En ese momento traducíamos con Qwen local (ADR-004), y una voz local mantenía la misma línea: sin costo por uso y sin enviar la voz a terceros. VoiceStudio (github.com/debpalash/VoiceStudio) reúne motores de voz locales; su motor IndexTTS 2 acepta la emoción como un vector de 8 pesos y habla español e inglés.

**Decisión (ya revertida):**
- Nuevo adaptador `adaptadores/sintesis/voicestudio.js` del puerto `Sintetizador`.
  - Con IndexTTS 2 usaba `POST /generate` con `emo_vector`. Con los otros motores usaba `POST /v1/audio/speech` (compatible con OpenAI) y mandaba la emoción como instrucción en texto.
- Con `VOZ_MOTOR=auto` el orden era primero VoiceStudio, después Azure, después OpenAI y al final la voz del celular.
- El equipo de despliegue de referencia era una Mac con chip M5 y 32 GB de RAM, con instalación nativa (Metal/MLX). En un equipo Intel sin GPU NVIDIA, IndexTTS en CPU tarda decenas de segundos por frase; ahí el primer motor era Azure (`VOZ_MOTOR=azure`).
- La guía de montaje y medición estaba en `backend/VOICESTUDIO_MAC.md` (archivo retirado con ADR-019); `npm run medir:voz` se conserva.

**Consecuencias que esperábamos:**
- Voz con emoción gratis y local, y la posibilidad de clonar una voz con permiso.
- La latencia se mediría con `npm run medir:voz` en el equipo de despliegue (meta: mediana de 5 s o menos por frase, DRV-01).
- La licencia de VoiceStudio es AGPL-3.0 y cada modelo tiene la suya: es válida para el uso académico; para un uso comercial se usaría Azure u OpenAI detrás del mismo puerto.
- El adaptador quedó cubierto por pruebas automáticas de las dos rutas (`/generate` y `/v1/audio/speech`), del vector de emoción y de los errores.

**Qué pasó:** aceptamos este ADR antes de medir, y ese fue el error. El 29/10 el adaptador tenía pruebas, la guía para montar todo en la Mac estaba escrita y en la bitácora quedó como pendiente "medir en la Mac y confirmar el id del motor y los campos de la API". Cuando lo medimos, IndexTTS 2 no usaba la GPU de Apple: corría solo en CPU y tardaba unos 30 s por frase, frente a una meta de 5 s. Los motores de VoiceStudio que sí aprovechaban la GPU no hacían emoción de verdad, que era la razón de haberlo elegido. Una semana después lo revertimos y borramos el adaptador, la guía de 179 líneas y su configuración. Montarlo le tomó a Julian unos tres días en su Mac, y el tiempo de respuesta lo mide la misma plataforma de VoiceStudio, así que el número no dejaba dudas.

Lo que nos llevamos de aquí es una regla sencilla: un motor de IA no se marca como aceptado hasta medirlo en el equipo donde va a correr. Las pruebas automáticas con servidores falsos nos decían que el adaptador hablaba bien el protocolo, pero no decían nada de cuánto tardaba.

## ADR-017: Pirámide de pruebas en tres niveles, todos en el CI

**Estado:** aceptada (05/11/2026). **Responde a:** DRV-08, DRV-03.

**Contexto:** Las pruebas del backend estaban en cuatro archivos mezclados (reglas, adaptadores e integración) y no había pruebas de la app real en un navegador. No se veía qué nivel cubría qué, ni cuánto costaba correr cada uno.

**Decisión:**
- Organizar las pruebas como pirámide: **base** de unitarias (dominio, casos de uso y adaptadores con dobles; `backend/test/unitarias/` y `frontend/test/`), **medio** de integración (API HTTP con base real; `backend/test/integracion/`, contra SQLite y SurrealDB) y **punta** de punta a punta (servidor real como proceso en `backend/test/e2e/` y app web con Playwright en `e2e/`).
- Un script por nivel (`test:unitarias`, `test:integracion`, `test:e2e`) y un paso por nivel en el CI; la app web corre en un job aparte (`e2e-web`) que solo arranca si los niveles de abajo pasaron.
- Cobertura mínima de 80 % en unitarias + integración, y `arch:check` (dependency-cruiser) en el CI. Para que pase, bcrypt y jsonwebtoken entran por los puertos `Hasheador` y `FirmadorTokens`.
- En las pruebas de punta a punta, los servicios de IA (Whisper y el motor de voz) se reemplazan por servidores HTTP falsos que hablan su mismo protocolo: se prueban los adaptadores reales sin depender de modelos pesados.

**Alternativas:**
- **Jest o Vitest en el backend:** más funciones, pero `node:test` ya viene con Node 22, no agrega dependencias y tiene cobertura incluida.
- **Cypress para la web:** maduro, pero Playwright es más liviano en CI, emula celulares y ya era la herramienta que usábamos para revisar la app.
- **Detox o Maestro en el celular:** prueban la app nativa, pero exigen emuladores en CI; la app web comparte el mismo código (ADR-001) y cubre el recorrido.

**Consecuencias:** 78 unitarias (73 del backend y 5 del frontend), 29 de integración (18 de la API contra SQLite y SurrealDB, 11 de problemas contra SQLite) y 4 de punta a punta; cobertura de líneas del backend de 96.5 %. Cada falla dice en qué nivel está el problema. Detalle en `calidad/piramide_de_pruebas.md`.

## ADR-018: Escaneo de seguridad con Trivy en el CI

**Estado:** aceptada (05/11/2026). **Responde a:** DRV-03.

**Contexto:** TalkLate maneja datos personales (Ley 1581) y depende de cientos de paquetes de npm. Una dependencia vulnerable o una clave escrita en el código son riesgos que las pruebas funcionales no detectan.

**Decisión:**
- Escanear el repositorio con Trivy: dependencias npm (de producción y de desarrollo), secretos y configuraciones inseguras. Bloquea el merge si hay hallazgos HIGH o CRITICAL.
- Corre en cada pull request, en cada push a `develop` y `main` y cada lunes (los CVE nuevos aparecen aunque el código no cambie).
- Trivy se instala desde el binario oficial con versión fija (0.69.3) y checksum SHA-256 verificado. No usamos `aquasecurity/trivy-action` ni `setup-trivy`, que fueron comprometidas en marzo de 2026.
- Las vulnerabilidades indirectas se corrigen con `overrides` de npm dentro de la misma versión mayor. Lo que no tiene parche compatible va a `.trivyignore` con su razón, su riesgo real y una fecha de vencimiento.

**Alternativas:**
- **`npm audit`:** solo revisa npm y no busca secretos ni configuraciones; además no permite excepciones con vencimiento.
- **Dependabot o Snyk:** útiles, pero dependen de la configuración de la organización en GitHub o de un servicio externo; Trivy corre igual en local y en CI.

**Consecuencias:** El primer escaneo encontró 1 HIGH en el backend y 1 CRITICAL + 50 HIGH en el frontend (producción y desarrollo), y los corregimos todos. Queda 1 excepción documentada (`decode-uri-component`, vence el 28/02/2027). Detalle en `calidad/seguridad_trivy.md`.

## ADR-019: ElevenLabs (nube) como motor de voz; se revierte VoiceStudio

**Estado:** aceptada (05/11/2026). Reemplaza ADR-016; extiende ADR-015.

**Contexto:** VoiceStudio con IndexTTS 2 (ADR-016) daba voz local con emoción, pero IndexTTS no soporta Metal/MPS: en la Mac (Apple Silicon) corre solo en CPU, unos 30 s por frase, inviable para una conversación en vivo. Los motores de VoiceStudio que sí usan la GPU (omnivoice, mlx-audio) no hacen emoción real. Necesitábamos voz natural, con emoción, con acento regional (paisa, New York) y rápida.

**Decisión:**
- Se elimina el adaptador VoiceStudio y se agrega `adaptadores/sintesis/elevenlabs.js` (puerto `Sintetizador`), que llama la API REST de ElevenLabs (`POST /v1/text-to-speech/{voice_id}`, modelo `eleven_multilingual_v2`) con `fetch` (sin SDK, igual que azure/openai).
- La emoción va en `voice_settings` (menos `stability` da una voz más expresiva; `style` exagera los modismos) y la velocidad en `speed`, derivadas del tono y la prosodia que ya se detectaban (ADR-015).
- La voz se elige por locale y género: es-CO = paisa (hombre/mujer), en-US = New York (hombre/mujer). El género lo infiere el mismo modelo de traducción (campo `genero` en su JSON, sin llamada extra) y viaja por `entrega.genero` hasta el adaptador; si no hay pista usa `ELEVENLABS_GENERO` (por defecto hombre).
- Config: `ELEVENLABS_API_KEY`, `ELEVENLABS_VOZ_PAISA_HOMBRE/MUJER`, `ELEVENLABS_VOZ_NY_HOMBRE/MUJER`, `ELEVENLABS_GENERO`, `ELEVENLABS_MODELO`. Con `VOZ_MOTOR=auto` el orden es ElevenLabs, después Azure, después OpenAI y al final la voz del celular.

**Consecuencias:**
- Voz natural, con emoción y acento regional, en 1 a 5 s por frase.
- Es un servicio en la nube: cambia el enfoque local-first de ADR-015/016 (el texto traducido sale a ElevenLabs). Las voces de la Voice Library requieren plan pago para usarse vía API (el plan free las bloquea).
- La detección de género por texto es imperfecta, sobre todo en inglés; cuando no hay pista usa el género por defecto. Ese mismo 05/11 se agrego la detección por la agudeza (pitch) del audio con ffmpeg para los mensajes de voz (`adaptadores/audio/genero.js`), y el género se guarda por mensaje.
- Los límites de créditos, el uso comercial y la atribución dependen del plan de ElevenLabs contratado.

**Cómo lo vivimos:** este cambio nos dolió un poco, porque significaba renunciar a la idea de que todo corriera en nuestro propio equipo, que era parte de cómo habíamos defendido el proyecto desde ADR-004. Pero entre una voz local que tarda 30 s y una en la nube que tarda entre 1 y 5, en una conversación no había mucho que pensar. Julian hizo el cambio en un día: borró VoiceStudio, escribió el adaptador de ElevenLabs y dejó configuradas cuatro voces: paisa y de New York, hombre y mujer.

Las primeras pruebas tenían un detalle raro: siempre salía voz de hombre. El modelo sí devolvía el campo `genero`, pero el servicio de traducción lo descartaba antes de llegar a la voz. Corregido eso, vimos que adivinar el género por el texto funciona mal en inglés, y ese mismo día sumamos la detección por la agudeza del audio. Lo que queda abierto es el costo: las voces de la Voice Library solo se pueden usar por API con plan pago, y el texto traducido ahora sale a un tercero, cosa que tuvimos que agregar a la política de datos. Para la presentación usamos el plan más básico (5 dólares) y para la versión real calculamos unos 100.000 pesos.

## ADR-020: Claude Sonnet en Google Vertex AI como motor de traducción principal

**Estado:** aceptada (12/11/2026). Ajusta ADR-004. **Responde a:** DRV-02, DRV-05. **Riesgos nuevos:** DRV-03, DRV-06.

**Contexto:** ADR-004 dejó prevista esta salida: empezábamos con Qwen local y volveríamos a Claude Sonnet si no funcionaba. La prioridad del producto es la calidad cultural de la traducción (DRV-02). Adoptamos Claude Sonnet como motor principal, servido por Google Vertex AI (pull request 53).

**Decisión:**
- Nuevo adaptador `adaptadores/traduccion/vertex.js` del puerto `MotorTraduccion`, con el SDK oficial de Anthropic para Vertex. Se autentica con las credenciales de Google (ADC), no con una clave de API en el código. Variables: `ANTHROPIC_USE_VERTEX`, `ANTHROPIC_VERTEX_PROJECT_ID` y `TALKLATE_VERTEX_REGION` (por defecto `global`: Claude no se sirve en todas las regiones). Modelo por defecto del adaptador: `claude-sonnet-4-6`, configurable con `TALKLATE_MODEL`.
- La configuración del equipo (`run-talklate.sh`) arranca con `TRADUCTOR=claude`: primero Claude (Vertex) y, si falla, el motor de reglas. Qwen (Ollama) sigue disponible como motor alternativo (`TRADUCTOR=auto` o `qwen`).
- El prompt pasa a **transcreación cultural**: primero entiende la intención, la situación y el tono, y luego lo reexpresa como lo diría un nativo de la región destino; incluye ejemplos reales del glosario (few-shot) para los modismos detectados.
- El adaptador tiene tiempo límite de 30 s y desactiva los reintentos del SDK: si falla, el Circuit Breaker pasa al siguiente motor (ADR-004).
- **El motor de reglas deja de traducir sin modismos conocidos:** si el texto no contiene ninguna frase del diccionario, falla con un error claro en vez de entregar una traducción palabra por palabra.

**Alternativas:**
- **Seguir solo con Qwen local:** sin costo por mensaje y sin datos a terceros, pero con la capacidad de un modelo de 7B parámetros.
- **API directa de Anthropic:** el adaptador `claude.js` sigue disponible (necesita `ANTHROPIC_API_KEY`); Vertex evita guardar esa clave y usa las credenciales de Google.

**Consecuencias:**
- **Privacidad (DRV-03):** el texto de cada mensaje sale del servidor hacia Google Cloud para que Claude lo procese. Ya no es cierto que la traducción no envíe datos a terceros; actualizamos la política de tratamiento de datos y la matriz de sensibilidad.
- **Costo (DRV-06):** cada traducción tiene costo por uso y hace falta un proyecto de Google Cloud con facturación. Se mantienen los límites por usuario; falta un tope de gasto diario.
- **Continuidad (DRV-05):** el respaldo es parcial. Si Claude falla, el motor de reglas solo traduce los modismos que conoce; en los demás casos la persona recibe un mensaje de error y no una traducción literal de mala calidad.
- **Dependencia de la nube:** sin internet o sin credenciales de Google no hay traducción general.
- **Pendiente:** medir calidad y tiempo (DRV-01, DRV-02) con este motor.

**Qué pasó:** este ADR es, en buena parte, el reconocimiento de que el plan de ADR-004 no salió como pensábamos. Qwen 2.5 de 7B corriendo en nuestro equipo era la apuesta por algo gratis y privado, pero nunca llegamos a hacerle la medición seria que teníamos planeada desde el 23/10 (glosario aparte de unos 40 modismos, tres repeticiones, equipo registrado). Para el 12/11 decidimos que la calidad cultural pesaba más y Julian montó Claude Sonnet en Vertex. Qwen no quedó descartado: por eso el motor está detrás de un puerto, y tanto Qwen como Claude siguen disponibles. Sabemos que la calidad sube o baja según el modelo, y eso depende de muchas cosas (el modelo, el equipo donde corre, el prompt), pero en nuestras pruebas a mano Claude fue mucho más confiable con los modismos y el tono, y por eso quedó como principal.

El día del cambio tuvo sus tropiezos. Primero pareció que `claude-sonnet-4-6` no estaba habilitado en nuestro proyecto de Google y probamos con `claude-sonnet-5-5`; al verificar resultó al revés, la 5-5 no tenía acceso y la 4-6 sí, y volvimos a ella el mismo día. También nos dimos cuenta de que, sin Vertex, la cadena caía al motor de reglas y este respondía con sustituciones palabra por palabra como "eat go", con total confianza. Preferimos que falle con un mensaje claro: para una app cuyo valor es no traducir literal, entregar una traducción literal mala era peor que no entregar nada.

El precio de este cambio está en las consecuencias de arriba y no lo queremos esconder: perdimos el argumento de privacidad que teníamos con Qwen, ahora cada mensaje cuesta, y la medición de DRV-01 y DRV-02 sigue pendiente con el motor que realmente usamos.
