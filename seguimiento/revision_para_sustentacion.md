# Revisión del proyecto contra SoftVerse (14/10/2026)

El 14/10/2026 revisamos todo el proyecto buscando contradicciones: cosas que un documento afirma y
otro desmiente, o que el código no cumple. El profesor Farid nos había advertido que los jurados
buscan justamente eso. Revisamos `contexto.md`, `requerimientos/`, `arquitectura/`,
`componentes/`, `convenciones/`, `seguimiento/`, el Excel del mapa de impacto, el historial de git
y el código de `backend/` y `frontend/`.

Clasificamos cada hallazgo como alto (podía tumbar la sustentación), medio (pregunta incómoda) o
bajo (detalle). Este documento es el registro de esa revisión; lo que corregimos después está al
final de cada punto y en la bitácora.

## Qué corregimos (issue #1, rama `fix/1-revision-sustentacion`)

Casi todo quedó corregido en el issue #1. El historial de git contra la metodología (1.1) lo
corregimos desde ese momento: issue #1, rama fix, commits convencionales, PR, un issue por historia
y la prueba de concepto documentada como spike en `marco_metodologico.md`. El uso de IA (1.2) quedó
declarado en la sección 7 del marco metodológico. Las fases y el "stack por decidir" (1.3) los
arreglamos en `.softverse/estado_fases.json`, `AGENTS.md`, las convenciones, las vistas y el acta
`records/2026-10-14-reunion-presencial.md`. Las dos versiones del mapa (1.4) quedaron en una sola,
con el `.md` generado desde el Excel.

En el mapa de impacto (2.1 a 2.5) dejamos un objetivo SMART con indicador por impacto en la
columna H del Excel y la historia del Interlocutor como "sin instalar la app ni crear cuenta", con
una pista en `TranslatorInput`. El punto 2.6 (Cerrar sesión) lo revertimos por indicación del
profesor: va en el sprint 2 por valor, sin mirar dependencias. El 2.7 (Traducir como historia)
quedó para validarlo con él.

También corregimos la visión y el journey (3.1 a 3.4), el modelo de dominio en el `.md` (faltaba el
Excel del modelo y el MER, que le tocaban a Julian), la seguridad y los datos (5.1 a 5.4), el idioma
del código con ADR-009, la API con `backend/openapi.yaml`, las pruebas con cobertura medida y CI,
y detalles como `.editorconfig`, `.gitattributes`, el CSV sin BOM y los diagramas C4. Los ADR y
drivers (7.1 a 7.3) quedaron corregidos, salvo la medición, y la planificación (8) también.

---

## 1. Coherencia metodológica

### 1.1 Alto. El historial de git contradecía la metodología

Las convenciones (`convenciones/git-versionamiento.md`) dicen GitFlow con ramas
`feature/{issue}-...`, issue primero, PR con revisión cruzada y commits convencionales
(`feat(traductor): ... (#12)`). En el repo no había issues, ramas feature ni PR: todo se había
subido directo a `develop` con mensajes en otro formato. Además el plan decía que el sprint 1
empezaba el 19/10/2026, pero el backend y el frontend completos estaban en commits del 14/10.

La pregunta que esperábamos era: "Dicen que trabajaron con Scrum en 3 sprints desde el 19 de
octubre, pero el código ya estaba el 14. Muestren los issues y los PR de cada historia."

Decidimos trabajar desde el sprint 1 como dice la convención (un issue por historia, una rama por
issue, PR revisado por el otro y commits con `(#N)`) y presentar lo del 14/10 como spike o prueba
de concepto, que es un artefacto que la lista de etapas ya contempla. Si no íbamos a usar GitFlow
había que cambiar la convención; lo que no podía pasar era que dijera una cosa y el repo otra.

### 1.2 Alto. El uso de IA se ve en el repositorio

La mayoría de los commits tenían como autor a "Claude" o la línea "Co-Authored-By: Claude", y el
profesor nos había advertido que los jurados revisan el uso de IA. La pregunta obvia es quién
escribió el código.

Decidimos no ocultarlo y declararlo en el marco metodológico: que usamos un asistente de IA, para
qué tareas y cómo revisamos lo que producía. Lo que sí nos toca es poder explicar cada parte del
código y cada decisión, así que antes de la sustentación repasamos el backend y el frontend. Desde
ahí los commits los hacemos nosotros con lo que entendemos y revisamos.

### 1.3 Alto. Las fases del framework decían que el código no debería existir

`.softverse/estado_fases.json` tenía F2 desbloqueada, F3 bloqueada y F6 a F8 bloqueadas.
`AGENTS.md`, `convenciones/README.md`, `componentes/especificacion_vistas_ui.md` y
`requerimientos/mapa_impacto.md` decían que el stack no estaba decidido y que no había template. Ya
había stack, template y código.

Si nos preguntaban cómo construimos si el framework bloquea la construcción hasta cerrar la
arquitectura, la respuesta es que el profesor nos autorizó a empezar ("primero hacer y luego
argumentar"). Para que eso quedara registrado faltaba el acta de la reunión presencial en
`seguimiento/records/`, donde solo estaba la del 15/08. La agregamos y actualizamos esos
documentos.

### 1.4 Medio. Dos versiones distintas del mapa de impacto

`requerimientos/mapa_impacto.md` y `requerimientos/req.md` seguían con la versión vieja: la IA
como actor, 10 entregables viejos y sin Interlocutor ni Administrador. El Excel tenía la versión
nueva con 6 épicas, 25 historias y los actores Interlocutor y Administrador. Decidimos que el Excel
es la fuente y regeneramos los `.md`. También preparamos la explicación de por qué la IA dejó de ser
actor: no es una persona que obtenga un beneficio, es parte del sistema.

## 2. Mapa de impacto e historias

### 2.1 Alto. Los impactos no eran SMART

El profesor insistió en que cada impacto es un objetivo SMART, y ninguno tenía medida ni plazo. El
Why era el párrafo de la visión y no un objetivo medible. Le agregamos a cada impacto un indicador y
un plazo, del estilo "que el 80 % de los mensajes de prueba con modismos se traduzcan con su
equivalente cultural al terminar la liberación 1", y un Why medible sobre cuántos usuarios de
prueba logran sostener una conversación completa con alguien que habla otro idioma.

### 2.2 Medio. Impactos casi repetidos

Las filas 5 ("comunicarse de inmediato sin repetir la configuración de idioma en cada mensaje") y 6
("conversar de forma fluida y continua sin reconfigurar los idiomas") decían prácticamente lo mismo
y apuntaban a la misma épica. Los diferenciamos: uno trata de empezar rápido y el otro de mantener
el contexto de la charla.

### 2.3 Medio. El impacto del Administrador estaba escrito como función

La fila 12 ("gestionar la configuración de la aplicación a nivel de idiomas o regiones") era una
actividad y no un beneficio, y todavía tenía la duda "esto lo hace un administrador?". Lo
reescribimos como beneficio ("ampliar la oferta de idiomas y regiones con calidad confiable") y
dejamos la duda para el profesor.

### 2.4 Medio. Trazabilidad rota en una historia

HU0023 "Consultar los idiomas disponibles" estaba en la épica de administración, pero su "Para"
era el impacto de la fila 5, que apuntaba a Gestión de conversaciones. El profesor ya nos había dicho
que un impacto puede ir a varios entregables, pero tiene que quedar escrito así en el mapa; lo
escribimos así.

### 2.5 Alto. El Interlocutor "no opera la aplicación", pero sí la operaba

El impacto decía "sin necesidad de conocer ni operar la aplicación", y en la app alguien toca "Otra
persona" en el celular del usuario y escribe o dicta la respuesta. Cambiamos el impacto a "sin
instalar la aplicación ni crear cuenta", que sí es cierto.

### 2.6 Medio. "Cerrar sesión" antes de "Iniciar sesión"

En la planificación, HU0018 "Cerrar sesión" quedó en el sprint 2 como relleno, y "Iniciar sesión" y
"Registrarme" en el sprint 3. Primero pensamos moverla al sprint 3, pero el profesor nos pidió
priorizar por valor sin excepciones, así que se quedó en el sprint 2.

### 2.7 Medio. "Traducir mi mensaje" como historia

El profesor primero dijo que "procesar mensaje" era un detalle interno (con la analogía del cajero)
y después nombró "traducir el mensaje" en el audio. Lo dejamos para confirmarlo en la reunión.

## 3. Visión contra lo que hace la app

### 3.1 Alto. "Detecta acentos", pero la voz llegaba como texto

La visión decía que TalkLate interpreta jerga local, acentos y variaciones regionales, y había un
impacto de detectar el acento. En la app de ese momento el dictado lo hacía el navegador o el
teclado y llegaba texto; la región de origen se adivinaba por palabras típicas (parce, wey, che),
no por el acento de la voz. Precisamos que hoy reconocemos la variante regional por el vocabulario
y que la detección por audio es trabajo futuro.

### 3.2 Medio. "Tiempo real"

La traducción es por turnos, no simultánea, y el catálogo de patrones dice que tiempo real "puede
requerir streaming/WebSocket". Definimos "tiempo real" como un tiempo máximo por turno (3 s) y nos
pusimos la tarea de medirlo. No lo afirmamos como cumplido sin medirlo.

### 3.3 Medio. "Qwen local" en una app móvil

Si preguntaban si el modelo corre en el celular, la respuesta era que corre en el servidor (en ese
momento el computador de desarrollo con Ollama) y que en producción necesitaría un servidor con GPU
o el respaldo con Claude Sonnet, y con Claude los mensajes salen a un tercero (ver 5.3). Después
Claude en Vertex pasó a ser el motor principal (ADR-020) y Qwen quedó disponible detrás del mismo
puerto.

### 3.4 Bajo. El Customer Journey Map no coincidía con la app

La etapa 2 hablaba de un enlace de recuperación (la app usa un código de 6 dígitos), la etapa 8
decía que la app identifica sola el idioma de la respuesta (se marca a mano "Otra persona") y la
etapa 9 hablaba de calificar la traducción (solo hay reportar). Ajustamos el journey.

## 4. Modelo de dominio contra la base de datos

| Tema | Modelo (`modelo_datos.md`) | Código (`backend/src/db.js`) | Nivel |
| --- | --- | --- | --- |
| Región de un idioma | Un lenguaje tiene una sola región | Un idioma puede tener varias regiones (`lenguaje_region`) | Medio (ADR-008) |
| Reportes | Solo una responsabilidad de Lenguaje | Tabla `reporte` | Medio: el profesor dijo que no es dominio; la explicamos como tabla de soporte |
| Usuario | Sin contraseña ni rol | Tiene `password_hash` y `rol` | Medio: agregarlos al modelo |
| Sesión y recuperación | No existen | Tablas `sesion_revocada` y `recuperacion` | Bajo: tablas técnicas |
| MensajeDestino.mensajeOriginal | Tipo "Texto" | Referencia a MensajeOriginal | Bajo: corregir el modelo |
| Conversacion-RN-2 | El origen se detecta con el primer mensaje de audio | Se detecta con el primero, de texto o voz | Bajo: actualizar la regla |
| Canal | Se fija para toda la conversación | Cada mensaje elige su canal | Bajo |
| Entonaciones | Formal, Informal, Técnico | Neutral, Amigable, Alegre, Preocupado, Enojado, Formal | Bajo |

Julian quedó de revisar el MER contra `db.js` para que el modelo de dominio y la base dijeran lo
mismo. Los nombres de las tablas además chocaban con la regla de idioma (punto 6.1).

## 5. Seguridad y datos personales (`convenciones/seguridad.md`)

5.1, alto: faltaba la matriz de sensibilidad de datos que exige la convención
(`requerimientos/matriz_sensibilidad_datos.md`), y los mensajes son datos personales.

5.2, alto, por la Ley 1581 de 2012: no había aceptación del tratamiento de datos al registrarse, no
se podía eliminar la cuenta (solo las conversaciones) y los mensajes no estaban cifrados en reposo.
Agregamos el consentimiento en el registro y la historia de eliminar la cuenta.

5.3, medio: con el respaldo de Claude el contenido de los mensajes sale a un proveedor externo, y
eso tiene que estar en el consentimiento.

5.4, medio: varias cosas de la convención no se cumplían. El backend imprimía el correo y el código
de recuperación en consola y los logs no eran JSON. CORS estaba abierto a cualquier origen. El
límite de uso solo existía en el login y la regla lo pide sobre todo en traducción. El mensaje "No
encontramos una cuenta asociada a este correo" deja saber qué correos están registrados (lo pide la
regla Usuario-RN-6, pero es un riesgo conocido). Había un solo JWT de 7 días y la convención pide
uno corto con token de refresco. Y la regla dice "ORM, nunca SQL concatenado": el código usaba
consultas parametrizadas, sin inyección, pero sin ORM, así que había que ajustar la regla o el
código.

## 6. Convenciones de código y API

6.1, medio: la regla transversal 1 pide identificadores en inglés y el código usa español
(`traducir`, `conversacion`, `mensaje_original`). Decidimos cambiar la convención porque el dominio
está en español (ADR-009).

6.2, medio: la API no seguía `convenciones/api-rest.md`.

| Convención | Código en ese momento |
| --- | --- |
| Rutas con versión `/api/v1/` | `/api/` sin versión |
| Error con `statusCode`, `error`, `message`, `timestamp`, `path` | Solo `{ "error": "..." }` |
| `201` con cabecera `Location` | `201` sin `Location` |
| `DELETE` responde `204` | Respondía `200` con mensaje |
| `422` para reglas de negocio (por ejemplo, par de idiomas no soportado) | Usaba `400` |
| Listas con paginación (`data`, `pagination`) | Listas sin paginación |
| `GET /health` | `GET /api/salud` |
| Documentación OpenAPI | No existía |

6.3, medio: la regla pide 80 % de cobertura en la lógica de negocio y pruebas en todo PR. Había 19
pruebas en el backend sin medir cobertura y ninguna en el frontend.

6.4, bajo: faltaban `.editorconfig` y `.gitattributes`; `seguimiento/estado_artefactos.csv` estaba
en UTF-8 con BOM (lo pusimos para que Excel mostrara bien las tildes, pero la regla 2 dice sin BOM),
y no había diagramas C4.

## 7. Arquitectura y ADR

7.1, medio: el profesor nos dijo "muéstreme cuáles evaluaron". Los ADR listaban alternativas
razonables que no habíamos evaluado de verdad. Nos propusimos saber por qué se descartó cada una, o
quitar la que no consideramos.

7.2, bajo: `convenciones/patrones-arquitectonicos.md` recomienda Request-Reply con JWT para el MVP y
Circuit Breaker con Retry para el motor de IA, con la traducción literal como degradación aceptable.
Eso es casi lo que hicimos (la cadena de motores y saltar un motor un minuto cuando falla), así que
lo citamos en ADR-002, ADR-004 y ADR-006.

7.3, medio: los umbrales de `drivers.md` (3 segundos, glosario de prueba) no estaban medidos y no
los presentamos como cumplidos.

## 8. Planificación

Las tallas se estiman para una persona y la capacidad usa 2 personas; está bien, solo hay que
decirlo así. El plan original era de 3 semanas con el código base ya hecho; lo cambiamos a 3
sprints de un mes, dedicados a terminar, probar en el celular, cumplir las convenciones de los
puntos 5 y 6 y documentar. El catálogo inicial incluía francés y portugués inactivos, coherente con
el foco en español e inglés de la visión.

## Lo que hicimos primero

Antes de la reunión con el profesor nos concentramos en seis cosas: el acta de la reunión
presencial en `seguimiento/records/`; quitar el "stack por decidir" de `.softverse/estado_fases.json`,
`AGENTS.md`, `convenciones/README.md`, `componentes/especificacion_vistas_ui.md`,
`requerimientos/mapa_impacto.md` y `req.md`; los impactos SMART y los puntos 2.2 a 2.6; la matriz
de sensibilidad y el consentimiento; trabajar con issues, ramas, PR y commits convencionales desde
el sprint 1, y declarar el uso de IA en el marco metodológico.
