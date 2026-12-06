# TalkLate - API (Node.js + Express + SurrealDB)

Este es el backend de TalkLate. Aqui viven las historias de usuario del Mapa de Impacto y las reglas de negocio de
`arquitectura/modelo_datos.md` (Usuario-RN-*, Conversacion-RN-*). Lo empezamos el 14/10 como prueba de concepto con
SQLite, despues pasamos a SurrealDB (ADR-012) y el 22 y 23 de octubre lo reorganizamos en arquitectura hexagonal
(ADR-013). Si vas a tocar el codigo, lee primero `convenciones/backend-node.md`, que explica la regla de dependencias.

## Correrlo

Necesitas **Node 22.5 o superior** y **SurrealDB 3.x** como base de datos (ADR-012). Como levantar SurrealDB esta en
[`README-surreal.md`](README-surreal.md). Para probar sin servidor de base, `DB_DRIVER=sqlite` usa SQLite (`node:sqlite`).

```bash
cd backend
npm install
npm start          # http://localhost:3000/api/v1  (aplica el esquema y los datos iniciales en SurrealDB)
npm test           # pruebas: API (con SQLite en memoria), seguridad, conexion a SurrealDB y motores
npm run test:surreal  # la suite de la API contra un SurrealDB corriendo en SURREAL_URL
npm run coverage   # cobertura (minimo 80 %, convencion F0)
npm run medir      # mide tiempo de traduccion y modismos adaptados (DRV-01 y DRV-02)
```

En el dia a dia casi nunca lo corremos asi: usamos `./run-talklate.sh` desde la raiz, que levanta este backend y la
app de Expo juntos y deja la traduccion configurada con Vertex.

Las variables de entorno estan en `.env.example`. La documentacion interactiva de la API (OpenAPI 3) queda en
`http://localhost:3000/api/v1/docs`.

Al arrancar se crea un usuario administrador y un catalogo inicial con el alcance del proyecto: Espanol (Colombia,
Antioquia) e Ingles (Estados Unidos, New York), activos; canales (Texto, Voz) y entonaciones (Neutral, Amigable,
Alegre, Preocupado, Enojado, Formal). El correo y la contrasena del administrador salen de las variables
`ADMIN_CORREO` y `ADMIN_PASSWORD` (ver variables de entorno). En produccion (`NODE_ENV=production`) el servidor no
arranca si falta `ADMIN_PASSWORD`, para no crear el administrador con la contrasena de desarrollo.

## Motor de traduccion

`TRADUCTOR=auto` (el valor por defecto del codigo) prueba los motores en el orden de abajo y usa el primero que
responde. **Nosotros arrancamos con `./run-talklate.sh`, que fija `TRADUCTOR=claude`: Claude Sonnet en Google Vertex AI
y, si falla, el motor de reglas** (ADR-020). Qwen sigue disponible como alternativa detras del mismo puerto.

1. **Qwen local con Ollama.** Instala [Ollama](https://ollama.com), baja el modelo y dejalo corriendo:
   ```bash
   ollama pull qwen2.5:7b      # o el modelo que quieras: QWEN_MODEL=qwen3:8b
   ollama serve                # normalmente ya queda corriendo solo
   ```
   Variables: `OLLAMA_URL` (por defecto `http://localhost:11434`), `QWEN_MODEL`, `QWEN_TIMEOUT_MS`.
2. **Claude Sonnet**, por dos caminos:
   - **Google Vertex AI** (el que usamos): `ANTHROPIC_USE_VERTEX=1`, `ANTHROPIC_VERTEX_PROJECT_ID` y credenciales de
     Google (ADC: `gcloud auth application-default login`). Region con `TALKLATE_VERTEX_REGION` (por defecto `global`;
     Claude no se sirve en todas las regiones). Tiempo limite de 30 s y sin reintentos del SDK. Modelo por defecto
     `claude-sonnet-4-6`.
   - **API directa de Anthropic**, si hay `ANTHROPIC_API_KEY` (`TALKLATE_MODEL`, por defecto `claude-sonnet-5-5`).
3. **Motor de reglas** (`src/adaptadores/traduccion/reglas.js`), entre espanol e ingles: cambia modismos y frases hechas
   por su equivalente cultural (con variantes por pais). **Solo traduce si el texto trae al menos un modismo o frase
   conocida**; si no encuentra ninguno falla con un error en vez de entregar una traduccion palabra por palabra. Si
   quedan palabras sin traducir marca la traduccion como `aproximada`. Sirve para probar sin nada instalado y como
   respaldo parcial, no para produccion.

Los modelos reciben el mismo prompt (`src/adaptadores/traduccion/prompt.js`) de **transcreacion cultural**: entender la
intencion, la situacion y el tono, reexpresarlo como lo diria un nativo de la region destino (con ejemplos reales del
glosario para los modismos detectados) y devolver `traduccion`, `tono`, `nota_cultural` y `region_origen`. Lo que
devuelve el modelo se valida: la nota y la region solo se aceptan como texto de largo acotado.

Si un motor falla se pasa al siguiente y no se vuelve a intentar durante un minuto, para no esperar en cada mensaje
(Circuit Breaker). Cada traduccion guarda que motor la hizo (`qwen:qwen2.5:7b`, `claude:...` o `local`) y `/health`
muestra la cadena activa. `TRADUCTOR=qwen|claude|local` fuerza otra opcion.

Con Qwen o Claude se aceptan idiomas distintos de espanol e ingles; con solo el motor de reglas no.

> La conexion real con Ollama, con Claude y con Vertex esta cubierta por pruebas con respuestas simuladas. Con Vertex
> hemos medido tiempos a mano, pero todavia no hay una medicion formal de calidad y tiempo con el motor de produccion
> (`npm run medir`).
>
> **Privacidad:** con Vertex, el texto de cada mensaje sale hacia Google Cloud; con ElevenLabs, el texto traducido sale
> hacia ese servicio. El audio original no sale del servidor (Whisper corre local).

## Voz

- **Entrada:** la app graba el audio con `expo-audio` y lo manda en base64 a `POST /conversaciones/{id}/mensajes/voz`.
  El servidor lo transcribe con Whisper (una API compatible con OpenAI en `TRANSCRIPCION_URL`) y estima la entonacion
  con las palabras y con el volumen y el ritmo de la voz (ADR-014).
- **Salida:** `POST /voz` sintetiza la traduccion con ElevenLabs (`VOZ_MOTOR`, `ELEVENLABS_API_KEY` y las voces
  `ELEVENLABS_VOZ_PAISA_HOMBRE/MUJER` y `ELEVENLABS_VOZ_NY_HOMBRE/MUJER`), con Azure u OpenAI como respaldo si hay
  claves (ADR-015, ADR-019). El audio queda en memoria y se descarga con `GET /voz/audio/{id}` durante 5 minutos. Si no
  hay ningun motor configurado, la app usa la voz del celular.
- **Genero de la voz:** se estima por el tono (pitch) del audio, decodificado con ffmpeg, para escoger voz de hombre o
  de mujer. Si no hay ffmpeg o el resultado es dudoso, se usa lo que deduce el modelo a partir del texto y, si tampoco
  se sabe, `ELEVENLABS_GENERO`. `GENERO_VOZ=ninguno` apaga la deteccion por audio.

## API

Sigue `convenciones/api-rest.md`: base **`/api/v1`**, errores `{ statusCode, error, message, timestamp, path }`,
`201` con `Location`, `204` al eliminar, `422` para reglas de negocio, listas paginadas `{ data, pagination }`
(`?page=1&limit=20`) y `GET /health`. La especificacion completa esta en `openapi.yaml` y en `/api/v1/docs`.

| Metodo y ruta | HU |
| --- | --- |
| `POST /auth/registro`, `POST /auth/login`, `POST /auth/refrescar`, `POST /auth/logout` | Registrarme (con consentimiento de datos), iniciar y cerrar sesion |
| `POST /auth/recuperar`, `POST /auth/restablecer` | Recuperar mi contrasena (codigo de 6 digitos, 15 min) |
| `GET /usuarios/yo`, `DELETE /usuarios/yo` | Mis datos; eliminar mi cuenta (derecho al olvido) |
| `GET /catalogo` | Consultar los idiomas disponibles |
| `POST /conversaciones`, `GET /conversaciones` | Crear y configurar una conversacion; historial paginado |
| `GET/PATCH/DELETE /conversaciones/{id}` | Abrir, renombrar y eliminar |
| `POST /conversaciones/{id}/mensajes`, `POST /conversaciones/{id}/mensajes/voz`, `GET /conversaciones/{id}/mensajes/{mensajeId}` | Ingresar (texto o voz), reconocer idioma, traducir, entregar por el mismo canal; `remitente: "interlocutor"` |
| `POST /voz`, `GET /voz/audio/{id}` | Escuchar el mensaje traducido |
| `POST /reportes` | Reportar una mala traduccion |
| `GET /admin/reportes`, `GET/PATCH /admin/reportes/{id}` | Revisar reportes (administrador) |
| `POST /problemas`, `GET /admin/problemas`, `PATCH /admin/problemas/{id}` | Reportar un problema de la app y revisarlo (administrador) |
| `POST /admin/idiomas`, `GET/PATCH /admin/idiomas/{id}`, `POST /admin/regiones`, `GET /admin/regiones/{id}` | Administrar idiomas y regiones |

## Seguridad (convenciones/seguridad.md)

- **Sesion:** token de acceso JWT de 15 minutos y token de refresco de 30 dias que se rota en cada uso; cerrar sesion
  revoca ambos; cambiar la contrasena cierra las demas sesiones.
- **Datos personales:** consentimiento obligatorio al registrarse (Ley 1581 de 2012), eliminar cuenta con todos sus
  datos, y el contenido de los mensajes se guarda **cifrado** (AES-256-GCM, clave `TALKLATE_CLAVE_CIFRADO`).
- **Logs** en JSON, sin correos, contrasenas, tokens, codigos ni contenido de mensajes; registran login, accesos a
  conversaciones, cambios del catalogo y cuanto tarda cada traduccion.
- **Limites de uso:** login (8 intentos fallidos), registro, recuperacion, 30 mensajes por minuto por usuario y 10
  reportes de problemas por hora.
- **CORS** solo para los origenes de `CORS_ORIGENES`.
- **Consultas:** en SQLite solo consultas parametrizadas; en SurrealDB los valores van serializados con `lit`/`rid`.
  Nunca se concatena texto del usuario en una consulta.

## Decisiones a tener en cuenta

- Un idioma puede tener varias regiones y una region varios idiomas (tabla `lenguaje_region`), porque
  Conversacion-RN-1 pide validar que la region sea valida para el idioma. El modelo de dominio original tenia una
  sola region por lenguaje; la decision quedo registrada en `arquitectura/decisiones.md`.
- `reporte` es una tabla nueva: el modelo de dominio solo la menciona como responsabilidad de Lenguaje.
- Recuperacion de contrasena: sin servicio de correo configurado, en desarrollo el codigo se devuelve en la
  respuesta (`codigo_dev`) y no se escribe en el log. En produccion hay que conectar un servicio de correo (pendiente).
- Usuario-RN-6 responde "no encontramos una cuenta asociada": asi lo pide la regla de negocio, aunque permite saber
  que correos estan registrados. Lo mitigamos con el limite de 5 solicitudes cada 15 minutos.

## Problemas tipicos al correrlo

Estos son los que nos han salido a nosotros o los que el propio codigo avisa:

- **El servidor no arranca o falla `node:sqlite`:** revisa la version de Node (`node -v`); tiene que ser 22.5 o superior.
- **El esquema de SurrealDB no carga:** el esquema usa funciones de la version 3 (`string::is_email`). Con SurrealDB 2.x
  no funciona y el backend lo avisa al arrancar.
- **No conecta a la base:** sin `SURREAL_URL` el backend apunta a la instancia remota de SurrealDB Cloud y necesita
  `SURREAL_USER` y `SURREAL_PASS` en `backend/.env`. Esas credenciales no estan en el repositorio; las tiene Julian.
- **Todas las traducciones fallan o solo funcionan las que tienen modismos:** el backend no encontro credenciales de
  Google y quedo solo el motor de reglas. Corre `gcloud auth application-default login` y revisa
  `ANTHROPIC_VERTEX_PROJECT_ID`. `GET /health` muestra que cadena de motores quedo activa.
- **Hay credenciales de Google pero Vertex igual falla:** revisa `TALKLATE_VERTEX_REGION`. Claude no se sirve en todas las
  regiones (por ejemplo `us-central1`, el valor por defecto del SDK); usamos `global`.
- **Los mensajes de voz responden 503:** falta `TRANSCRIPCION_URL`, o Whisper no esta corriendo. `./run-talklate.sh --full`
  intenta levantarlo; mientras tanto se puede escribir.
- **La voz casi siempre sale de hombre (o de mujer):** la deteccion del genero por el audio necesita ffmpeg instalado.
  Sin ffmpeg queda la deduccion por el texto, que falla bastante en ingles, y despues `ELEVENLABS_GENERO`.
- **La traduccion se escucha con la voz del celular:** no hay `ELEVENLABS_API_KEY` ni claves de Azure u OpenAI.
- **La app web no llega a la API (error de CORS):** agrega la direccion desde donde abres la app a `CORS_ORIGENES`.
- **`npm run test:surreal` borra datos:** esas pruebas crean y borran registros. Corre siempre contra un SurrealDB local
  (`surreal start --user root --pass root memory`), nunca contra el remoto.
