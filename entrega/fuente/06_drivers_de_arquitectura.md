# 6. Drivers de arquitectura - TalkLate

**Fase 3 - Arquitectura**

**Versión:** 1.0 (29/10/2026)

Los drivers no los escribimos al final para justificar lo que ya estaba hecho. Salieron de releer los requisitos no funcionales preguntándonos cuáles de verdad nos obligaban a escoger una tecnología en vez de otra. La pista nos la dio el profesor en la reunión presencial de octubre, cuando puso como ejemplo de driver "traducir un mensaje en un tiempo máximo" y nos pidió que cada ADR explicara cómo se garantiza; de ahí salió DRV-01. DRV-02 viene directo de la visión: si TalkLate traduce literal, no tiene razón de ser. Otros aparecieron por la forma en que trabajamos. Somos dos personas, y por eso pesan DRV-07 (una sola base de código) y DRV-08 (poder probar sin internet ni claves). DRV-03 sale de la Ley 1581 de 2012 y de la matriz de sensibilidad de datos, y DRV-06 se volvió más importante cuando pasamos la traducción y la voz a servicios que cobran por uso. Algunos drivers todavía no los podemos dar por cumplidos (el tiempo y la calidad con el motor de producción están sin medir), y preferimos dejarlo dicho en la tabla de la sección 2.

Un driver es un requisito que obliga a tomar decisiones de arquitectura. Cada driver tiene una meta medible, la forma de medirla y las decisiones (ADR, `11_decisiones_de_arquitectura_ADR.md`) que lo responden. Los dos que definen el producto son DRV-01 (tiempo por turno) y DRV-02 (calidad cultural y emocional).

## 1. Drivers

| ID | Driver | Meta medible | Origen |
| --- | --- | --- | --- |
| DRV-01 | Tiempo de respuesta por turno | Texto: 3 s o menos (p95). Voz: 5 s o menos, contando transcripción y audio de salida | RNF-001, visión |
| DRV-02 | Calidad cultural y emocional | 80 % de los modismos del glosario con su equivalente cultural; la emoción detectada se escucha en la voz de salida | RNF-002, RNF-010, visión |
| DRV-03 | Privacidad de los datos | 0 accesos a datos de otro usuario; mensajes cifrados en reposo; logs sin datos personales; consentimiento y borrado de cuenta (Ley 1581 de 2012) | RNF-003 |
| DRV-04 | Crecimiento de idiomas | Agregar un idioma o una región sin cambiar código | RNF-004, impacto del Administrador |
| DRV-05 | Continuidad ante fallas de IA | Si falla un motor de traducción o de voz, el servicio sigue con el siguiente | RNF-005 |
| DRV-06 | Costo y abuso | Whisper local sin costo por mensaje; la traducción (Claude en Vertex) y la voz (ElevenLabs) cuestan por uso, por eso hay límite de 30 mensajes por minuto y 40 voces por minuto por usuario | RNF-006 |
| DRV-07 | Una base de código para varias plataformas | Mismo código para iOS, Android y web | RNF-007 |
| DRV-08 | Facilidad de prueba y mantenimiento | Reglas probadas sin internet ni claves; cobertura de 80 % o más; reglas de dependencia entre capas verificables con dependency-cruiser | RNF-008, RNF-009 |

## 2. Cómo se responde y cómo se comprueba

| Driver | Decisiones | Cómo se mide | Resultado actual |
| --- | --- | --- | --- |
| DRV-01 | ADR-002 (REST por turno), ADR-004 (motores en cadena), ADR-014 (voz con Whisper), ADR-019 (voz en la nube), ADR-020 (traducción con Claude en Vertex) | `npm run medir` (texto) y `npm run medir:voz` (voz) en `backend/`; evento de log `traduccion` con `duracion_ms` | Pendiente: medir con los motores de producción (Claude en Vertex, Whisper y ElevenLabs) en el equipo de despliegue; Claude y ElevenLabs son llamadas a la nube y su latencia hay que comprobarla |
| DRV-02 | ADR-004 (prompt de equivalencia cultural), ADR-014 (entonación por texto y voz), ADR-015 y ADR-019 (voz con emoción), ADR-020 (transcreación cultural) | `npm run medir` con un glosario de prueba separado del usado para construir las reglas; prueba de escucha con usuarios | El motor de reglas logra 14 de 15 modismos; el resultado que cuenta para el driver es el del motor de producción (Claude en Vertex) con un glosario separado, que está pendiente |
| DRV-03 | ADR-006 (autenticación), ADR-010 (seguridad y datos personales), ADR-018 (Trivy) | Pruebas de integración y unitarias de seguridad; escaneo de Trivy en cada pull request y cada semana | Cumple: aislamiento entre usuarios, cifrado en reposo, consentimiento, borrado de cuenta y logs sin datos personales. Ojo: el texto sale a terceros (Google Cloud para traducir y ElevenLabs para la voz); ver `17_politica_tratamiento_datos.md` |
| DRV-04 | ADR-003 (capas), ADR-008 (modelo de dominio) | Prueba del administrador que activa un idioma y agrega una región | Cumple |
| DRV-05 | ADR-004 (Circuit Breaker), ADR-015 (cadena de voz) | `backend/test/motores.test.js` | Cumple de forma parcial: si Claude (Vertex) falla se pasa a las reglas, que solo adaptan los modismos que conocen y sin coincidencias responden un error claro; en la voz, ElevenLabs, luego Azure, luego OpenAI y por último la voz del celular (ver ADR-020) |
| DRV-06 | ADR-004, ADR-010, ADR-016 | Límites en `src/adaptadores/http/limites.js` y pruebas de seguridad | Cumple |
| DRV-07 | ADR-001 (Expo) | Compilación web y ejecución en Expo Go | Cumple en web y en Expo Go |
| DRV-08 | ADR-002, ADR-003, ADR-013 (hexagonal), ADR-017 (pirámide de pruebas) | Pirámide de pruebas en CI: unitarias, integración con `npm run coverage`, punta a punta de la API y de la app web; `npm run arch:check` (dependency-cruiser) para las capas | Cumple: 78 unitarias, 29 de integración (18 de la API contra SQLite y SurrealDB) y 4 de punta a punta; cobertura de líneas de 96.5 %; `arch:check` sin violaciones |
