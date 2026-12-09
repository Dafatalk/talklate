# Revisión crítica de la arquitectura - análisis de recomendaciones

**Fecha:** 23 de octubre de 2026.

El 22/10, en una sesión de trabajo de Julian, le pedimos a un asistente de IA (Claude Code) una revisión crítica de la arquitectura que teníamos. Salieron cuatro frentes y varias recomendaciones (el resumen está en `seguimiento/bitacora.md`). No queríamos aplicarlas a ciegas, así que al día siguiente revisamos cada una contra el código y dejamos aquí qué pensábamos nosotros y qué íbamos a hacer. Las decisiones las tomamos nosotros y, donde se indica, con el mentor.

Este documento es una foto del 23/10 y lo dejamos así a propósito, porque muestra cómo razonábamos en ese momento. Después cambiaron varias cosas que conviene tener presentes al leerlo:

- El motor de traducción principal ya no es Qwen sino Claude Sonnet en Google Vertex AI (ADR-020, 12/11). Qwen sigue disponible detrás del mismo puerto. Por eso la medición pendiente ya no es "con Qwen" sino con el motor de producción, y todavía no la hemos hecho de manera formal.
- La región de inglés pasó de Miami a New York el 05/11.
- Claude en Vertex quedó con un tiempo límite de 30 s y sin reintentos del SDK. El tiempo de espera de Qwen sigue en 60 s por defecto (`QWEN_TIMEOUT_MS`).
- La gestión de claves (punto 4) y las métricas (punto 7) siguen pendientes. El despliegue lo vamos a hacer en Google Cloud (GCP), donde ya corre Vertex.

## Resumen

| Decisión | Veredicto de la revisión | Análisis del equipo | Estado |
| --- | --- | --- | --- |
| Monolito modular | Mantener | De acuerdo. Ahora es hexagonal (ADR-013) y responde "y si crece" sin partir el sistema | Hecho |
| Circuit Breaker (Qwen, luego Claude, luego reglas) | Mantener | De acuerdo, pero el tiempo de espera de Qwen (60 s) rompe DRV-01 la primera vez que falla | Ajustar el tiempo de espera |
| Repository | Mantener | De acuerdo. Ahora es un puerto formal con dos adaptadores | Hecho |
| Cifrado + JWT | Mantener, definir gestión de claves | De acuerdo. La clave no está junto a los datos, pero falta política de custodia, rotación y fuerza de la clave | Proponer política y rotación |
| SurrealDB | Reconsiderar PostgreSQL | El equipo decidió mantener SurrealDB: enlaces nativos para una cadena de relaciones, reglas del dominio en el esquema, multimodelo para lo que viene y gestionada en la nube | **Decidido: se mantiene SurrealDB** |
| Medición real con Qwen | Agregar ya | De acuerdo, es lo más urgente. Además el glosario actual no sirve como evidencia | Prioridad 1 |
| Despliegue + métricas | Agregar | De acuerdo; es F10 y va al final de la construcción, pero las métricas se pueden adelantar | Planear |

---

## 1. Monolito modular - mantener (hecho)

- **Análisis:** correcto para dos personas y traducción por turno: sin saltos de red (ayuda a DRV-01), una sola base de código y pruebas simples (DRV-08). Los microservicios pierden en los tres.
- **Qué se hizo:** la recomendación de la revisión ("haz que la modularidad sea arquitectura hexagonal explícita") quedó implementada el 23/10/2026: dominio, casos de uso, puertos, adaptadores y composición. Ver ADR-013 y `componentes.md`.
- **Cómo lo explicamos:** no lo partimos en servicios; lo separamos por dentro. Cambiar la base o un motor es escribir un adaptador, sin tocar las reglas.

## 2. Circuit Breaker - mantener, con un ajuste

- **Análisis:** el patrón es correcto para DRV-05: si un motor falla, se salta 60 s y se usa el siguiente. Después de ese minuto se vuelve a probar (estado "medio abierto" implícito).
- **Hallazgo:** el tiempo de espera por defecto de Qwen es de **60 segundos** (`QWEN_TIMEOUT_MS`) y el de Claude de **30 segundos**. Si Ollama se cuelga, el primer mensaje espera hasta 60 s antes de pasar a Claude o a las reglas. Eso incumple DRV-01 (3 s p95) justo en el caso que el Circuit Breaker debe proteger.
- **Propuesta:** fijar un presupuesto de tiempo por mensaje (por ejemplo 8 s para Qwen y 5 s para Claude, ajustables) y medirlo junto con DRV-01. Talla XS.

## 3. Repository - mantener (hecho)

- **Análisis:** es lo que hace barato cambiar la base. Con ADR-013 pasó de ser una convención a ser un puerto verificado (`src/puertos/index.js`) con dos adaptadores: SurrealDB y SQLite.

## 4. Cifrado + JWT - mantener y definir la gestión de claves

- **Cómo está hoy:** el contenido de los mensajes se cifra con AES-256-GCM. La clave sale de la variable `TALKLATE_CLAVE_CIFRADO`, que vive en el servidor de la API, y la base está en SurrealDB Cloud. **Una fuga de la base sola no expone los mensajes**, porque la clave no está en la base.
- **Riesgos reales:**
  1. Si se compromete el servidor, ahí están la clave y las credenciales de la base.
  2. No hay rotación: el prefijo `enc:v1:` indica el formato, no la clave usada, así que cambiar la clave dejaría ilegibles los mensajes viejos.
  3. La clave se deriva con un solo SHA-256 de un texto: si alguien pone una frase débil, la clave es débil.
  4. El secreto del JWT tiene el mismo manejo.
- **Propuesta (talla S):**
  - Política escrita: claves solo en el gestor de secretos del proveedor de despliegue (nunca en el repositorio ni en la base), distintas por ambiente, con un responsable y fecha de rotación.
  - En producción exigir una clave aleatoria de 32 bytes (en base64) y no una frase.
  - Agregar el identificador de la clave al texto cifrado (`enc:v2:<id>:...`) para rotar sin perder los mensajes viejos.
  - Para después del MVP: cifrado por sobre (envelope) con el KMS del proveedor de nube.

## 5. SurrealDB - reconsiderar PostgreSQL (decidido: se mantiene SurrealDB)

> **Decisión del equipo (23/10/2026):** se mantiene SurrealDB y PostgreSQL queda descartado. Razones: (1) el dominio es una cadena de relaciones (conversación, mensajes, traducciones, reportes) que SurrealDB guarda como enlaces nativos y recorre sin JOIN; (2) las reglas del dominio (combinaciones únicas, valores permitidos, formatos) también quedan en el esquema; (3) es multimodelo: soporta reportes flexibles y, a futuro, búsqueda vectorial de modismos sin agregar otra base; (4) es gestionada en la nube y permite usuarios de base con permisos limitados; (5) trae servidor MCP y una interfaz gráfica (Surrealist) que nos facilitaron configurarla y depurarla, y su capa gestionada cuesta menos con un rendimiento equivalente para el volumen del MVP; (6) ya está construida y probada en CI. Los puntos débiles se atienden dentro de SurrealDB (valores serializados probados contra inyección, índices para consultas por enlaces), y la arquitectura hexagonal mantiene el cambio reversible. Detalle y frase para la sustentación en ADR-012.

El análisis que se hizo antes de decidir:

- **A favor de PostgreSQL:**
  - El dominio es relacional (combinaciones únicas, relaciones muchos a muchos, cascadas).
  - Consultas parametrizadas reales, como pide `convenciones/seguridad.md`. Hoy el adaptador de SurrealDB arma el texto de la consulta con valores serializados (`lit`, `rid`); es seguro y está probado, pero no es la forma que pide la convención.
  - Índices y planes de consulta maduros. Hoy hay consultas que recorren enlaces sin índice.
  - Herramientas de migraciones y respaldos, y es la opción que los jurados conocen.
  - Hay ofertas gestionadas con capa gratuita.
- **A favor de seguir con SurrealDB:**
  - Ya funciona y está probado (CI contra SurrealDB real).
  - El equipo invirtió en el esquema en inglés (PR #30).
  - El cambio genera trabajo de nuevo.
- **Costo del cambio con la arquitectura hexagonal:** un adaptador `adaptadores/persistencia/postgres/` que cumpla el puerto `Repositorio`, más el esquema SQL. El adaptador SQLite ya tiene casi todo el SQL. Talla L (unas 24 h de un mes de sprint). Los casos de uso y las pruebas de la API no cambian: deben pasar igual contra PostgreSQL.
- **Recomendación:** llevarlo a la reunión con Farid como parte de la validación de ADR-012. Si el mentor no queda conforme con la justificación de SurrealDB, pasar a PostgreSQL como un ADR nuevo (en ese momento sería el ADR-014, número que después usamos para Whisper) que reemplace a ADR-012. No migrar antes de esa conversación.

## 6. Medición real con Qwen - agregar ya (prioridad 1)

- **Por qué es lo más urgente:** DRV-01 (tiempo) y DRV-02 (modismos) son la validación de la tesis, y hoy solo hay una medición con el motor de reglas.
- **Hallazgos en el script actual (`npm run medir`):**
  1. Los 15 casos del glosario están dentro del diccionario del motor de reglas, por eso da 14 de 15: **esa línea base no es evidencia**, porque mide sobre los mismos datos con que se armó el motor.
  2. Usa regiones que ya no están en el catálogo (California y Ciudad de México); el alcance en ese momento era Antioquia y Miami (hoy Antioquia y New York).
  3. Una sola pasada de 15 casos: el p95 de 15 datos es prácticamente el máximo.
- **Propuesta (talla M):**
  - Un glosario de prueba nuevo, separado (held-out): unos 40 modismos que no estén en el diccionario de reglas ni en el prompt, solo Español de Colombia e Inglés de Estados Unidos (Miami), con criterio de "cultural" y "literal" escrito antes de medir.
  - 3 repeticiones por caso, descartando la primera llamada (calentamiento del modelo).
  - Registrar el equipo donde corre Ollama (CPU, GPU o Apple Silicon y RAM) y el modelo exacto.
  - Correrlo en el computador de Julian o de Diego con `ollama pull qwen2.5:7b` y guardar el resultado en `medicion_traduccion.md`.
  - Si el p95 supera 3 s con el 7B, probar un modelo más pequeño o cuantizado y dejar la decisión en ADR-004.

## 7. Despliegue + métricas - agregar (planear)

- **Análisis:** sin despliegue, la vista de despliegue es solo un diagrama y la latencia medida no es la de producción. Según el cronograma es F10 (cierre), pero las métricas se pueden adelantar porque ayudan a la medición.
- **Propuesta:**
  - **Métricas (talla S):** un endpoint `/metrics` con la latencia por motor (p50/p95), los errores por motor, el estado del Circuit Breaker y los mensajes por minuto. Con la arquitectura hexagonal sería un puerto `Metricas` con un adaptador.
  - **Despliegue (talla M):** `Dockerfile` de la API y `docker-compose` con API y Ollama para reproducir el entorno. Después, elegir proveedor según la memoria que pida Qwen 7B (8 GB o más) y su costo. La decisión va en un ADR de despliegue.

---

## Orden propuesto

1. **Medición real con Qwen**, con el glosario nuevo (valida la tesis; bloquea DRV-01 y DRV-02).
2. **Tiempo de espera de Qwen y gestión de claves** (pequeños; responden a lo que pidió el mentor sobre seguridad y secretos).
3. ~~SurrealDB o PostgreSQL~~: **decidido, se mantiene SurrealDB** (ADR-012). Queda revisar índices de las consultas que recorren enlaces.
4. **Métricas y despliegue** (F10).

La arquitectura hexagonal (el cuarto frente de la revisión) ya quedó hecha.
