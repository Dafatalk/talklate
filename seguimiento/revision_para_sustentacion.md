# Revision del proyecto contra SoftVerse (14/10/2026)

El 14/10/2026 revisamos todo el proyecto buscando contradicciones: cosas que un documento afirma y
otro desmiente, o que el codigo no cumple. El profesor Farid nos habia advertido que los jurados
buscan justamente eso. Revisamos `contexto.md`, `requerimientos/`, `arquitectura/`,
`componentes/`, `convenciones/`, `seguimiento/`, el Excel del mapa de impacto, el historial de git
y el codigo de `backend/` y `frontend/`.

Clasificamos cada hallazgo como alto (podia tumbar la sustentacion), medio (pregunta incomoda) o
bajo (detalle). Este documento es el registro de esa revision; lo que corregimos despues esta al
final de cada punto y en la bitacora.

## Que corregimos (issue #1, rama `fix/1-revision-sustentacion`)

Casi todo quedo corregido en el issue #1. El historial de git contra la metodologia (1.1) lo
corregimos desde ese momento: issue #1, rama fix, commits convencionales, PR, un issue por historia
y la prueba de concepto documentada como spike en `marco_metodologico.md`. El uso de IA (1.2) quedo
declarado en la seccion 7 del marco metodologico. Las fases y el "stack por decidir" (1.3) los
arreglamos en `.softverse/estado_fases.json`, `AGENTS.md`, las convenciones, las vistas y el acta
`records/2026-10-14-reunion-presencial.md`. Las dos versiones del mapa (1.4) quedaron en una sola,
con el `.md` generado desde el Excel.

En el mapa de impacto (2.1 a 2.5) dejamos un objetivo SMART con indicador por impacto en la
columna H del Excel y la historia del Interlocutor como "sin instalar la app ni crear cuenta", con
una pista en `TranslatorInput`. El punto 2.6 (Cerrar sesion) lo revertimos por indicacion del
profesor: va en el sprint 2 por valor, sin mirar dependencias. El 2.7 (Traducir como historia)
quedo para validarlo con el.

Tambien corregimos la vision y el journey (3.1 a 3.4), el modelo de dominio en el `.md` (faltaba el
Excel del modelo y el MER, que le tocaban a Julian), la seguridad y los datos (5.1 a 5.4), el idioma
del codigo con ADR-009, la API con `backend/openapi.yaml`, las pruebas con cobertura medida y CI,
y detalles como `.editorconfig`, `.gitattributes`, el CSV sin BOM y los diagramas C4. Los ADR y
drivers (7.1 a 7.3) quedaron corregidos, salvo la medicion, y la planificacion (8) tambien.

---

## 1. Coherencia metodologica

### 1.1 Alto. El historial de git contradecia la metodologia

Las convenciones (`convenciones/git-versionamiento.md`) dicen GitFlow con ramas
`feature/{issue}-...`, issue primero, PR con revision cruzada y commits convencionales
(`feat(traductor): ... (#12)`). En el repo no habia issues, ramas feature ni PR: todo se habia
subido directo a `develop` con mensajes en otro formato. Ademas el plan decia que el sprint 1
empezaba el 19/10/2026, pero el backend y el frontend completos estaban en commits del 14/10.

La pregunta que esperabamos era: "Dicen que trabajaron con Scrum en 3 sprints desde el 19 de
octubre, pero el codigo ya estaba el 14. Muestren los issues y los PR de cada historia."

Decidimos trabajar desde el sprint 1 como dice la convencion (un issue por historia, una rama por
issue, PR revisado por el otro y commits con `(#N)`) y presentar lo del 14/10 como spike o prueba
de concepto, que es un artefacto que la lista de etapas ya contempla. Si no ibamos a usar GitFlow
habia que cambiar la convencion; lo que no podia pasar era que dijera una cosa y el repo otra.

### 1.2 Alto. El uso de IA se ve en el repositorio

La mayoria de los commits tenian como autor a "Claude" o la linea "Co-Authored-By: Claude", y el
profesor nos habia advertido que los jurados revisan el uso de IA. La pregunta obvia es quien
escribio el codigo.

Decidimos no ocultarlo y declararlo en el marco metodologico: que usamos un asistente de IA, para
que tareas y como revisamos lo que producia. Lo que si nos toca es poder explicar cada parte del
codigo y cada decision, asi que antes de la sustentacion repasamos el backend y el frontend. Desde
ahi los commits los hacemos nosotros con lo que entendemos y revisamos.

### 1.3 Alto. Las fases del framework decian que el codigo no deberia existir

`.softverse/estado_fases.json` tenia F2 desbloqueada, F3 bloqueada y F6 a F8 bloqueadas.
`AGENTS.md`, `convenciones/README.md`, `componentes/especificacion_vistas_ui.md` y
`requerimientos/mapa_impacto.md` decian que el stack no estaba decidido y que no habia template. Ya
habia stack, template y codigo.

Si nos preguntaban como construimos si el framework bloquea la construccion hasta cerrar la
arquitectura, la respuesta es que el profesor nos autorizo a empezar ("primero hacer y luego
argumentar"). Para que eso quedara registrado faltaba el acta de la reunion presencial en
`seguimiento/records/`, donde solo estaba la del 15/08. La agregamos y actualizamos esos
documentos.

### 1.4 Medio. Dos versiones distintas del mapa de impacto

`requerimientos/mapa_impacto.md` y `requerimientos/req.md` seguian con la version vieja: la IA
como actor, 10 entregables viejos y sin Interlocutor ni Administrador. El Excel tenia la version
nueva con 6 epicas, 25 historias y los actores Interlocutor y Administrador. Decidimos que el Excel
es la fuente y regeneramos los `.md`. Tambien preparamos la explicacion de por que la IA dejo de ser
actor: no es una persona que obtenga un beneficio, es parte del sistema.

## 2. Mapa de impacto e historias

### 2.1 Alto. Los impactos no eran SMART

El profesor insistio en que cada impacto es un objetivo SMART, y ninguno tenia medida ni plazo. El
Why era el parrafo de la vision y no un objetivo medible. Le agregamos a cada impacto un indicador y
un plazo, del estilo "que el 80 % de los mensajes de prueba con modismos se traduzcan con su
equivalente cultural al terminar la liberacion 1", y un Why medible sobre cuantos usuarios de
prueba logran sostener una conversacion completa con alguien que habla otro idioma.

### 2.2 Medio. Impactos casi repetidos

Las filas 5 ("comunicarse de inmediato sin repetir la configuracion de idioma en cada mensaje") y 6
("conversar de forma fluida y continua sin reconfigurar los idiomas") decian practicamente lo mismo
y apuntaban a la misma epica. Los diferenciamos: uno trata de empezar rapido y el otro de mantener
el contexto de la charla.

### 2.3 Medio. El impacto del Administrador estaba escrito como funcion

La fila 12 ("gestionar la configuracion de la aplicacion a nivel de idiomas o regiones") era una
actividad y no un beneficio, y todavia tenia la duda "esto lo hace un administrador?". Lo
reescribimos como beneficio ("ampliar la oferta de idiomas y regiones con calidad confiable") y
dejamos la duda para el profesor.

### 2.4 Medio. Trazabilidad rota en una historia

HU0023 "Consultar los idiomas disponibles" estaba en la epica de administracion, pero su "Para"
era el impacto de la fila 5, que apuntaba a Gestion de conversaciones. El profesor ya nos habia dicho
que un impacto puede ir a varios entregables, pero tiene que quedar escrito asi en el mapa; lo
escribimos asi.

### 2.5 Alto. El Interlocutor "no opera la aplicacion", pero si la operaba

El impacto decia "sin necesidad de conocer ni operar la aplicacion", y en la app alguien toca "Otra
persona" en el celular del usuario y escribe o dicta la respuesta. Cambiamos el impacto a "sin
instalar la aplicacion ni crear cuenta", que si es cierto.

### 2.6 Medio. "Cerrar sesion" antes de "Iniciar sesion"

En la planificacion, HU0018 "Cerrar sesion" quedo en el sprint 2 como relleno, y "Iniciar sesion" y
"Registrarme" en el sprint 3. Primero pensamos moverla al sprint 3, pero el profesor nos pidio
priorizar por valor sin excepciones, asi que se quedo en el sprint 2.

### 2.7 Medio. "Traducir mi mensaje" como historia

El profesor primero dijo que "procesar mensaje" era un detalle interno (con la analogia del cajero)
y despues nombro "traducir el mensaje" en el audio. Lo dejamos para confirmarlo en la reunion.

## 3. Vision contra lo que hace la app

### 3.1 Alto. "Detecta acentos", pero la voz llegaba como texto

La vision decia que TalkLate interpreta jerga local, acentos y variaciones regionales, y habia un
impacto de detectar el acento. En la app de ese momento el dictado lo hacia el navegador o el
teclado y llegaba texto; la region de origen se adivinaba por palabras tipicas (parce, wey, che),
no por el acento de la voz. Precisamos que hoy reconocemos la variante regional por el vocabulario
y que la deteccion por audio es trabajo futuro.

### 3.2 Medio. "Tiempo real"

La traduccion es por turnos, no simultanea, y el catalogo de patrones dice que tiempo real "puede
requerir streaming/WebSocket". Definimos "tiempo real" como un tiempo maximo por turno (3 s) y nos
pusimos la tarea de medirlo. No lo afirmamos como cumplido sin medirlo.

### 3.3 Medio. "Qwen local" en una app movil

Si preguntaban si el modelo corre en el celular, la respuesta era que corre en el servidor (en ese
momento el computador de desarrollo con Ollama) y que en produccion necesitaria un servidor con GPU
o el respaldo con Claude Sonnet, y con Claude los mensajes salen a un tercero (ver 5.3). Despues
Claude en Vertex paso a ser el motor principal (ADR-020) y Qwen quedo disponible detras del mismo
puerto.

### 3.4 Bajo. El Customer Journey Map no coincidia con la app

La etapa 2 hablaba de un enlace de recuperacion (la app usa un codigo de 6 digitos), la etapa 8
decia que la app identifica sola el idioma de la respuesta (se marca a mano "Otra persona") y la
etapa 9 hablaba de calificar la traduccion (solo hay reportar). Ajustamos el journey.

## 4. Modelo de dominio contra la base de datos

| Tema | Modelo (`modelo_datos.md`) | Codigo (`backend/src/db.js`) | Nivel |
| --- | --- | --- | --- |
| Region de un idioma | Un lenguaje tiene una sola region | Un idioma puede tener varias regiones (`lenguaje_region`) | Medio (ADR-008) |
| Reportes | Solo una responsabilidad de Lenguaje | Tabla `reporte` | Medio: el profesor dijo que no es dominio; la explicamos como tabla de soporte |
| Usuario | Sin contrasena ni rol | Tiene `password_hash` y `rol` | Medio: agregarlos al modelo |
| Sesion y recuperacion | No existen | Tablas `sesion_revocada` y `recuperacion` | Bajo: tablas tecnicas |
| MensajeDestino.mensajeOriginal | Tipo "Texto" | Referencia a MensajeOriginal | Bajo: corregir el modelo |
| Conversacion-RN-2 | El origen se detecta con el primer mensaje de audio | Se detecta con el primero, de texto o voz | Bajo: actualizar la regla |
| Canal | Se fija para toda la conversacion | Cada mensaje elige su canal | Bajo |
| Entonaciones | Formal, Informal, Tecnico | Neutral, Amigable, Alegre, Preocupado, Enojado, Formal | Bajo |

Julian quedo de revisar el MER contra `db.js` para que el modelo de dominio y la base dijeran lo
mismo. Los nombres de las tablas ademas chocaban con la regla de idioma (punto 6.1).

## 5. Seguridad y datos personales (`convenciones/seguridad.md`)

5.1, alto: faltaba la matriz de sensibilidad de datos que exige la convencion
(`requerimientos/matriz_sensibilidad_datos.md`), y los mensajes son datos personales.

5.2, alto, por la Ley 1581 de 2012: no habia aceptacion del tratamiento de datos al registrarse, no
se podia eliminar la cuenta (solo las conversaciones) y los mensajes no estaban cifrados en reposo.
Agregamos el consentimiento en el registro y la historia de eliminar la cuenta.

5.3, medio: con el respaldo de Claude el contenido de los mensajes sale a un proveedor externo, y
eso tiene que estar en el consentimiento.

5.4, medio: varias cosas de la convencion no se cumplian. El backend imprimia el correo y el codigo
de recuperacion en consola y los logs no eran JSON. CORS estaba abierto a cualquier origen. El
limite de uso solo existia en el login y la regla lo pide sobre todo en traduccion. El mensaje "No
encontramos una cuenta asociada a este correo" deja saber que correos estan registrados (lo pide la
regla Usuario-RN-6, pero es un riesgo conocido). Habia un solo JWT de 7 dias y la convencion pide
uno corto con token de refresco. Y la regla dice "ORM, nunca SQL concatenado": el codigo usaba
consultas parametrizadas, sin inyeccion, pero sin ORM, asi que habia que ajustar la regla o el
codigo.

## 6. Convenciones de codigo y API

6.1, medio: la regla transversal 1 pide identificadores en ingles y el codigo usa espanol
(`traducir`, `conversacion`, `mensaje_original`). Decidimos cambiar la convencion porque el dominio
esta en espanol (ADR-009).

6.2, medio: la API no seguia `convenciones/api-rest.md`.

| Convencion | Codigo en ese momento |
| --- | --- |
| Rutas con version `/api/v1/` | `/api/` sin version |
| Error con `statusCode`, `error`, `message`, `timestamp`, `path` | Solo `{ "error": "..." }` |
| `201` con cabecera `Location` | `201` sin `Location` |
| `DELETE` responde `204` | Respondia `200` con mensaje |
| `422` para reglas de negocio (por ejemplo, par de idiomas no soportado) | Usaba `400` |
| Listas con paginacion (`data`, `pagination`) | Listas sin paginacion |
| `GET /health` | `GET /api/salud` |
| Documentacion OpenAPI | No existia |

6.3, medio: la regla pide 80 % de cobertura en la logica de negocio y pruebas en todo PR. Habia 19
pruebas en el backend sin medir cobertura y ninguna en el frontend.

6.4, bajo: faltaban `.editorconfig` y `.gitattributes`; `seguimiento/estado_artefactos.csv` estaba
en UTF-8 con BOM (lo pusimos para que Excel mostrara bien las tildes, pero la regla 2 dice sin BOM),
y no habia diagramas C4.

## 7. Arquitectura y ADR

7.1, medio: el profesor nos dijo "muestreme cuales evaluaron". Los ADR listaban alternativas
razonables que no habiamos evaluado de verdad. Nos propusimos saber por que se descarto cada una, o
quitar la que no consideramos.

7.2, bajo: `convenciones/patrones-arquitectonicos.md` recomienda Request-Reply con JWT para el MVP y
Circuit Breaker con Retry para el motor de IA, con la traduccion literal como degradacion aceptable.
Eso es casi lo que hicimos (la cadena de motores y saltar un motor un minuto cuando falla), asi que
lo citamos en ADR-002, ADR-004 y ADR-006.

7.3, medio: los umbrales de `drivers.md` (3 segundos, glosario de prueba) no estaban medidos y no
los presentamos como cumplidos.

## 8. Planificacion

Las tallas se estiman para una persona y la capacidad usa 2 personas; esta bien, solo hay que
decirlo asi. El plan original era de 3 semanas con el codigo base ya hecho; lo cambiamos a 3
sprints de un mes, dedicados a terminar, probar en el celular, cumplir las convenciones de los
puntos 5 y 6 y documentar. El catalogo inicial incluia frances y portugues inactivos, coherente con
el foco en espanol e ingles de la vision.

## Lo que hicimos primero

Antes de la reunion con el profesor nos concentramos en seis cosas: el acta de la reunion
presencial en `seguimiento/records/`; quitar el "stack por decidir" de `.softverse/estado_fases.json`,
`AGENTS.md`, `convenciones/README.md`, `componentes/especificacion_vistas_ui.md`,
`requerimientos/mapa_impacto.md` y `req.md`; los impactos SMART y los puntos 2.2 a 2.6; la matriz
de sensibilidad y el consentimiento; trabajar con issues, ramas, PR y commits convencionales desde
el sprint 1, y declarar el uso de IA en el marco metodologico.
