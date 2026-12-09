# TalkLate

TalkLate es nuestro trabajo de grado: una aplicación móvil para conversar con alguien que habla
otro idioma sin que los modismos se pierdan en el camino. Hoy cubre un solo par, el español de
Antioquia (lo que la gente llama "hablar paisa") y el inglés de New York. Si alguien escribe
"parce, no des papaya", no queremos que llegue "buddy, don't give papaya", sino algo que un
neoyorquino diría de verdad.

## Quiénes somos

Somos Julian David Diaz Medina y Diego Alejandro Franco Atehortua. El director del trabajo de
grado es el profesor Wider Farid Sanchez Garzon, con quien nos reunimos durante todo el semestre
(las actas están en `seguimiento/records/`).

Somos estudiantes de Ingeniería de Sistemas de la Universidad Católica de Oriente (UCO), y
TalkLate es nuestro proyecto de grado final, en la modalidad de proyecto final.

La idea de TalkLate no nació de un día para otro. Le veníamos dando vueltas desde hace
años, pero el proceso formal empezó este semestre, cuando la escogimos como proyecto de grado.
Por eso el primer commit (15/08/2026) ya trae la visión armada: la idea llevaba tiempo madurando
antes de llegar al repositorio.

## Cómo llegamos hasta acá

El proyecto arrancó en agosto de 2026 con la parte de análisis: la visión (plantilla de Geoffrey
Moore), el modelo de dominio y el mapa de impacto. Buena parte del mapa de impacto la armamos en
vivo con el profesor en la sesión del 15/08, y ahí mismo nos señaló que nos faltaba modelar las
combinaciones únicas del dominio. En octubre, en la reunión presencial, el profesor nos autorizó a
"empezar a construir" y justificar después con ADR y drivers. Eso hicimos el 14/10: una prueba de
concepto con Expo, Node y SQLite para comprobar que el stack y el motor de traducción servían.

De ahí en adelante el producto cambió bastante, y las decisiones quedaron escritas en
`arquitectura/decisiones.md` (20 ADR). Algunos cambios que vale la pena contar porque explican
por qué hay documentos viejos que dicen otra cosa:

- Pasamos de SQLite a SurrealDB como base principal (ADR-012). Hubo un momento en que nos
  preguntamos si convenía más PostgreSQL; decidimos quedarnos con SurrealDB y dejar SQLite solo
  para las pruebas.
- Reorganizamos el backend en arquitectura hexagonal (ADR-013) el 22 y 23 de octubre, después de
  una revisión crítica del código.
- La voz pasó por varios intentos. Primero voz del celular, luego Azure u OpenAI, luego
  VoiceStudio con IndexTTS 2 corriendo en una Mac. Este último lo revertimos porque tardaba unos
  30 segundos por frase al no usar la GPU de Apple, y terminamos en ElevenLabs (ADR-019).
- La traducción empezó con Qwen local en Ollama y Claude de respaldo (ADR-004). El 12/11
  invertimos el orden: Claude Sonnet en Google Vertex AI es el motor principal y Qwen queda como
  adaptador disponible: los dos motores siguen abiertos detrás del mismo puerto (ADR-020).
- La región de inglés era Miami hasta el 05/11, cuando la cambiamos a New York.
  Elegimos Antioquia porque somos de aquí: conocemos sus expresiones y podemos juzgar si
  una traducción suena natural. Del otro lado escogimos el inglés de New York, porque es un
  acento muy marcado y con jerga propia, y eso pone a prueba de verdad la parte cultural.

## Estado real del proyecto

Lo que funciona hoy, en local y en el CI:

- Registro e inicio de sesión, crear una conversación eligiendo idioma y región, escribir o
  hablar un mensaje y recibir la traducción con su tono y una nota cultural cuando hay modismos.
- Entrada por voz (se graba en el celular y Whisper la transcribe en el servidor) y salida con
  voz de ElevenLabs que intenta respetar la emoción y el género de quien habla.
- Historial de conversaciones, reportes de traducciones malas y de problemas de la app, y una
  vista de administración para el catálogo de idiomas y regiones.
- Pruebas automáticas: 78 unitarias, 29 de integración y 4 de punta a punta, con 96.5 % de
  cobertura de líneas en el backend. Trivy en cada pull request.
- Pruebas con usuarios: la mostramos a estudiantes de idiomas de la universidad. Les gustó y
  el feedback fue positivo; nos dijeron que serviría en varios países para que personas que no
  son técnicas logren traducciones más exactas.

Lo que todavía no está, o no está probado:

- No hay despliegue en producción (la fase F10 sigue bloqueada). Todo corre en local.
- La app la probamos siempre en el celular con Expo Go, pero a mano: no hay pruebas
  automáticas corriendo en un celular.
- Los tiempos con el motor de producción (Claude en Vertex) los medimos a mano varias veces,
  pero no hay una medición formal registrada ni prueba de carga. La línea base
  que existe (14 de 15 modismos) es del motor de reglas y no sirve como evidencia.
- El glosario cultural tiene 196 entradas y ninguna está validada por hablantes nativos. Lo mismo
  aplica al dataset de 1500 pares Paisa/NYC en `datasets/`.
- Si Claude falla, el respaldo es parcial: el motor de reglas solo traduce los modismos que
  conoce y en lo demás devuelve un error.
- El texto de los mensajes sale a Google Cloud y a ElevenLabs. Está en la política de datos, pero
  la app todavía no le avisa al usuario, y no hay tope de gasto diario.

El estado por fases está en `.softverse/estado_fases.json` (F0 a F8 completadas, F9 en curso,
F10 bloqueada). La versión entregada en noviembre está en `main` con la etiqueta `v1.0.0-rc1`.

## Probar la aplicación

Para arrancar todo en local usamos `./run-talklate.sh`, que levanta el backend y Expo (con
`--full` también intenta levantar Whisper). Si se prefiere a mano:

```bash
# Terminal 1: API (Node 22.5 o superior)
cd backend && npm install && npm start

# Terminal 2: app (navegador, o escanea el QR con Expo Go)
cd frontend && npm install --legacy-peer-deps && npm run web
```

Usuario administrador de prueba (solo desarrollo): `dafa123.daf@gmail.com` / `Admin123!`. En
producción (`NODE_ENV=production`) el servidor exige `ADMIN_PASSWORD`. La traducción necesita
credenciales de Google para usar Claude Sonnet en Vertex AI (ver `backend/README.md`); sin ellas
solo responde el motor de reglas. La voz usa ElevenLabs y, si no hay clave, la voz del celular.

## Estructura del repositorio

La documentación para entregar está en `entrega/`. Las demás carpetas son las de trabajo, que son
las que editamos y de donde sale la entrega.

| Ruta | Contenido |
| --- | --- |
| `calidad/` | Pirámide de pruebas (unitarias, integración y punta a punta) y seguridad con Trivy, ver `calidad/README.md` |
| `e2e/` | Pruebas de punta a punta de la app web con Playwright |
| `entrega/` | **Documentación para entregar**, numerada en orden de lectura (visión, requisitos, drivers, arquitectura, ADR, datos, sprints), ver `entrega/README.md` |
| `contexto.md` | Visión de producto (F1) |
| `requerimientos/` | Mapa de impacto y requerimientos funcionales (F2) |
| `arquitectura/` | Stack técnico y modelo de datos (F3) |
| `componentes/` | Especificación de vistas y UI (F4/F5) |
| `convenciones/` | Convenciones institucionales heredadas (F0) |
| `seguimiento/` | Actas con el mentor, bitácora, marco metodológico, Excel fuente (Mapa de Impacto), matrices y estado de artefactos |
| `backend/` | API de TalkLate (Node + Express + SurrealDB), ver `backend/README.md` |
| `frontend/` | App móvil (Expo / React Native) adaptada del template Luna, ver `frontend/README.md` |
| `datasets/` | Dataset de transcreación Paisa / New York (1500 pares) y su script de validación |
| `softverse-mcp/` | Servidor MCP que lleva el estado de las fases |

## Cómo trabajamos

Desde el issue #1 seguimos `convenciones/git-versionamiento.md`: primero el issue, luego una rama
`feature/{issue}-...` desde `develop`, commits convencionales con `(#N)` y un pull request a
`develop` con `Closes #N` que revisa el otro integrante, con el CI en verde. Lo que hicimos antes
de ese issue (el descubrimiento y la prueba de concepto) lo subimos directo a `develop`, y lo
dejamos dicho en `seguimiento/marco_metodologico.md`.

Para coordinarnos entre los dos, y entre las sesiones de IA que usa cada uno, llevamos
`seguimiento/bitacora.md`: cada sesión la lee al empezar y agrega una entrada al terminar.

La organización por fases (F0 a F10) viene del framework SoftVerse, que adaptamos de un proyecto
anterior (vetCare) junto con el catálogo de convenciones de `convenciones/`. Ver `AGENTS.md`.

## Uso de IA en el proyecto

No queremos esconder esto. Usamos IA en dos lugares distintos y conviene separarlos.

**Dentro del producto.** La traducción la hace un modelo de lenguaje (Claude Sonnet en Google
Vertex AI, ADR-020), la voz de entrada la transcribe Whisper y la de salida la genera ElevenLabs
(ADR-019). Esa es justamente la apuesta del proyecto: un traductor literal no entiende "dar
papaya".

**Durante el desarrollo.** Usamos Claude Code, un asistente de programación, como apoyo. En el
historial de git sus aportes aparecen con el autor o coautor "Claude" (38 de los 92 commits tienen
a "Claude" como autor al momento de escribir esto, sin contar las coautorías). Lo usamos sobre todo para:

- pasar los artefactos de análisis de Excel a Markdown y redactar borradores de documentos;
- construir la prueba de concepto del 14/10 (el andamiaje inicial del backend y del frontend);
- refactors grandes, como el paso a arquitectura hexagonal;
- revisar la coherencia entre documentos y código, y regenerar los Word y PDF de la entrega.

Cómo lo controlamos: las decisiones de producto, alcance y prioridad las tomamos nosotros y
varias salieron de las reuniones con el profesor (por ejemplo priorizar por valor y no por
dependencia, o los sprints de un mes). Cada cambio entra por pull request y lo revisa el otro
integrante, el CI corre las pruebas y Trivy, y la bitácora deja registro de qué hizo cada sesión.
El profesor nos pidió en la reunión del 15/10 ser muy cuidadosos con esa revisión humana y poder
explicar cada parte; esa es la regla que nos pusimos.

En el día a día la IA funcionaba como un compañero que propone: nos daba recomendaciones y
borradores, y nosotros decidíamos qué se quedaba. Casi nunca entraba algo tal cual; lo
adaptábamos a lo que ya habíamos decidido, lo corregíamos o lo descartábamos. Para revisar,
cada uno corría la app en el celular con Expo y las pruebas automáticas antes de abrir el pull
request. Dos ejemplos de cosas que tuvimos que corregir: el motor de reglas entregaba
traducciones palabra por palabra ("eat go") con total confianza y decidimos que mejor fallara
con un mensaje claro (ADR-020), y la voz siempre salía de hombre porque el género se perdía
antes de llegar al sintetizador (ADR-019).

Lo que hicimos nosotros: el mapa de impacto (lo armamos en vivo con el profesor),
el modelo de dominio enriquecido y el anémico, la visión, las decisiones de arquitectura (ADR) y
los drivers, y una parte del código. En algunos de esos documentos la IA nos ayudó después a
pasarlos a Markdown y darles formato, pero el contenido y las decisiones salieron de nosotros.

La declaración formal está en `seguimiento/marco_metodologico.md`, sección 7.
