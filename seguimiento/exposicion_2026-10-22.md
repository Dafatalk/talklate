# Que le mostramos al profesor el 22/10/2026

Notas que preparamos para la reunion del 22/10/2026. Queriamos mostrar el avance, defender las
decisiones de arquitectura y cerrar con el profesor las validaciones que teniamos abiertas.
Calculamos unos 20 minutos de exposicion mas las preguntas. Lo que aparece aqui es lo que sabiamos
ese dia; despues cambiaron varias cosas (motor de traduccion, voz, base de datos), y eso esta en la
bitacora.

Las fuentes eran `seguimiento/revision_para_sustentacion.md` para los riesgos,
`seguimiento/validar_en_reunion.md` para la lista de validacion y `arquitectura/arquitectura.md`
para la relacion entre drivers, ADR, mecanismos y evidencia. Este documento solo ordena que
deciamos y en que orden.

## 1. Que es TalkLate (1 min)

Una persona conversa con alguien que habla otro idioma: escribe o dicta, y el mensaje se traduce
respetando la variante regional y los modismos, no de forma literal. El MVP se enfoca en espanol e
ingles, por turnos. Ese dia mostrabamos la app funcionando, la arquitectura ya implementada y las
decisiones justificadas contra los requisitos.

## 2. Demo y artefactos (6 a 8 min)

Primero la app en el celular con Expo Go: una conversacion de ida y vuelta con un modismo ("parce",
"wey", "che") para que se viera la variante regional.

Despues la arquitectura hexagonal, que era lo nuevo. Mostramos el diagrama interactivo que sacamos
del codigo con Archify
(`.archify/architecture-talklate-hexagonal-20261022-203500/talklate-hexagonal.html`) y la
estructura de `backend/src/`: `dominio/`, `aplicacion/`, `puertos/`, `adaptadores/` y
`composicion.js`. La idea que queriamos que quedara es que el nucleo (dominio y casos de uso) no
conoce la tecnologia: depende de puertos, y los adaptadores se conectan desde afuera. Cambiar la
base de datos o el motor de traduccion cuesta un adaptador, sin tocar un caso de uso.

Luego la documentacion de arquitectura: el documento maestro (`arquitectura/arquitectura.md`) con
la matriz de drivers, ADR, mecanismos y evidencia, el C4 nivel 3 (`arquitectura/componentes.md`,
C01 a C27) y las vistas de secuencia y despliegue.

Por ultimo las pruebas que teniamos al 23/10: 34 con SQLite (cerca de 97 % de cobertura), 16 de la
API contra SurrealDB 3.0.4, `verificar-surreal.js` 12/12 y el smoke HTTP bien. El Circuit Breaker
ya se probaba con motores falsos.

## 3. Decisiones que defendimos (4 a 5 min)

El profesor nos habia pedido que le mostraramos que alternativas evaluamos, asi que para cada
decision llevamos la alternativa descartada y la razon.

- ADR-013, hexagonal dentro de un monolito modular y no microservicios: tenemos limites claros sin
  el costo de un sistema distribuido, y los microservicios salian perdiendo en RNF-001 (latencia),
  RNF-007 (una base de codigo) y RNF-008 (pruebas).
- ADR-004 y ADR-006, el motor de traduccion: en ese momento la cadena era Qwen local, luego Claude
  Sonnet y al final reglas, con Circuit Breaker y Retry y una traduccion literal como degradacion
  aceptable. Si un motor fallaba, se saltaba al siguiente.
- ADR-009, idioma del codigo: identificadores del dominio en espanol, porque el dominio del negocio
  esta en espanol; preferimos ajustar la convencion antes que forzar el ingles.
- ADR-008, Lenguaje y Region: relacion muchos a muchos mas las tablas de soporte (reporte,
  sesiones y recuperacion), para que el modelo de dominio y la base digan lo mismo.

## 4. Lo que queriamos validar con el profesor (3 a 4 min)

De la lista de `seguimiento/validar_en_reunion.md`, lo que nos bloqueaba:

- ADR-012, SurrealDB o PostgreSQL. Con la hexagonal el cambio era barato (un adaptador, talla L) y
  queriamos su visto bueno para seguir con SurrealDB como fuente de verdad. El analisis estaba en
  `arquitectura/revision_recomendaciones.md`, punto 5.
- En el mapa de impacto, confirmar los impactos SMART y que la IA ya no fuera actor.
- En historias, "Traducir mi mensaje" como HU0003 y HU0026 "Eliminar mi cuenta" (Ley 1581,
  derecho al olvido).
- En metodologia, que aceptara la prueba de concepto del 14/10 como spike autorizado y el flujo de
  issue, rama y PR desde el sprint 1, y confirmar el acta de la reunion presencial.
- En alcance, que "tiempo real" es por turno y que en el MVP el acento se reconoce por vocabulario
  y no por el sonido.

## 5. Pendientes y riesgos (2 min)

Preferiamos decirlos nosotros antes de que salieran en las preguntas:

- Los drivers DRV-01 (latencia de 3 s o menos) y DRV-02 (calidad con un glosario aparte) no
  estaban medidos con Qwen. La medicion que habia usaba el motor de reglas y no contaba como
  evidencia.
- Qwen corria en el servidor y no en el celular. En produccion iba a necesitar un servidor con GPU
  o el respaldo con Claude, y en ese caso los mensajes salian a un tercero y habia que pedir
  consentimiento.
- El uso de IA ya estaba declarado en el marco metodologico, y podiamos explicar cada parte del
  codigo y cada decision.
- La matriz de sensibilidad y el consentimiento iban encaminados; el cifrado en reposo no tenia
  politica de rotacion de claves.

## 6. Proximos pasos (1 min)

Teniamos 3 sprints, del 19/10/2026 al 08/01/2027, para terminar, medir, cumplir las convenciones de
seguridad y API y documentar. El orden inmediato era la medicion con Qwen (glosario de unos 40
modismos ES-CO / EN-US), la decision de SurrealDB o PostgreSQL con el profesor y despues el
despliegue y las metricas.

## Preguntas que esperabamos

- Quien escribio el codigo: usamos un asistente de IA, esta declarado, y podemos explicar cada
  decision y cada parte; si hace falta lo mostramos en vivo.
- Si el modelo corre en el celular: no, en el servidor (en ese momento el equipo de desarrollo con
  Ollama).
- Si detectamos el acento: hoy reconocemos la variante regional por el vocabulario; por audio es
  trabajo futuro.
- Si cumplimos los 3 segundos: no lo habiamos medido con Qwen y no lo ibamos a afirmar.
- Por que hexagonal y no microservicios: los mismos limites y la misma facilidad de prueba, sin el
  costo de operar algo distribuido.
