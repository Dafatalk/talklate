# Bitácora del equipo

Aquí anotamos qué hicimos cada día que trabajamos en TalkLate, qué decidimos y qué quedó
pendiente. Las entradas nuevas van arriba. Si algo necesita más detalle, enlazamos el documento en
vez de copiarlo. Cuando una sesión la hicimos con Claude Code lo dejamos dicho al lado del nombre.

---

## 04/12/2026, equipo (con Claude Code)

El profesor nos dijo que la documentación se veía muy hecha por IA. Reescribimos con nuestra voz
el README, el contexto, los textos de `entrega/fuente/` con sus copias en las carpetas de trabajo
y los documentos de `seguimiento/` (menos las actas de `records/`, que se quedan como están).
Recortamos la guía técnica y el manual de entendimiento para que queden como notas de estudio y no
repitan lo que ya está en la entrega. También corregimos está bitácora: el cambio de voz del
05/11 fue de ADR-016 a ADR-019.

Pendiente: el ajuste de las combinaciones únicas que pidió el profesor el 02/12.

## 19/11/2026, Diego (con Claude Code): organizar el repositorio

Integramos las ramas de documentación que estaban sueltas (manual, presentación de sustentación,
marco metodológico 1.1 y la corrección de las imágenes de la pirámide y de la arquitectura) y
regeneramos los Word y PDF. Pusimos al día el estado de fases (F7 y F8 completadas, F9 en curso),
los criterios de aceptación de HU0001 y HU0004 y una sección "Estado de avance" en el plan de
liberaciones.

En GitHub cerramos los issues de las historias que ya estaban demostradas con pruebas y los de
infraestructura ya integrados, corregimos las etiquetas de sprint de HU0018 y HU0025 y creamos
`main` con la etiqueta `v1.0.0-rc1`. HU0001 y HU0004 quedaron abiertas hasta cerrar la prueba de
voz en el celular.

## 19/11/2026, Diego (con Claude Code)

El profesor Farid nos preguntó el 16/11 si el trabajo metodológico estaba listo y nos dijo que la
exposición debía parecerse a la de prácticas. Subimos `marco_metodologico.md` a la versión 1.1 (ya
no es borrador; incluye F9 y F10, la pirámide de pruebas, Trivy, OWASP, los 20 ADR y el motor de
producción con Claude en Vertex y ElevenLabs).

Armamos la presentación de sustentación (`entrega/presentacion/TalkLate_sustentacion.pptx` y su
PDF): 15 diapositivas sobre la plantilla de la UCO, con notas en cada una y capturas reales de la
app. Nos falta poner el programa académico en la portada y revisar que los objetivos coincidan con
los del anteproyecto.

Corregimos dos imágenes de los Word y PDF: la pirámide seguía con las cifras viejas (51, 18 y
96.6 %) y la arquitectura hexagonal salía cortada porque `render.js` recortaba con medidas fijas.

## 12/11/2026 (3), Diego (con Claude Code)

Integramos el PR 54 en `develop` con el CI en verde (backend, backend-surreal, frontend, e2e-web y
trivy). Escribimos `seguimiento/manual_de_entendimiento_talklate.md` y dejamos en
`requerimientos/req.md` los 11 requisitos no funcionales (antes eran 9). Nos dimos cuenta de que
los criterios de HU0001 y HU0004 todavía hablaban de dictado y de la voz del dispositivo, cuando
ya usamos grabación con Whisper y voz de ElevenLabs.

## 12/11/2026 (2), Diego (con Claude Code): integración del PR 53 de Julian y reescaneo

El PR 53 de Julian trajo la traducción con Claude Sonnet en Google Vertex AI (`vertex.js`, con
credenciales ADC), un prompt de transcreación cultural con ejemplos del glosario, un motor de
reglas que falla cuando no encuentra modismos conocidos, la pantalla de inicio con la lista de
conversaciones, búsqueda, tarjetas con menú y efecto glass, el reporte de problemas (backend, app
y vista de administrador), el audio cacheado al volver a escuchar y un script de arranque sin
Ollama.

Lo verificamos completo: 73 unitarias del backend y 102 en total con cobertura (96.5 % de líneas),
E2E de la API 2/2, `arch:check` limpio, frontend 5/5 y tipos, Playwright 2/2 y Trivy sin
vulnerabilidades, secretos ni configuraciones inseguras, con la base de datos de Trivy del mismo
día.

Le hicimos varios ajustes. Playwright ahora abre "Nueva conversación" con el botón + porque la
pantalla inicial es la lista. `POST /problemas` quedó con un límite de 10 por hora por usuario.
`nota_cultural` y `region_origen` del modelo solo se aceptan como texto de largo acotado. Qwen
tiene `num_predict` y Vertex un tiempo límite de 30 s sin reintentos del SDK. El OpenAPI incluye
`/problemas` y `/admin/problemas`, y en producción el servidor exige `ADMIN_PASSWORD`.

En la entrega agregamos ADR-019 y ADR-020 y actualizamos los 11 documentos que todavía decían
VoiceStudio o Qwen como motor principal, la política de datos y la matriz (Google Cloud,
ElevenLabs, género de la voz y problemas). Trivy quedó con historial de escaneos y OWASP v1.1 como
documento 20. Sacamos la entrega 1.2 con los Word y PDF regenerados, y los diagramas de Archify
quedaron al día (Claude en Vertex, ElevenLabs, 9 puertos, secuencia de voz y modelo de datos).

Pendiente: medir calidad y tiempo con el motor de producción, validar el glosario con nativos,
avisar en la app que el texto sale a terceros, poner un tope de gasto, generar el SBOM, unificar
el modelo por defecto (`claude-sonnet-4-6` en Vertex y `claude-sonnet-5-5` en la API directa) y
sacar del código el identificador del proyecto de Google y el correo personal.

## 12/11/2026, Diego (con Claude Code)

Escribimos `seguimiento/guia_tecnica_para_exponer.md` para tener todo el proyecto explicado desde
cero en un solo lugar. Actualizamos los diagramas de Archify (los cuatro pasan validate, deliver,
check y browser-check): la arquitectura general y la hexagonal ya muestran ElevenLabs, Claude, la
detección de género por pitch y 9 puertos, y agregamos la secuencia de un mensaje de voz
(`entrega/diagramas/secuencia_voz.html`) y el modelo de datos (`entrega/diagramas/modelo_datos.html`).

Encontramos tres cosas sin corregir: el género que se infiere de la voz se guarda por mensaje y no
estaba en la matriz de sensibilidad, `tech_stack.md` decía Expo SDK 57 y React Native 0.86 (ya
eran 58 y 0.88), y la visión decía que francés y portugués existían inactivos, cuando en el código
solo hay español e inglés.

## 11/11/2026, Diego (con Claude Code)

El profesor preguntó si habíamos aplicado el OWASP LLM Top 10 (edición 2026) y no lo teníamos en
ningún lado. Revisamos el código contra los 10 riesgos y lo dejamos en
`calidad/owasp_llm_top10.md`: 2 cubiertos (LLM03 y LLM08), 1 que no aplica (LLM09) y 7 parciales.
Las brechas de bajo esfuerzo eran el tipo y el largo de `nota_cultural` y `region_origen`,
delimitar el texto del usuario en el prompt, `num_predict` en Qwen y agregar ElevenLabs a la
política de datos.

Hicimos también `seguimiento/guia_documentacion_equipo.md` (qué documentación tenemos, qué
promete, en qué orden leerla y dónde nos pueden cuestionar). Quedaron anotadas varias
contradicciones: 11 de los 19 documentos de la entrega aún hablaban de VoiceStudio y ADR-019 no
estaba en `entrega/fuente/11`; las cifras decían 51 pruebas unitarias y ya eran 68;
`.softverse/estado_fases.json` no reflejaba lo construido; el glosario tenía 0 de 196 entradas
validadas por nativos, y el administrador por defecto usaba `Admin123!`.

## 05/11/2026 (3), Diego (con Claude Code)

Ordenamos las pruebas en una pirámide (ADR-017): 46 unitarias del backend y 5 del frontend, 18 de
integración contra SQLite y SurrealDB, 2 E2E de la API con el servidor real y 2 E2E de la app web
con Playwright. Cobertura del backend: 96.6 %. El CI tiene un paso por nivel y un job `e2e-web`.

bcrypt y jsonwebtoken pasaron detrás de los puertos `Hasheador` y `FirmadorTokens` (8 puertos en
ese momento), así que `npm run arch:check` quedó sin violaciones y ahora corre en el CI.

Montamos Trivy (ADR-018) en `.github/workflows/seguridad.yml` para cada PR, cada push y cada lunes.
Usamos el binario v0.69.3 con checksum en vez de trivy-action, que fue comprometida en marzo de
2026. Corregimos 1 HIGH del backend (express/body-parser) y 1 CRITICAL y 50 HIGH del frontend con
`overrides`, y dejamos documentada la excepción de `decode-uri-component` (vence el 28/02/2027).
De ahí salió el RNF-011.

El icono para cambiar entre burbuja y chat ya tiene nombre accesible ("Cambiar a chat" / "Cambiar
a voz"). Creamos la carpeta `calidad/` y los documentos 18 y 19 de la entrega (versión 1.1).
Revisamos el PR #42 de Julian (`run-talklate.sh`) y le dejamos dos sugerencias menores.

Integramos la rama `feature/glosario-cultural` de Julian: el glosario paisa / New York entra en el
prompt de Qwen y de Claude, y la región de ejemplo pasó de Miami a New York. Con sus cambios (Expo
SDK 58, la nueva pantalla de Nueva conversación con selectores desplegables y ElevenLabs) corrimos
toda la pirámide: 63 unitarias del backend, 81 con cobertura (96.3 %), 2 E2E de la API,
`arch:check` limpio, 5 pruebas del frontend con tipos y Trivy limpio. Adaptamos la prueba de
Playwright a los selectores desplegables y a New York.

## 05/11/2026 (2), Julian (con Claude Code)

Revertimos VoiceStudio y pasamos a ElevenLabs (de ADR-016 a ADR-019). IndexTTS 2 no usa la GPU de
Apple, solo CPU, y tardaba unos 30 s por frase, que no sirve en una conversación en vivo. Borramos
su adaptador, su guía y su configuración.

El adaptador nuevo es `sintesis/elevenlabs.js` (REST con `fetch`, modelo
`eleven_multilingual_v2`). La voz sale natural, con emoción (`voice_settings`) y acento regional:
paisa (es-CO) y New York (en-US), cada una con voz de hombre y de mujer, en 1 a 5 s. Se configura
en `.env` con `ELEVENLABS_API_KEY`, `ELEVENLABS_VOZ_PAISA_HOMBRE/MUJER`,
`ELEVENLABS_VOZ_NY_HOMBRE/MUJER`, `ELEVENLABS_GENERO` y `VOZ_MOTOR=elevenlabs`.

El género lo infiere el modelo de traducción y con eso se elige la voz de cada mensaje.
Encontramos por qué siempre salía voz de hombre: el servicio de traducción descartaba el campo
`genero`. La emoción y la velocidad ya se detectaban (LLM y prosodia) y ahora también llegan a
ElevenLabs. Tests 43/43.

Pendiente: la detección de género por texto es floja en inglés (evaluar el pitch del audio o
guardar el género por mensaje), y las voces de la Voice Library solo se pueden usar por API con
plan pago.

## 05/11/2026, Julian (con Claude Code)

Hicimos `run-talklate.sh` en la raíz: levanta el backend (`:3000`) y el frontend de Expo en LAN
(`:8081`) con un solo comando, instala dependencias si faltan (el frontend con
`--legacy-peer-deps`) y muestra el estado de Ollama, Whisper y VoiceStudio. Con `--full` intenta
levantar Ollama y Whisper. `Ctrl+C` detiene backend y frontend; los servicios de IA quedan aparte.
Lo probamos: `/health` responde con SurrealDB y Expo arranca en unos 10 s sin `--full`.

Decidimos un `.sh` sin dependencias en vez de un `package.json` en la raíz con `concurrently`, para
no tener `node_modules` en la raíz.

Pendiente: para traducir con Qwen hay que correr con `--full` o dejar `ollama serve` aparte. Issue
#41, PR a `develop`.

## 29/10/2026 (2), Diego: carpeta de entrega

Juntamos toda la documentación de la entrega en `entrega/`, numerada en orden de lectura (de 01
visión a 17 política de datos) y con índice en `entrega/README.md`. Los documentos ya incluyen la
voz (Whisper, prosodia, voz con emoción con VoiceStudio, Azure u OpenAI, ADR-014 a ADR-016 y
RNF-010). Quitamos las notas internas de trabajo y dejamos los textos sin tildes.

Actualizamos los draw.io de contexto, contenedores y despliegue con Whisper y VoiceStudio. En
Archify pusimos la voz en el diagrama hexagonal que había subido Julian
(`.archify/architecture-talklate-hexagonal-20261022-203500/`): 6 puertos (se suman Transcriptor y
Sintetizador), los adaptadores de transcripción y síntesis, Whisper, VoiceStudio y Azure/OpenAI,
citando el código de develop (135d4d4). Agregamos una vista general con el flujo de voz
(`.archify/architecture-talklate-voz-20261029-180000/`). Las dos pasan `finalize` y están copiadas
en `entrega/diagramas/`.

`npm run arch:check` marcó dos dependencias de librerías en la capa de aplicación (bcryptjs en
`cuentas.js` y jsonwebtoken en `sesiones.js`) que hay que mover detrás de un puerto; el CI todavía
no corría ese chequeo. Regeneramos `backend/package-lock.json` porque le faltaba dependency-cruiser
y `npm ci` fallaba en el CI.

Las carpetas de trabajo (`requerimientos/`, `arquitectura/`) siguen siendo las que editamos;
`entrega/` es la versión para entregar. La entrega ya no va en Markdown: hay un PDF completo
(`entrega/TalkLate_Documento_Completo.pdf`, 84 páginas con portada e índice) y los 17 documentos
por separado en `entrega/documentos/` en Word y PDF, con tablas con formato y diagramas como
figuras numeradas. Los textos están en `entrega/fuente/` y se regeneran con
`entrega/fuente/herramientas/`.

## 29/10/2026, Diego: VoiceStudio como voz local con emoción

Agregamos VoiceStudio como primer motor de voz (ADR-016). Con IndexTTS 2 la emoción se manda como
vector (enojo, alegría, tristeza...) y corre local y gratis en la Mac M5. Si VoiceStudio falla se
usa Azure u OpenAI cuando hay claves y, si no, la voz del celular. La guía para montarlo y medirlo
quedó en `backend/VOICESTUDIO_MAC.md` y la medición se corre con `npm run medir:voz`.

Pendiente: medir en la Mac y confirmar el id del motor y los campos de la API (sección 7 de la
guía).

## 26/10/2026, Diego: voz natural con emoción y flujo de la burbuja

La traducción ya no suena robótica si se configura Azure Speech (`AZURE_SPEECH_KEY`,
`AZURE_SPEECH_REGION`) o una API de voz compatible con OpenAI (`VOZ_URL`, `VOZ_API_KEY`), y se
nota el enojo, la alegría o la preocupación (ADR-015). Sin clave se sigue usando la voz del
celular.

Toda conversación abre ahora en la burbuja. Al tocarla escucha (salen ondas), cuando la persona
deja de hablar unos 1.5 s traduce sola (la burbuja gira), suena la traducción y vuelve a quedar
lista. El chat sigue a un toque en la cabecera.

## 23/10/2026 (3), Diego: voz con burbuja animada y mapa de impacto por valor

El botón de hablar ya graba en Expo Go con `expo-audio` y el servidor transcribe con Whisper
(ADR-014). Para probarlo hay que correr `npm install` en `frontend/`, levantar un Whisper local y
poner `TRANSCRIPCION_URL` en `backend/.env`. La entonación se detecta por las palabras y por la
voz, y la traducción se escucha con ese mismo tono y ritmo. Con el icono de arriba se cambia entre
la burbuja animada y el chat.

El mapa de impacto quedó ordenado de mayor a menor valor, igual que los sprints, como pidió el
profesor. Los IDs de las historias no cambiaron.

## 23/10/2026 (2), Diego (con Claude Code): nos quedamos con SurrealDB

Decidimos mantener SurrealDB y no migrar a PostgreSQL. Las razones: los enlaces nativos siguen la
cadena conversación, mensajes, traducciones y reportes tal como está en el dominio; las reglas del
dominio quedan en el esquema (UNIQUE, ASSERT); trae herramientas que nos facilitan el trabajo
(servidor MCP y la interfaz Surrealist); su capa gestionada nos sale más barata, y para nuestro
volumen el rendimiento de las dos es equivalente. El riesgo de usar una tecnología más joven lo
controla la arquitectura hexagonal. Todo esto quedó en ADR-012.

Marcamos ADR-012 como cerrado y actualizamos `revision_recomendaciones.md`, `arquitectura.md`,
`tech_stack.md` y `validar_en_reunion.md`. Ya no hace falta la opinión de Julian sobre PostgreSQL
que pedimos en la entrada anterior.

Pendiente: que Julian confirme que el usuario de base del backend solo tenga permisos sobre
`talklate/app`, revisar índices en las consultas de SurrealDB que recorren enlaces, la medición con
Qwen, el tiempo de espera de Qwen, la gestión de claves y el despliegue.

## 23/10/2026, Diego (con Claude Code): arquitectura hexagonal

Quedó fusionado en `develop` con el PR #34.

Revisamos el commit de Julian del 22/10 (documento maestro, C4 nivel 3, diagramas y bitácora) y
coincide con el código; solo actualizamos las rutas a la estructura nueva.

Implementamos la arquitectura hexagonal en `backend/src`: `dominio/`, `aplicacion/` (un caso de
uso por épica), `puertos/` (Repositorio, MotorTraduccion, Notificador y Cifrador), `adaptadores/`
(http, persistencia, traducción, correo y cifrado) y `composicion.js`. El contrato de la API no
cambió. Pruebas: 34 con SQLite (cobertura de cerca de 97 %), 16 de la API contra SurrealDB 3.0.4,
`verificar-surreal.js` 12/12 y `smoke-http.js` bien. El Circuit Breaker ahora se prueba con motores
falsos. En documentos: ADR-013 en `decisiones.md`, `componentes.md` rehecho por capas (C01 a C27),
`arquitectura.md`, `tech_stack.md`, la regla de dependencias en `convenciones/backend-node.md`, los
README, `drivers.md`, `modelo_datos.md` y la matriz de sensibilidad. El análisis de las demás
recomendaciones está en `arquitectura/revision_recomendaciones.md`.

Decidimos hexagonal dentro del monolito y no microservicios, porque da límites claros sin el costo
de un sistema distribuido (ADR-013). Solo `composicion.js` conoce los adaptadores concretos; los
casos de uso solo importan dominio y puertos. La migración a PostgreSQL la dejamos para decidir con
el profesor al validar ADR-012 (con la hexagonal cuesta un adaptador, talla L).

Encontramos que el tiempo de espera de Qwen (60 s) incumple DRV-01 cuando Ollama falla; que el
glosario de `npm run medir` está dentro del motor de reglas, así que la línea base de 14/15 no es
evidencia, y usa regiones fuera del alcance (California y Ciudad de México); y que la clave de
cifrado no tiene política de rotación ni exige fuerza en producción.

Pendiente, en este orden: medir con Qwen con un glosario aparte de unos 40 modismos (ES-CO /
EN-US), 3 repeticiones y el equipo registrado; acotar el tiempo de espera de Qwen y Claude y
definir la política de claves y rotación (`enc:v2:<id>`); decidir SurrealDB o PostgreSQL con el
profesor; métricas (`/metrics`) y despliegue (Docker, F10).

Cambios que afectan a Julian:

- Se movieron todos los archivos de `backend/src`; si tiene una rama vieja, debe hacer merge de
  `develop` antes de seguir. Equivalencias: `lib/traductor.js` pasa a `aplicacion/traduccion.js`;
  `lib/motorQwen|motorClaude|motorLocal.js` a `adaptadores/traduccion/qwen|claude|reglas.js`;
  `lib/auth.js` a `aplicacion/sesiones.js` y `adaptadores/http/sesion.js`; `routes/*.js` a
  `adaptadores/http/rutas/*.js` (la lógica pasó a `aplicacion/*.js`); `repos/surreal.js` y
  `surreal.js` a `adaptadores/persistencia/surreal/repositorio.js` y `cliente.js`;
  `repos/sqlite.js` y `db.js` a `adaptadores/persistencia/sqlite/repositorio.js` y `esquema.js`;
  `lib/errores|validaciones|analisis.js` a `dominio/`; `lib/log.js` a `compartido/log.js`;
  `lib/cifrado.js` a `adaptadores/cifrado/aesGcm.js`; `lib/correo.js` a
  `adaptadores/correo/consola.js`; `app.js` a `adaptadores/http/app.js`.
- Regla nueva en `convenciones/backend-node.md`: un caso de uso (`aplicacion/`) solo importa
  `dominio/` y `puertos/`, nunca Express, la base ni un adaptador.
- El adaptador de SurrealDB de Julian no cambió por dentro (esquema en inglés, `tokens.consumir`,
  token de sesión); solo se movió y ahora se verifica contra el puerto `Repositorio` al arrancar.
  Si se agrega un método al repositorio, hay que agregarlo también en `puertos/index.js` y en el
  adaptador SQLite.
- Sus documentos (`arquitectura.md`, `componentes.md` y el diagrama de secuencia) quedaron con la
  estructura nueva; `componentes.md` se renumeró por capas (C01 a C27).
- Archify sirve para regenerar los diagramas con las capas hexagonales.
- Le pedimos su opinión sobre SurrealDB o PostgreSQL antes de la reunión con Farid
  (`arquitectura/revision_recomendaciones.md`, punto 5) y que corriera la medición con Qwen en su
  equipo (punto 6).

## 22/10/2026 (2), Julian (con Claude Code)

Instalamos la skill Archify (diagramas HTML interactivos a partir del repo) dentro del proyecto, en
`.agents/skills/archify`, con un enlace para Claude Code. Se reinstala con
`npx skills add tt-a1i/archify`. No versionamos sus 17 MB: `.agents/` y `.claude/skills/` van en
`.gitignore` y solo subimos `skills-lock.json` para que los dos tengamos la misma versión.

Pendiente: probarla para regenerar los diagramas de `arquitectura/` (c4, despliegue y secuencia).

## 22/10/2026, Julian (con Claude Code)

Documentamos la arquitectura actual. Escribimos `arquitectura/arquitectura.md`, el documento
maestro que une todas las vistas y justifica cada decisión con su ADR y su driver (incluye la
matriz driver, ADR, mecanismo y evidencia, la vista de secuencia y la de despliegue), y
`arquitectura/componentes.md` con el C4 nivel 3 de la API (20 componentes, C01 a C20) y de la app.
Agregamos las fuentes editables `arquitectura/diagramas/despliegue.drawio` y
`secuencia_traduccion.drawio`, y enlazamos `arquitectura/c4.md` al documento maestro.

Del framework SOFIA tomamos solo el catálogo de componentes y la trazabilidad para el C4 nivel 3;
dejamos por fuera mingrammer, su formato de ADR y FinOps, y seguimos con Mermaid y draw.io. El
monolito modular se mantiene porque, comparado con microservicios, gana en RNF-001 (latencia),
RNF-007 (una base de código) y RNF-008 (pruebas).

Quedó abierta una revisión crítica de la arquitectura con cuatro frentes: medir con Qwen la
latencia (DRV-01) y la calidad con un glosario aparte (DRV-02), porque la medición con el motor de
reglas no cuenta; reconsiderar SurrealDB frente a PostgreSQL; desplegar la API con Ollama y
métricas (F10), y formalizar los límites hexagonales del subsistema de traducción.

Pendiente en el repo: `seguimiento/follow-up/modelo_dominio/schema/` sin commit (confirmar con
Diego antes de subirlo) y el servicio de correo de recuperación (ADR-006).
