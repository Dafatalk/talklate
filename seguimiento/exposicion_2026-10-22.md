# Qué le mostramos al profesor el 22/10/2026

Notas que preparamos para la reunión del 22/10/2026. Queríamos mostrar el avance, defender las
decisiones de arquitectura y cerrar con el profesor las validaciones que teníamos abiertas.
Calculamos unos 20 minutos de exposición más las preguntas. Lo que aparece aquí es lo que sabíamos
ese día; después cambiaron varias cosas (motor de traducción, voz, base de datos), y eso está en la
bitácora.

Las fuentes eran `seguimiento/revision_para_sustentacion.md` para los riesgos,
`seguimiento/validar_en_reunion.md` para la lista de validación y `arquitectura/arquitectura.md`
para la relación entre drivers, ADR, mecanismos y evidencia. Este documento solo ordena qué
decíamos y en qué orden.

## 1. Qué es TalkLate (1 min)

Una persona conversa con alguien que habla otro idioma: escribe o dicta, y el mensaje se traduce
respetando la variante regional y los modismos, no de forma literal. El MVP se enfoca en español e
inglés, por turnos. Ese día mostrábamos la app funcionando, la arquitectura ya implementada y las
decisiones justificadas contra los requisitos.

## 2. Demo y artefactos (6 a 8 min)

Primero la app en el celular con Expo Go: una conversación de ida y vuelta con un modismo ("parce",
"wey", "che") para que se viera la variante regional.

Después la arquitectura hexagonal, que era lo nuevo. Mostramos el diagrama interactivo que sacamos
del código con Archify
(`.archify/architecture-talklate-hexagonal-20261022-203500/talklate-hexagonal.html`) y la
estructura de `backend/src/`: `dominio/`, `aplicacion/`, `puertos/`, `adaptadores/` y
`composicion.js`. La idea que queríamos que quedara es que el núcleo (dominio y casos de uso) no
conoce la tecnología: depende de puertos, y los adaptadores se conectan desde afuera. Cambiar la
base de datos o el motor de traducción cuesta un adaptador, sin tocar un caso de uso.

Luego la documentación de arquitectura: el documento maestro (`arquitectura/arquitectura.md`) con
la matriz de drivers, ADR, mecanismos y evidencia, el C4 nivel 3 (`arquitectura/componentes.md`,
C01 a C27) y las vistas de secuencia y despliegue.

Por último las pruebas que teníamos al 23/10: 34 con SQLite (cerca de 97 % de cobertura), 16 de la
API contra SurrealDB 3.0.4, `verificar-surreal.js` 12/12 y el smoke HTTP bien. El Circuit Breaker
ya se probaba con motores falsos.

## 3. Decisiones que defendimos (4 a 5 min)

El profesor nos había pedido que le mostráramos qué alternativas evaluamos, así que para cada
decisión llevamos la alternativa descartada y la razón.

- ADR-013, hexagonal dentro de un monolito modular y no microservicios: tenemos límites claros sin
  el costo de un sistema distribuido, y los microservicios salían perdiendo en RNF-001 (latencia),
  RNF-007 (una base de código) y RNF-008 (pruebas).
- ADR-004 y ADR-006, el motor de traducción: en ese momento la cadena era Qwen local, luego Claude
  Sonnet y al final reglas, con Circuit Breaker y Retry y una traducción literal como degradación
  aceptable. Si un motor fallaba, se saltaba al siguiente.
- ADR-009, idioma del código: identificadores del dominio en español, porque el dominio del negocio
  está en español; preferimos ajustar la convención antes que forzar el inglés.
- ADR-008, Lenguaje y Región: relación muchos a muchos más las tablas de soporte (reporte,
  sesiones y recuperación), para que el modelo de dominio y la base digan lo mismo.

## 4. Lo que queríamos validar con el profesor (3 a 4 min)

De la lista de `seguimiento/validar_en_reunion.md`, lo que nos bloqueaba:

- ADR-012, SurrealDB o PostgreSQL. Con la hexagonal el cambio era barato (un adaptador, talla L) y
  queríamos su visto bueno para seguir con SurrealDB como fuente de verdad. El análisis estaba en
  `arquitectura/revision_recomendaciones.md`, punto 5.
- En el mapa de impacto, confirmar los impactos SMART y que la IA ya no fuera actor.
- En historias, "Traducir mi mensaje" como HU0003 y HU0026 "Eliminar mi cuenta" (Ley 1581,
  derecho al olvido).
- En metodología, que aceptara la prueba de concepto del 14/10 como spike autorizado y el flujo de
  issue, rama y PR desde el sprint 1, y confirmar el acta de la reunión presencial.
- En alcance, que "tiempo real" es por turno y que en el MVP el acento se reconoce por vocabulario
  y no por el sonido.

## 5. Pendientes y riesgos (2 min)

Preferíamos decirlos nosotros antes de que salieran en las preguntas:

- Los drivers DRV-01 (latencia de 3 s o menos) y DRV-02 (calidad con un glosario aparte) no
  estaban medidos con Qwen. La medición que había usaba el motor de reglas y no contaba como
  evidencia.
- Qwen corría en el servidor y no en el celular. En producción iba a necesitar un servidor con GPU
  o el respaldo con Claude, y en ese caso los mensajes salían a un tercero y había que pedir
  consentimiento.
- El uso de IA ya estaba declarado en el marco metodológico, y podíamos explicar cada parte del
  código y cada decisión.
- La matriz de sensibilidad y el consentimiento iban encaminados; el cifrado en reposo no tenía
  política de rotación de claves.

## 6. Próximos pasos (1 min)

Teníamos 3 sprints, del 19/10/2026 al 08/01/2027, para terminar, medir, cumplir las convenciones de
seguridad y API y documentar. El orden inmediato era la medición con Qwen (glosario de unos 40
modismos ES-CO / EN-US), la decisión de SurrealDB o PostgreSQL con el profesor y después el
despliegue y las métricas.

## Preguntas que esperábamos

- Quién escribió el código: usamos un asistente de IA, está declarado, y podemos explicar cada
  decisión y cada parte; si hace falta lo mostramos en vivo.
- Si el modelo corre en el celular: no, en el servidor (en ese momento el equipo de desarrollo con
  Ollama).
- Si detectamos el acento: hoy reconocemos la variante regional por el vocabulario; por audio es
  trabajo futuro.
- Si cumplimos los 3 segundos: no lo habíamos medido con Qwen y no lo íbamos a afirmar.
- Por qué hexagonal y no microservicios: los mismos límites y la misma facilidad de prueba, sin el
  costo de operar algo distribuido.
