# Marco metodológico de TalkLate

Versión 1.2 (04/12/2026). La versión 1.1 es del 19/11/2026.

Aquí contamos cómo trabajamos TalkLate, para que lo que digamos en la sustentación coincida con
lo que hay en el repositorio.

## 1. Framework y fases

Organizamos el trabajo con SoftVerse, un framework propio con fases F0 a F10 que dependen unas de
otras. El estado de cada fase se guarda en `.softverse/estado_fases.json`. Cada fase dejó sus
artefactos en el repositorio:

| Fase | Artefactos |
| --- | --- |
| F0 Línea base | `convenciones/` (git, seguridad, API REST, patrones, diagramas, producto) |
| F1 Contexto | `contexto.md` (visión al estilo de Geoffrey Moore) |
| F2 Requerimientos | Mapa de impacto (Excel y `requerimientos/mapa_impacto.md`), historias, criterios de aceptación, `req.md`, matriz de sensibilidad de datos, planificación y plan de liberaciones |
| F3 Arquitectura | `arquitectura/modelo_datos.md`, `drivers.md`, `decisiones.md` (ADR) y `tech_stack.md` |
| F4 y F5 | Diagramas C4 (`arquitectura/diagramas/`) y `componentes/especificacion_vistas_ui.md` |
| F6 a F8 | `backend/` y `frontend/` |
| F9 Integración y verificación | Pirámide de pruebas y CI (`calidad/piramide_de_pruebas.md`), Trivy (`calidad/seguridad_trivy.md`) y revisión OWASP LLM Top 10 (`calidad/owasp_llm_top10.md`) |
| F10 Despliegue | Pendiente. El MVP corre en local y en el CI; el despliegue lo vamos a hacer en Google Cloud (GCP) |

## 2. Descubrimiento

Empezamos por la visión, que validamos con el profesor Farid el 15/08/2026. Después hicimos el
modelo de dominio, primero anémico y luego enriquecido, con atributos, reglas de negocio,
responsabilidades, datos simulados y combinaciones únicas. El profesor revisó las combinaciones
únicas el 02/12/2026 y nos pidió ajustarlas; ese ajuste está en curso.

Con eso armamos el mapa de impacto de Gojko Adzic: un objetivo SMART, actores escritos en
términos positivos, impactos SMART con su problema y su beneficio, y entregables como épicas. De
cada impacto salieron las historias de usuario (Como / Necesito poder / Para), con criterios de
aceptación en formato Dado / Cuando / Entonces.

## 3. Planificación con Scrum

Priorizamos por valor para el negocio y no por dependencia, como nos pidió el profesor. Estimamos
con tallas de ropa (XS a XXL) convertidas a horas. Los sprints son de un mes: 2 personas por 4
horas por 20 días hábiles dan 160 horas, de las que usamos el 75 % (120 horas); el resto se va en
planeación, dailies, refinamiento, retrospectiva e imprevistos.

El resultado fueron 26 historias, 360 horas, 3 sprints (del 19/10/2026 al 08/01/2027) y 3
liberaciones (`requerimientos/plan_liberaciones.md`). El cronograma total es de 6 meses: análisis
y diseño de agosto a octubre, tres meses de construcción y un cierre en enero de 2027 con pruebas
con usuarios, manual de usuario y documento final.

En la práctica gastamos en promedio unas 118,5 horas por sprint, muy cerca de las 120 que
planeamos. En la retrospectiva del sprint 1 (13/11/2026) vimos que, con ayuda de la IA, cada uno
podía avanzar en sus módulos por separado y después usar la IA para acoplarlos. Así trabajamos los
sprints siguientes.

## 4. Prueba de concepto antes del sprint 1

En la reunión presencial de octubre el profesor nos autorizó a "primero construir y luego
justificar". Con eso, el 14/10/2026 hicimos una prueba de concepto (spike): una versión funcional
de la app para probar el stack (Expo, Node y SQLite) y el motor de traducción. Las decisiones las
justificamos después en los ADR de `arquitectura/decisiones.md`. En los sprints cada historia se
termina a partir de ese punto: revisión del código, pruebas en el celular, criterios de
aceptación, pruebas automáticas y documentación.

## 5. Gestión del código

Desde la corrección del issue #1 seguimos `convenciones/git-versionamiento.md`. Cada historia de
usuario es un issue de GitHub (HU0001 a HU0026) con su sprint. Trabajamos en ramas
`feature/{issue}-{descripcion}` o `fix/{issue}-{descripcion}` que salen de `develop`, con commits
convencionales (`feat(...)`, `fix(...)`, `docs(...)`) que llevan la referencia `(#N)`. Cada pull
request va a `develop` con `Closes #N`, lo revisa el otro integrante y el CI corre las pruebas.
Al cierre de cada sprint hacemos merge a `main` con una etiqueta SemVer; la entrega de noviembre
de 2026 quedó en `main` con la etiqueta `v1.0.0-rc1`.

Lo que hicimos antes del issue #1 (el descubrimiento y la prueba de concepto) lo subimos directo a
`develop`. Lo reconocemos tal cual.

## 6. Calidad

Las pruebas siguen una pirámide (ADR-017): 78 unitarias (73 del backend y 5 del frontend), 29 de
integración (la API contra SQLite y contra SurrealDB) y 4 de punta a punta (2 de la API y 2 en
navegador con Playwright). La cobertura del backend es de 96.5 % de líneas, con un mínimo de 80 %.
Además, la app la probamos siempre en el celular con Expo Go, aunque esa prueba es manual.

En seguridad, Trivy corre en cada pull request y cada semana (ADR-018); en el reescaneo del
12/11/2026 quedaron 0 vulnerabilidades altas o críticas y 0 secretos. Revisamos el código contra
el OWASP Top 10 para aplicaciones con LLM, edición 2026: 3 riesgos cubiertos, 1 que no aplica y 6
parciales con plan de cierre. La protección de datos sigue la Ley 1581 de 2012.

Tenemos 20 ADR en `arquitectura/decisiones.md` y una trazabilidad que va del impacto a la
historia, el requisito, el driver, el ADR, el componente y la prueba. El CI está en GitHub
Actions (`.github/workflows/ci.yml` y `seguridad.yml`) y en cada pull request corre el backend, el
backend contra SurrealDB, el frontend, la prueba en navegador y Trivy.

Los drivers DRV-01 (tiempo) y DRV-02 (modismos) se miden con `npm run medir`. Con el motor de
producción (Claude en Vertex y ElevenLabs) medimos los tiempos a mano varias veces, pero todavía
no hay una medición formal registrada; la línea base que existe (14 de 15 modismos) es del motor
de reglas y no sirve como evidencia. También mostramos la app a estudiantes de idiomas de la
universidad y el feedback fue positivo.

## 7. Uso de inteligencia artificial

Usamos IA en dos lugares distintos y preferimos separarlos.

Dentro del producto, la traducción la hace un modelo de lenguaje: Claude Sonnet servido por Google
Vertex AI (ADR-020). Qwen local en Ollama sigue disponible detrás del mismo puerto como motor
alternativo, y hay un motor de reglas como respaldo parcial; dejamos a Claude como principal
porque nos resultó más confiable. La voz de entrada la transcribe Whisper en nuestro servidor y la
de salida la genera ElevenLabs (ADR-019). Eso significa que el texto de los mensajes sale a Google
Cloud y a ElevenLabs, y así lo dice la política de tratamiento de datos.

Durante el desarrollo usamos Claude Code, un asistente de programación, como apoyo. Lo usamos para
pasar los artefactos de Excel a Markdown, redactar borradores de documentos, construir la prueba
de concepto del 14/10, hacer refactors grandes como el paso a arquitectura hexagonal, revisar la
coherencia entre documentos y código y regenerar los Word y PDF de la entrega. Desde el sprint 1
también nos ayudó a acoplar los módulos que cada uno avanzaba por su lado. En el historial de git
esos aportes aparecen con el autor o coautor "Claude", y la bitácora dice qué hizo cada sesión.

En el día a día la IA nos proponía cosas y nosotros decidíamos qué se quedaba. Casi nada entró tal
cual: lo adaptábamos a lo que ya habíamos decidido, lo corregíamos o lo descartábamos. Antes de
abrir un pull request corríamos la app en el celular con Expo y las pruebas automáticas, y cada
cambio lo revisaba el otro integrante. Las decisiones de producto, alcance y prioridad son
nuestras, y varias salieron de las reuniones con el profesor (las actas están en
`seguimiento/records/`). En la reunión del 15/10 el profesor nos pidió ser muy cuidadosos con esa
revisión y poder explicar cada parte del código y de los documentos; esa es la regla que nos
pusimos.

El mapa de impacto, el modelo de dominio, la visión, los ADR y los drivers salieron de nosotros.
En algunos de esos documentos la IA nos ayudó después a pasarlos a Markdown y darles formato. En el
documento de grado la IA se usa solo como apoyo de redacción, como nos recomendó el profesor.
