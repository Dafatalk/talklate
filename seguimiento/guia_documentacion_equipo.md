# Guia interna de nuestra documentacion

Version 1.1 (04/12/2026). La primera version es del 11/11/2026.

Esta guia es para nosotros dos, no para entregar. La escribimos para tener claro que documentacion
tiene el proyecto, que promete cada documento y donde nos pueden cuestionar los jurados.

## 1. Como esta organizada

La documentacion tiene cuatro partes. Las carpetas de trabajo (`requerimientos/`, `arquitectura/`,
`convenciones/`, `componentes/` y `contexto.md`) son donde editamos; cada `.md` es un artefacto de
SoftVerse. `entrega/` es la version limpia para el profesor y los jurados: 20 documentos en Word y
PDF, un PDF completo con indice, diagramas y anexos. `calidad/` tiene la piramide de pruebas, Trivy
y la revision OWASP LLM Top 10. `seguimiento/` tiene la bitacora, las actas con el profesor, el
marco metodologico y las revisiones.

El codigo tambien documenta: `backend/openapi.yaml` describe la API, `backend/test/` demuestra lo
que dicen los documentos y el CI en `.github/workflows/` muestra que todo corre solo.

## 2. Como se genera la entrega

Los textos viven en Markdown, primero en las carpetas de trabajo y despues adaptados en
`entrega/fuente/` (un `.md` por documento, numerados). `entrega/fuente/herramientas/gen.js` los
convierte en Word, `render.js` dibuja los diagramas Mermaid como imagenes y `actualizar.py` (con
LibreOffice) llena el indice y saca los PDF. Los pasos estan en
`entrega/fuente/herramientas/README.md`. Los diagramas interactivos los hicimos con Archify
(`.archify/` y `entrega/diagramas/*.html`) y los editables con draw.io (`*.drawio`).

Para redactar y dar formato nos apoyamos en Claude Code, a partir de lo que decidimos y del codigo;
eso esta declarado en la seccion 7 del marco metodologico. Lo importante es que podamos explicar
cada parte.

Hay dos copias de cada texto: la de la carpeta de trabajo y la de `entrega/fuente/`. Si cambiamos
una y no la otra aparece una contradiccion. Eso fue justo lo que nos paso con la voz en noviembre.

## 3. Que promete cada documento y como lo demostramos

Un jurado puede tomar cualquier afirmacion y pedirnos que la demostremos. Las principales:

- Que traducimos con conciencia cultural y no palabra por palabra (vision y requisitos de
  traduccion). Lo demuestra la prueba de navegador, donde "Hay que ponerse las pilas" sale como "We
  need to get cracking on the work", y el glosario cultural de 196 modismos.
- Que una traduccion tarda menos de 3 segundos (DRV-01). Se mide con `npm run medir`; con el motor
  de produccion lo medimos a mano varias veces, pero no hay una medicion formal registrada.
- Que adaptamos al menos el 90 % de los modismos (DRV-02). La unica cifra que hay, 14 de 15 (93 %)
  en `arquitectura/medicion_traduccion.md`, es del motor de reglas.
- Que si un motor de IA falla la app sigue funcionando (ADR-004 y arquitectura). Esta el Circuit
  Breaker en `aplicacion/traduccion.js` con su prueba unitaria; hoy el respaldo es parcial.
- Que los datos personales estan protegidos (matriz y politica de datos). Lo demuestran el cifrado
  AES-256-GCM, los logs sin datos personales y el borrado de cuenta, con pruebas de integracion y
  E2E.
- Que el diseno es hexagonal (ADR-013 y componentes). Lo demuestra `npm run arch:check` en el CI.
- Que todo se prueba en tres niveles (piramide, ADR-017) y que no hay vulnerabilidades altas ni
  criticas abiertas (Trivy, ADR-018). Lo demuestra el CI en verde.
- Que trabajamos con Scrum en tres sprints con issues, ramas y PR. Lo demuestra el historial de
  GitHub.

## 4. Orden de lectura

Los que mas preguntan son vision (01), requisitos (05), drivers (06), arquitectura (07), ADR (11),
piramide de pruebas (18) y Trivy (19). Para cada documento esto es lo que deberiamos poder decir sin
mirar:

- 01 Vision: que problema resolvemos y que no hacemos (tiempo real es por turno y el acento se
  reconoce por vocabulario, no por sonido).
- 02 Mapa de impacto: por que la IA no es un actor.
- 03 Historias: como priorizamos (por valor, sin mirar dependencias, como pidio el profesor).
- 04 Criterios de aceptacion: un ejemplo completo de principio a fin.
- 05 Requisitos: como un requisito baja hasta un driver y una prueba.
- 06 Drivers: que mide cada uno y que no esta medido.
- 07 Arquitectura: el flujo de un mensaje de voz, de memoria.
- 08 Stack: por que Node, SurrealDB, Expo, Claude en Vertex y ElevenLabs, y que costo tienen.
- 09 C4: leer un diagrama de contexto y de contenedores.
- 10 Componentes: que hace cada uno.
- 11 ADR: las decisiones grandes (hexagonal 013, SurrealDB 012, motores 004 y 020, voz 019).
- 12 Modelo de datos: las reglas de negocio con su prueba, y que las combinaciones unicas las
  estamos ajustando por pedido del profesor (revision del 02/12/2026).
- 13 Vistas: el recorrido de una persona por la app.
- 14 Sprints: horas planeadas (120 por sprint) y reales (118,5 en promedio), y la retrospectiva.
- 15 Liberaciones: que recibe el usuario en cada una y las pruebas con estudiantes de idiomas.
- 16 y 17 Matriz y politica de datos: que datos son personales, como se protegen y que sale a
  terceros.
- 18 Piramide: una prueba de cada nivel y por que la base es la mas grande.
- 19 Trivy: que encontro, que corregimos y cual es la excepcion.
- 20 OWASP LLM Top 10: que esta cubierto, que no, y por que el modelo no tiene herramientas.

## 5. Donde nos pueden cuestionar

Esta lista la hicimos el 11/11/2026 y la actualizamos el 12/11 (con el PR 53 de Julian) y el
04/12. Va de mas a menos grave.

Ya corregido:

- Los documentos de la entrega decian VoiceStudio y Qwen como motor principal. Agregamos ADR-019 y
  ADR-020, actualizamos 11 documentos, la politica de datos y la matriz, y regeneramos los Word y
  PDF. Solo hay que mantener las dos copias iguales.
- Las cifras de pruebas. Hoy son 78 unitarias (73 del backend y 5 del frontend), 29 de integracion
  y 4 de punta a punta, con 96.5 % de cobertura. Hay que volver a contarlas cada vez que cambien.
- El estado de fases. Desde el 19/11 F7 y F8 estan completadas y F9 en curso; F10 (despliegue)
  sigue pendiente y lo decimos asi.
- El administrador por defecto con contrasena conocida: en produccion el servidor exige
  `ADMIN_PASSWORD`. En desarrollo sigue `Admin123!`, asi que no hay que mostrarla en la demo.

Abierto:

- El uso de IA. Hay muchos commits con autor o coautor Claude. Esta declarado; lo que nos toca es
  poder explicar el backend, la arquitectura y las pruebas sin ayuda.
- La medicion de calidad es circular: `medicion_traduccion.md` se hizo con el motor de reglas, que
  se construyo con esos mismos 15 modismos. Falta medir con Claude y con modismos nuevos; mientras
  tanto la llamamos linea base.
- El glosario cultural tiene 196 entradas y ninguna con `native_validated: true`. Lo presentamos
  como investigado y pendiente de validar con hablantes nativos.
- OWASP LLM Top 10: 3 riesgos cubiertos, 1 que no aplica y 6 parciales. Quedan el prompt, el SBOM,
  el tope de gasto y el aviso en la app.
- La app la probamos siempre en el celular con Expo Go, pero a mano; las pruebas automaticas de
  punta a punta corren en la web.
- No hay despliegue todavia (no hay Dockerfile ni infraestructura como codigo, y Trivy lo confirma).
  Lo vamos a desplegar en Google Cloud.
- Con Claude en Vertex el texto de cada mensaje sale a Google Cloud. Esta en la politica de datos y
  en la matriz desde el 12/11; falta un aviso en la app.
- La traduccion depende de internet y de las credenciales de Google. Si Claude falla, el motor de
  reglas solo traduce los modismos que conoce. Antes de exponer hay que probar con internet y
  credenciales activas.
- Las dos copias de cada texto se pueden separar, y los limites de uso estan en memoria (el MVP
  corre en una sola instancia).
- "Miami" sigue en `arquitectura/revision_recomendaciones.md`; es historia de una revision y basta
  con no citarlo como ejemplo actual.

## 6. Antes de entregar

1. Buscar en los `.md` las palabras que cambiaron: `VoiceStudio`, `51 pruebas`, `51 unitarias`,
   `Miami`.
2. Sacar las cifras de los comandos y no de memoria: `cd backend && npm run test:unitarias`,
   `npm run coverage`, y `npm test` en el frontend.
3. Confirmar que el CI de `develop` esta en verde.
4. Regenerar los Word y PDF con `entrega/fuente/herramientas/` y revisar el indice del PDF
   completo.
5. Abrir los diagramas de Archify y comprobar que muestran ElevenLabs y Claude en Vertex.
6. Correr la app en el celular con Expo Go y guardar capturas.

## 7. Respuestas cortas que tenemos listas

- Por que hexagonal: el nucleo solo depende de puertos, asi que pudimos cambiar Qwen por Claude,
  SQLite por SurrealDB o un motor de voz por otro sin tocar las reglas de negocio, y probamos todo
  con piezas falsas (ADR-013 y ADR-017).
- Por que Claude en Vertex y no Qwen: Claude nos resulto mas confiable en la calidad cultural de la
  traduccion. Qwen sigue disponible detras del mismo puerto si queremos volver a un modelo local.
- Que pasa si falla la IA: el Circuit Breaker salta el motor caido por 60 segundos. Si Claude falla,
  el motor de reglas solo traduce los modismos que conoce y en lo demas la persona ve un error
  claro.
- Como sabemos que traduce bien: tenemos reportes de usuarios, notas culturales, un glosario con
  fuente por entrada, una linea base y la prueba con estudiantes de idiomas de la universidad, que
  dieron feedback positivo. Falta la medicion formal con Claude y la validacion del glosario con
  nativos.
- Si es seguro: mensajes cifrados en reposo, contrasenas con bcrypt, JWT cortos con refresco
  rotativo, limites de uso, Trivy en cada PR y la revision OWASP. El modelo no tiene herramientas ni
  acceso a datos.
- Que datos salen a terceros: el texto del mensaje a Google Cloud (Vertex) y el texto traducido a
  ElevenLabs. Los dos estan en la politica de datos.
- Cuanto cuesta: para la version real calculamos unos 500.000 pesos para Google Cloud y 100.000
  para ElevenLabs. Para la presentacion en la universidad usamos la capa gratuita de Google Cloud y
  el plan basico de ElevenLabs (5 dolares).
- Quien escribio el codigo: nosotros, con apoyo de Claude Code, declarado en el marco metodologico.
  Cada decision esta en un ADR y cada regla tiene su prueba.
