# TalkLate - Entrega de documentación

**Proyecto:** TalkLate, aplicación móvil de traducción en tiempo real con conciencia de matices culturales y emocionales.
**Equipo:** Julian David Diaz Medina y Diego Alejandro Franco Atehortua.
**Director del trabajo de grado:** Wider Farid Sanchez Garzon.
**Versión de la entrega:** 1.3 (diciembre de 2026): revisamos la redacción de todos los documentos para contar el proceso con nuestra voz, completamos los datos que faltaban y corregimos la ortografía.
**Versión anterior:** 1.2 (12/11/2026): se suma la revisión OWASP Top 10 para aplicaciones con LLM (documento 20) y se actualiza todo al estado de ese momento: traducción con Claude Sonnet en Google Vertex AI (ADR-020), voz con ElevenLabs (ADR-019), 9 puertos, 78 pruebas unitarias (73 del backend y 5 del frontend) y reescaneo de seguridad.

En esta carpeta juntamos lo que vamos a entregar: los documentos de análisis, requisitos y
arquitectura de TalkLate en Word y PDF, numerados en el orden en que recomendamos leerlos. No son
documentos escritos aparte: salen de las carpetas de trabajo del repositorio (`requerimientos/`,
`arquitectura/`, `calidad/`) y los mantenemos alineados con el código de la rama `develop`.

El orden tiene una lógica. Empieza por la visión y el mapa de impacto, que fue lo primero que
hicimos con el profesor en agosto; sigue con historias, criterios y requisitos; luego pasa a la
arquitectura, que construimos a partir de octubre y justificamos con drivers y ADR; y termina con
la planificación, los datos personales y la calidad.

Una advertencia: varios documentos cambiaron mucho entre octubre y noviembre porque el
producto cambió (de Qwen local a Claude en Vertex para traducir, de VoiceStudio a ElevenLabs para
la voz). Hicimos una pasada para corregir las contradicciones que encontramos, pero si aparece una
diferencia entre un documento y el código, manda el código y las decisiones de
`arquitectura/decisiones.md`.

**Nota (04/12/2026):** el texto fuente del documento 1 (`fuente/01_vision_y_contexto.md`, versión 1.1) se reescribió; falta regenerar su Word y PDF y el documento completo con `fuente/herramientas/`.

## Para entregar

- **Documento completo (un solo archivo, con índice):** [TalkLate_Documento_Completo.pdf](TalkLate_Documento_Completo.pdf) · [Word](TalkLate_Documento_Completo.docx)
- **Cada documento por separado** (carpeta `documentos/`, en Word y PDF):

| # | Documento | Archivos | Contenido |
| --- | --- | --- | --- |
| 1 | Visión y contexto | [Word](documentos/01_Vision_y_contexto.docx) · [PDF](documentos/01_Vision_y_contexto.pdf) | Declaración de visión, posicionamiento, alcance del MVP y riesgos de producto |
| 2 | Mapa de impacto | [Word](documentos/02_Mapa_de_impacto.docx) · [PDF](documentos/02_Mapa_de_impacto.pdf) | Objetivo SMART, actores, impactos ordenados por valor y entregables |
| 3 | Historias de usuario | [Word](documentos/03_Historias_de_usuario.docx) · [PDF](documentos/03_Historias_de_usuario.pdf) | 26 historias con prioridad, talla, horas y sprint |
| 4 | Criterios de aceptación | [Word](documentos/04_Criterios_de_aceptacion.docx) · [PDF](documentos/04_Criterios_de_aceptacion.pdf) | Criterios verificables por historia |
| 5 | Requisitos funcionales y no funcionales | [Word](documentos/05_Requisitos_funcionales_y_no_funcionales.docx) · [PDF](documentos/05_Requisitos_funcionales_y_no_funcionales.pdf) | 26 requisitos funcionales por prioridad, 11 no funcionales y trazabilidad de cada impacto a sus requisitos y drivers |
| 6 | Drivers de arquitectura | [Word](documentos/06_Drivers_de_arquitectura.docx) · [PDF](documentos/06_Drivers_de_arquitectura.pdf) | 8 drivers con meta medible, decisión y cómo se comprueba |
| 7 | Arquitectura | [Word](documentos/07_Arquitectura.docx) · [PDF](documentos/07_Arquitectura.pdf) | Documento maestro: estilo, vistas C4, flujo de voz, despliegue, patrones y riesgos |
| 8 | Stack tecnológico | [Word](documentos/08_Stack_tecnologico.docx) · [PDF](documentos/08_Stack_tecnologico.pdf) | Tecnología por capa y alternativas evaluadas |
| 9 | Diagramas C4 | [Word](documentos/09_Diagramas_C4.docx) · [PDF](documentos/09_Diagramas_C4.pdf) | Contexto (nivel 1) y contenedores (nivel 2) |
| 10 | Componentes | [Word](documentos/10_Componentes_de_la_API.docx) · [PDF](documentos/10_Componentes_de_la_API.pdf) | Componentes de la API (nivel 3), bounded contexts y trazabilidad de requisito a componente |
| 11 | Decisiones de arquitectura (ADR) | [Word](documentos/11_Decisiones_de_arquitectura_ADR.docx) · [PDF](documentos/11_Decisiones_de_arquitectura_ADR.pdf) | ADR-001 a ADR-020 con contexto, alternativas y consecuencias |
| 12 | Modelo de datos | [Word](documentos/12_Modelo_de_datos.docx) · [PDF](documentos/12_Modelo_de_datos.pdf) | Entidades, reglas de negocio, combinaciones únicas y correspondencia con la base |
| 13 | Especificación de vistas y UI | [Word](documentos/13_Especificacion_de_vistas_y_UI.docx) · [PDF](documentos/13_Especificacion_de_vistas_y_UI.pdf) | Customer Journey Map y pantallas de la app |
| 14 | Planificación de sprints | [Word](documentos/14_Planificacion_de_sprints.docx) · [PDF](documentos/14_Planificacion_de_sprints.pdf) | Prioridad por valor, tallas, capacidad y cronograma |
| 15 | Plan de liberaciones | [Word](documentos/15_Plan_de_liberaciones.docx) · [PDF](documentos/15_Plan_de_liberaciones.pdf) | Tres liberaciones y lo que recibe el usuario en cada una |
| 16 | Matriz de sensibilidad de datos | [Word](documentos/16_Matriz_de_sensibilidad_de_datos.docx) · [PDF](documentos/16_Matriz_de_sensibilidad_de_datos.pdf) | Clasificación de cada dato y su control |
| 17 | Política de tratamiento de datos | [Word](documentos/17_Politica_de_tratamiento_de_datos_personales.docx) · [PDF](documentos/17_Politica_de_tratamiento_de_datos_personales.pdf) | Política según la Ley 1581 de 2012 |
| 18 | Pirámide de pruebas | [Word](documentos/18_Piramide_de_pruebas.docx) · [PDF](documentos/18_Piramide_de_pruebas.pdf) | Pruebas unitarias, de integración y de punta a punta; cobertura y CI |
| 19 | Seguridad con Trivy | [Word](documentos/19_Seguridad_con_Trivy.docx) · [PDF](documentos/19_Seguridad_con_Trivy.pdf) | Escaneo de dependencias, secretos y configuraciones; hallazgos corregidos, excepciones e historial de escaneos |
| 20 | OWASP Top 10 para aplicaciones con LLM | [Word](documentos/20_OWASP_Top_10_para_aplicaciones_con_LLM.docx) · [PDF](documentos/20_OWASP_Top_10_para_aplicaciones_con_LLM.pdf) | Los 10 riesgos de la edición 2026 contrastados con TalkLate: qué está cubierto, qué no y el plan para cerrar las brechas |

Los textos fuente están en `fuente/` y los documentos se regeneran con `fuente/herramientas/` (ver su README). Editamos siempre el Markdown y después regeneramos; nunca tocamos el Word a mano, para que no se separen.

## Diagramas (`diagramas/`)

Los diagramas los tenemos en dos formatos. Los `.drawio` son los primeros que hicimos (C4,
despliegue, secuencia de un mensaje escrito y dominio). Los `.html` los generamos con Archify, una
herramienta que nos recomendó el profesor en las reuniones de octubre, y se abren en el navegador;
son los que están más al día con el código.

| Archivo | Contenido |
| --- | --- |
| `arquitectura_talklate.html` | Vista general interactiva (Archify): app, API, Whisper, Claude (Vertex), ElevenLabs y SurrealDB, con el flujo de voz (abrir en el navegador) |
| `arquitectura_hexagonal.html` | Vista interactiva (Archify) del backend hexagonal: núcleo, 9 puertos, adaptadores y sistemas externos, con enlaces al código |
| `secuencia_voz.html` | Recorrido de un mensaje de voz (Archify): persona, app, API, Whisper, Claude, SurrealDB y ElevenLabs |
| `modelo_datos.html` | Modelo de datos del núcleo (Archify): entidades, claves y relaciones |
| `arquitectura_talklate.architecture.json` | Fuente Archify de la vista general (la del hexagonal está en `.archify/` en la raíz del repo) |
| `c4_contexto.drawio` | C4 nivel 1 (editable en draw.io) |
| `c4_contenedores.drawio` | C4 nivel 2 (editable en draw.io) |
| `despliegue.drawio` | Vista de despliegue (editable en draw.io) |
| `secuencia_traduccion.drawio` | Secuencia de traducción de un mensaje escrito |
| `modelo_dominio.drawio` | Modelo de dominio |

## Anexos (`anexos/`)

Hojas de cálculo de trabajo: visión (`Vision.xlsx`), mapa de impacto (`Mapa_de_Impacto.xlsx`) y matrices de colaboraciones, comandos por impacto y roles por operaciones.

## Resumen en cifras

Estas cifras son las que repetimos en la sustentación, así que las dejamos en un solo lugar. Las
de pruebas y seguridad corresponden al reescaneo del 12/11/2026; las de requisitos y sprints no
cambiaron desde la replanificación de octubre, cuando el profesor nos pidió sprints de un mes.

| Elemento | Cantidad |
| --- | --- |
| Historias de usuario | 26 (6 épicas) |
| Requisitos funcionales | 26 |
| Requisitos no funcionales | 11 |
| Drivers de arquitectura | 8 |
| Decisiones de arquitectura (ADR) | 20 |
| Sprints | 3 de un mes (120 horas cada uno) |
| Pruebas automáticas | 78 unitarias, 29 de integración y 4 de punta a punta (cobertura de líneas del backend: 96.5 %) |
| Vulnerabilidades HIGH / CRITICAL abiertas (Trivy) | 0 (1 excepción documentada), reescaneo del 12/11/2026 |
| Riesgos OWASP LLM Top 10 (2026) | 3 cubiertos, 1 no aplica y 6 parciales con plan de cierre |
