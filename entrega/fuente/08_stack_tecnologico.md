# 8. Stack tecnológico - TalkLate

**Fase 3 - Arquitectura de software y base de datos**

**Versión:** 1.0 (29/10/2026). Cada decisión tiene su ADR en `11_decisiones_de_arquitectura_ADR.md` con las alternativas que se compararon, y responde a un driver de `06_drivers_de_arquitectura.md`.

## Cómo escogimos el stack

Cuando empezamos, en agosto, este documento decía "por decidir" en cada línea. Lo definimos a mediados de octubre, después de que el profesor nos autorizó construir primero y justificar después, y lo escogimos con criterios bastante prácticos.

El primer criterio fue el template de interfaz. Ya habíamos comprado el template Luna, que está hecho en Expo, y eso inclinó la balanza hacia Expo y React Native. Flutter nos obligaba a aprender Dart y a dejar el template de lado, y hacer dos apps nativas (Swift y Kotlin) era demasiado para un equipo de dos personas. Además, con Expo Go podíamos probar en el celular sin compilar. Y sobre todo, era lo que ya dominábamos: los dos trabajamos en una empresa donde la mayoría de proyectos son en React y JavaScript, y llevamos años desarrollando con estas tecnologías, desde antes de usar asistentes de IA.

El segundo fue trabajar con un solo lenguaje. Con el backend en Node.js y Express escribimos todo en JavaScript y TypeScript. Python con FastAPI era tentador por el tema de IA, pero en TalkLate la IA se consume por HTTP y no se entrena, así que no justificaba sumar otro lenguaje.

El tercero fue el costo. Por eso arrancamos con SQLite (cero instalación), con Qwen local para traducir y con Whisper local para transcribir, porque nada de eso cobra por mensaje. Con el tiempo cambiamos dos de esas piezas porque la calidad pesaba más: la traducción pasó a Claude en Vertex y la voz a ElevenLabs. Aceptamos el costo por uso a cambio de límites por usuario, y todavía nos falta un tope de gasto diario. Para la versión real del proyecto calculamos un presupuesto inicial de unos 500.000 pesos para Google Cloud y 100.000 pesos para ElevenLabs. Para la presentación en la universidad nos alcanza con la capa gratuita de Google Cloud y el plan más básico de ElevenLabs (5 dólares).

La base de datos fue la decisión que más nos costó. Pasamos de SQLite a SurrealDB el 15 de octubre porque el modelo de dominio es una cadena de relaciones que SurrealDB guarda como enlaces nativos, y queríamos las combinaciones únicas en el propio esquema. Aprender SurrealDB tuvo su precio: el esquema no cargaba en la versión 2.x, la primera conexión autenticaba en cada consulta y eso sumaba unos 420 ms por mensaje hasta que usamos un token de sesión, y como no tiene consultas preparadas como en SQL tuvimos que escribir nuestra propia forma segura de pasar valores (`lit` y `rid`) y probarla contra inyección. Una semana después dudamos y evaluamos volver a PostgreSQL. Nos quedamos con SurrealDB por las razones de ADR-012 y porque la arquitectura hexagonal deja el cambio abierto si algún día hace falta. Aprenderla nos tomó unas dos semanas, apoyándonos en la IA para las dudas de SurrealQL, y fue más fácil de lo que esperábamos. Ya traíamos bases de datos relacionales y no relacionales de la universidad y del trabajo, y SurrealDB tiene servidor MCP y una interfaz gráfica muy clara (Surrealist) que hace fácil configurarla y entender lo que hay guardado.

La primera tabla resume el resultado por capa y la segunda explica cada elección junto con las alternativas que comparamos.

## Vista general

| Capa | Tecnología | ADR |
| --- | --- | --- |
| App móvil | Expo SDK 58, React Native 0.88, expo-router, NativeWind (Tailwind) | ADR-001, ADR-007 |
| Interfaz | Template Luna adaptado (tema claro y oscuro) | ADR-007 |
| Voz (entrada) | Grabación con `expo-audio` en el celular; transcripción con Whisper en el servidor (whisper.cpp o faster-whisper, API compatible con OpenAI); entonación por texto y voz | ADR-014 |
| Voz (salida) | ElevenLabs (voz regional con emoción), Azure Speech y OpenAI de respaldo; `expo-speech` como último recurso | ADR-015, ADR-019 |
| Backend | Node.js 22 y Express 4: monolito modular en arquitectura hexagonal, API REST `/api/v1` con OpenAPI | ADR-002, ADR-011, ADR-013 |
| Base de datos | SurrealDB 3.x en la nube (SurrealDB Cloud), detrás de un repositorio; SQLite solo en pruebas | ADR-012 |
| Traducción e IA | Claude Sonnet en Google Vertex AI y motor de reglas español/inglés; Qwen local (Ollama) como adaptador alternativo | ADR-004, ADR-020 |
| Autenticación | JWT de acceso (15 min) y token de refresco rotativo; contraseñas con bcrypt | ADR-006 |
| Protección de datos | Mensajes cifrados con AES-256-GCM, consentimiento, eliminar cuenta, logs sin datos personales | ADR-010 |
| Pruebas y CI | `node:test` (cobertura mínima 80 %, hoy cercana al 96 %), pruebas contra SurrealDB, TypeScript, dependency-cruiser para las capas; GitHub Actions | ADR-013 |

## Por qué cada tecnología y qué alternativas se evaluaron

| Capa | Elegida | Por qué | Alternativas evaluadas |
| --- | --- | --- | --- |
| App móvil | Expo (React Native) | Una sola base de código para iOS, Android y web; aprovecha el template Luna; se prueba en el celular con Expo Go. | Flutter (otro lenguaje, Dart, y no usa el template); nativo Swift y Kotlin (dos desarrollos para dos personas); web responsiva (micrófono y voz limitados). |
| Backend | Node.js con Express, en arquitectura hexagonal | Mismo lenguaje que la app; monolito modular suficiente para el alcance; la traducción es por turno, así que REST basta. Los puertos y adaptadores dan límites claros sin el costo de los microservicios. | Microservicios (complejidad sin necesidad); capas clásicas sin puertos; WebSocket o streaming (solo para traducción simultánea); Python FastAPI (otro lenguaje); Java Spring Boot (más pesado). |
| Base de datos | SurrealDB en la nube | El dominio es una cadena de relaciones que guarda como enlaces nativos y recorre sin JOIN; el esquema con ASSERT y UNIQUE deja las reglas del dominio en la base; es multimodelo (reportes flexibles y, a futuro, búsqueda vectorial de modismos sin otra base); gestionada en la nube, con usuarios de permisos limitados. | SQLite (archivo local, no sirve para varios usuarios ni producción); PostgreSQL (muy maduro, relaciones con JOIN); SDK oficial de SurrealDB (dependencia extra). |
| Traducción | Claude Sonnet (Vertex AI) y reglas; Qwen local como alternativa | Transcreación cultural: adapta modismos y tono por región, con ejemplos del glosario, y explica la adaptación; el adaptador está detrás del puerto, así que se puede cambiar de modelo sin tocar el dominio. | DeepL o Google Translate (literal, no explican modismos); solo Qwen local (sin costo ni datos a terceros, pero con la capacidad de un modelo de 7B); solo reglas (no escala); NLLB o Argos (no siguen instrucciones de tono). |
| Voz (entrada) | `expo-audio` + Whisper en el servidor | Expo Go no trae reconocimiento de voz nativo; grabar en el celular y transcribir en el servidor funciona igual en iOS, Android y web, y deja medir el volumen para estimar la emoción. Whisper corre local, sin costo por mensaje. | Dictado del teclado (no mide la voz ni sirve en Expo Go de forma uniforme); reconocimiento nativo (requiere un build propio de Expo); servicios de nube de pago. |
| Voz (salida) | ElevenLabs; Azure y OpenAI de respaldo | Voces con acento regional (paisa y New York) y emoción graduada por tono, rápidas (1 a 5 s por frase). VoiceStudio local se descartó por lento en CPU (ADR-016 revertida). | `expo-speech` (suena robótica, sin emoción real); solo Azure (clave y costo); solo OpenAI (costo y datos a un tercero). |
| Autenticación | JWT corto y refresco rotativo | Recomendado para apps móviles; permite cerrar sesión de verdad (revocación). | Sesiones en servidor (guardan estado); Firebase Auth o Auth0 (dependen de un tercero y sacan datos personales). |
| Datos personales | Cifrado de mensajes y logs sin PII | Cumple la Ley 1581 de 2012 sin dependencias nativas. | Cifrar toda la base (dependencia nativa; se deja al proveedor en producción). |
| Nombres del dominio | Español en el código (la base en inglés) | Trazabilidad con el modelo de dominio y las reglas de negocio. | Todo en inglés (rompe la trazabilidad). |

## Estructura del código (capas)

El backend sigue una arquitectura hexagonal (puertos y adaptadores, ADR-013):
- `backend/src/dominio`: reglas puras (validaciones, errores de negocio, análisis de idioma, tono y región, prosodia de la voz y expresión de cada tono).
- `backend/src/aplicacion`: un caso de uso por épica (cuentas, sesiones, conversaciones, traducción, voz, catálogo, reportes).
- `backend/src/puertos`: contratos `Repositorio`, `MotorTraduccion`, `Transcriptor`, `Sintetizador`, `DetectorGenero`, `Notificador`, `Cifrador`, `Hasheador` y `FirmadorTokens`.
- `backend/src/adaptadores`: HTTP (Express) de entrada; de salida SurrealDB y SQLite, Claude (Vertex y API directa), Qwen y reglas, Whisper, ElevenLabs, Azure y OpenAI, detector de género, correo y cifrado.
- `backend/src/composicion.js`: elige los adaptadores según el entorno y arma los casos de uso.
- `backend/db/surreal/schema.surql`: esquema de la base. `backend/openapi.yaml`: contrato de la API.
- `frontend/app`: pantallas (expo-router); `frontend/components/talklate`: componentes de TalkLate; `frontend/lib`: cliente de la API, reglas, grabación y voz.
- `componentes/template/native-luna/`: template original, sin cambios.
- `backend/.dependency-cruiser.cjs`: reglas de dependencia entre capas (`npm run arch:check`).

## Cómo correrlo

- Backend: `backend/` con `npm start` en `http://localhost:3000` (configuración en `backend/.env`, ver `backend/.env.example`).
- App: `frontend/` con `npm run web` o Expo Go (SDK 58).
- Arranque local: `./run-talklate.sh` (backend y Expo; con `--full` también Whisper). La traducción necesita credenciales de Google (ADC) y la voz una clave de ElevenLabs.
