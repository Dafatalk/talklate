# TalkLate

TalkLate es nuestro trabajo de grado: una aplicacion movil para conversar con alguien que habla
otro idioma sin que los modismos se pierdan en el camino. Hoy cubre un solo par, el espanol de
Antioquia (lo que la gente llama "hablar paisa") y el ingles de New York. Si alguien escribe
"parce, no des papaya", no queremos que llegue "buddy, don't give papaya", sino algo que un
neoyorquino diria de verdad.

## Quienes somos

Somos Julian David Diaz Medina y Diego Alejandro Franco Atehortua. El director del trabajo de
grado es el profesor Wider Farid Sanchez Garzon, con quien nos reunimos durante todo el semestre
(las actas estan en `seguimiento/records/`).

Somos estudiantes de Ingenieria de Sistemas de la Universidad Catolica de Oriente (UCO), y
TalkLate es nuestro proyecto de grado final, en la modalidad de proyecto final.

La idea de TalkLate no nacio de un dia para otro. Le veniamos dando vueltas desde hace
anos, pero el proceso formal empezo este semestre, cuando la escogimos como proyecto de grado.
Por eso el primer commit (15/08/2026) ya trae la vision armada: la idea llevaba tiempo madurando
antes de llegar al repositorio.

## Como llegamos hasta aca

El proyecto arranco en agosto de 2026 con la parte de analisis: la vision (plantilla de Geoffrey
Moore), el modelo de dominio y el mapa de impacto. Buena parte del mapa de impacto la armamos en
vivo con el profesor en la sesion del 15/08, y ahi mismo nos senalo que nos faltaba modelar las
combinaciones unicas del dominio. En octubre, en la reunion presencial, el profesor nos autorizo a
"empezar a construir" y justificar despues con ADR y drivers. Eso hicimos el 14/10: una prueba de
concepto con Expo, Node y SQLite para comprobar que el stack y el motor de traduccion servian.

De ahi en adelante el producto cambio bastante, y las decisiones quedaron escritas en
`arquitectura/decisiones.md` (20 ADR). Algunos cambios que vale la pena contar porque explican
por que hay documentos viejos que dicen otra cosa:

- Pasamos de SQLite a SurrealDB como base principal (ADR-012). Hubo un momento en que nos
  preguntamos si convenia mas PostgreSQL; decidimos quedarnos con SurrealDB y dejar SQLite solo
  para las pruebas.
- Reorganizamos el backend en arquitectura hexagonal (ADR-013) el 22 y 23 de octubre, despues de
  una revision critica del codigo.
- La voz paso por varios intentos. Primero voz del celular, luego Azure u OpenAI, luego
  VoiceStudio con IndexTTS 2 corriendo en una Mac. Este ultimo lo revertimos porque tardaba unos
  30 segundos por frase al no usar la GPU de Apple, y terminamos en ElevenLabs (ADR-019).
- La traduccion empezo con Qwen local en Ollama y Claude de respaldo (ADR-004). El 12/11
  invertimos el orden: Claude Sonnet en Google Vertex AI es el motor principal y Qwen queda como
  adaptador disponible: los dos motores siguen abiertos detras del mismo puerto (ADR-020).
- La region de ingles era Miami hasta el 05/11, cuando la cambiamos a New York.
  Elegimos Antioquia porque somos de aqui: conocemos sus expresiones y podemos juzgar si
  una traduccion suena natural. Del otro lado escogimos el ingles de New York, porque es un
  acento muy marcado y con jerga propia, y eso pone a prueba de verdad la parte cultural.

## Estado real del proyecto

Lo que funciona hoy, en local y en el CI:

- Registro e inicio de sesion, crear una conversacion eligiendo idioma y region, escribir o
  hablar un mensaje y recibir la traduccion con su tono y una nota cultural cuando hay modismos.
- Entrada por voz (se graba en el celular y Whisper la transcribe en el servidor) y salida con
  voz de ElevenLabs que intenta respetar la emocion y el genero de quien habla.
- Historial de conversaciones, reportes de traducciones malas y de problemas de la app, y una
  vista de administracion para el catalogo de idiomas y regiones.
- Pruebas automaticas: 78 unitarias, 29 de integracion y 4 de punta a punta, con 96.5 % de
  cobertura de lineas en el backend. Trivy en cada pull request.
- Pruebas con usuarios: la mostramos a estudiantes de idiomas de la universidad. Les gusto y
  el feedback fue positivo; nos dijeron que serviria en varios paises para que personas que no
  son tecnicas logren traducciones mas exactas.

Lo que todavia no esta, o no esta probado:

- No hay despliegue en produccion (la fase F10 sigue bloqueada). Todo corre en local.
- La app la probamos siempre en el celular con Expo Go, pero a mano: no hay pruebas
  automaticas corriendo en un celular.
- Los tiempos con el motor de produccion (Claude en Vertex) los medimos a mano varias veces,
  pero no hay una medicion formal registrada ni prueba de carga. La linea base
  que existe (14 de 15 modismos) es del motor de reglas y no sirve como evidencia.
- El glosario cultural tiene 196 entradas y ninguna esta validada por hablantes nativos. Lo mismo
  aplica al dataset de 1500 pares Paisa/NYC en `datasets/`.
- Si Claude falla, el respaldo es parcial: el motor de reglas solo traduce los modismos que
  conoce y en lo demas devuelve un error.
- El texto de los mensajes sale a Google Cloud y a ElevenLabs. Esta en la politica de datos, pero
  la app todavia no le avisa al usuario, y no hay tope de gasto diario.

El estado por fases esta en `.softverse/estado_fases.json` (F0 a F8 completadas, F9 en curso,
F10 bloqueada). La version entregada en noviembre esta en `main` con la etiqueta `v1.0.0-rc1`.

## Probar la aplicacion

Para arrancar todo en local usamos `./run-talklate.sh`, que levanta el backend y Expo (con
`--full` tambien intenta levantar Whisper). Si se prefiere a mano:

```bash
# Terminal 1: API (Node 22.5 o superior)
cd backend && npm install && npm start

# Terminal 2: app (navegador, o escanea el QR con Expo Go)
cd frontend && npm install --legacy-peer-deps && npm run web
```

Usuario administrador de prueba (solo desarrollo): `dafa123.daf@gmail.com` / `Admin123!`. En
produccion (`NODE_ENV=production`) el servidor exige `ADMIN_PASSWORD`. La traduccion necesita
credenciales de Google para usar Claude Sonnet en Vertex AI (ver `backend/README.md`); sin ellas
solo responde el motor de reglas. La voz usa ElevenLabs y, si no hay clave, la voz del celular.

## Estructura del repositorio

La documentacion para entregar esta en `entrega/`. Las demas carpetas son las de trabajo, que son
las que editamos y de donde sale la entrega.

| Ruta | Contenido |
| --- | --- |
| `calidad/` | Piramide de pruebas (unitarias, integracion y punta a punta) y seguridad con Trivy, ver `calidad/README.md` |
| `e2e/` | Pruebas de punta a punta de la app web con Playwright |
| `entrega/` | **Documentacion para entregar**, numerada en orden de lectura (vision, requisitos, drivers, arquitectura, ADR, datos, sprints), ver `entrega/README.md` |
| `contexto.md` | Vision de producto (F1) |
| `requerimientos/` | Mapa de impacto y requerimientos funcionales (F2) |
| `arquitectura/` | Stack tecnico y modelo de datos (F3) |
| `componentes/` | Especificacion de vistas y UI (F4/F5) |
| `convenciones/` | Convenciones institucionales heredadas (F0) |
| `seguimiento/` | Actas con el mentor, bitacora, marco metodologico, Excel fuente (Mapa de Impacto), matrices y estado de artefactos |
| `backend/` | API de TalkLate (Node + Express + SurrealDB), ver `backend/README.md` |
| `frontend/` | App movil (Expo / React Native) adaptada del template Luna, ver `frontend/README.md` |
| `datasets/` | Dataset de transcreacion Paisa / New York (1500 pares) y su script de validacion |
| `softverse-mcp/` | Servidor MCP que lleva el estado de las fases |

## Como trabajamos

Desde el issue #1 seguimos `convenciones/git-versionamiento.md`: primero el issue, luego una rama
`feature/{issue}-...` desde `develop`, commits convencionales con `(#N)` y un pull request a
`develop` con `Closes #N` que revisa el otro integrante, con el CI en verde. Lo que hicimos antes
de ese issue (el descubrimiento y la prueba de concepto) lo subimos directo a `develop`, y lo
dejamos dicho en `seguimiento/marco_metodologico.md`.

Para coordinarnos entre los dos, y entre las sesiones de IA que usa cada uno, llevamos
`seguimiento/bitacora.md`: cada sesion la lee al empezar y agrega una entrada al terminar.

La organizacion por fases (F0 a F10) viene del framework SoftVerse, que adaptamos de un proyecto
anterior (vetCare) junto con el catalogo de convenciones de `convenciones/`. Ver `AGENTS.md`.

## Uso de IA en el proyecto

No queremos esconder esto. Usamos IA en dos lugares distintos y conviene separarlos.

**Dentro del producto.** La traduccion la hace un modelo de lenguaje (Claude Sonnet en Google
Vertex AI, ADR-020), la voz de entrada la transcribe Whisper y la de salida la genera ElevenLabs
(ADR-019). Esa es justamente la apuesta del proyecto: un traductor literal no entiende "dar
papaya".

**Durante el desarrollo.** Usamos Claude Code, un asistente de programacion, como apoyo. En el
historial de git sus aportes aparecen con el autor o coautor "Claude" (38 de los 92 commits tienen
a "Claude" como autor al momento de escribir esto, sin contar las coautorias). Lo usamos sobre todo para:

- pasar los artefactos de analisis de Excel a Markdown y redactar borradores de documentos;
- construir la prueba de concepto del 14/10 (el andamiaje inicial del backend y del frontend);
- refactors grandes, como el paso a arquitectura hexagonal;
- revisar la coherencia entre documentos y codigo, y regenerar los Word y PDF de la entrega.

Como lo controlamos: las decisiones de producto, alcance y prioridad las tomamos nosotros y
varias salieron de las reuniones con el profesor (por ejemplo priorizar por valor y no por
dependencia, o los sprints de un mes). Cada cambio entra por pull request y lo revisa el otro
integrante, el CI corre las pruebas y Trivy, y la bitacora deja registro de que hizo cada sesion.
El profesor nos pidio en la reunion del 15/10 ser muy cuidadosos con esa revision humana y poder
explicar cada parte; esa es la regla que nos pusimos.

En el dia a dia la IA funcionaba como un companero que propone: nos daba recomendaciones y
borradores, y nosotros decidiamos que se quedaba. Casi nunca entraba algo tal cual; lo
adaptabamos a lo que ya habiamos decidido, lo corregiamos o lo descartabamos. Para revisar,
cada uno corria la app en el celular con Expo y las pruebas automaticas antes de abrir el pull
request. Dos ejemplos de cosas que tuvimos que corregir: el motor de reglas entregaba
traducciones palabra por palabra ("eat go") con total confianza y decidimos que mejor fallara
con un mensaje claro (ADR-020), y la voz siempre salia de hombre porque el genero se perdia
antes de llegar al sintetizador (ADR-019).

Lo que hicimos nosotros: el mapa de impacto (lo armamos en vivo con el profesor),
el modelo de dominio enriquecido y el anemico, la vision, las decisiones de arquitectura (ADR) y
los drivers, y una parte del codigo. En algunos de esos documentos la IA nos ayudo despues a
pasarlos a Markdown y darles formato, pero el contenido y las decisiones salieron de nosotros.

La declaracion formal esta en `seguimiento/marco_metodologico.md`, seccion 7.
