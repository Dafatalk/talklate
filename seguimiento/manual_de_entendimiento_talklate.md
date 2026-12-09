# Manual de entendimiento de TalkLate

Versión 2.0 (04/12/2026). La primera versión es del 12/11/2026.

Son nuestras notas de estudio del producto: qué es TalkLate, para quién, qué prometimos en el mapa
de impacto, las historias y los requisitos, qué hace hoy la app y cómo organizamos el trabajo. La
parte técnica (recorrido de un mensaje, arquitectura, traducción, voz, datos, seguridad y pruebas)
está en `guia_tecnica_para_exponer.md`. El detalle formal está en la entrega: 01 visión, 02 mapa de
impacto, 03 historias, 04 criterios, 05 requisitos, 14 sprints y 15 liberaciones.

Cada cosa del proyecto tiene un identificador que sirve para buscarla en la entrega: HU es historia
de usuario, REQ requisito funcional, RNF requisito no funcional, DRV driver de arquitectura, ADR
decisión de arquitectura y RN regla de negocio.

## 1. Qué es TalkLate

Es una app móvil en la que dos personas que hablan idiomas distintos conversan, y cada mensaje se
traduce conservando la intención, el tono y los modismos. Los traductores comunes traducen bien lo
literal pero fallan con la jerga: si alguien de Medellín dice "hay que ponerse las pilas con el
trabajo", la traducción literal sale como "we have to put on the batteries", que no significa nada.
Lo natural en inglés es "we need to get cracking on the work", y esa es la respuesta que busca
TalkLate.

Lo que lo hace distinto es que adapta el mensaje a una región concreta (en el MVP, español de
Antioquia e inglés de New York), entiende el tono (neutral, amigable, alegre, preocupado, enojado o
formal) por las palabras y, si el mensaje es hablado, por cómo se dijo; la traducción se puede
escuchar con una voz que imita la emoción y el acento de la región, y cuando adapta un modismo lo
explica con una nota cultural.

Lo que no es, y conviene decirlo antes de que lo pregunten: no es traducción simultánea (tiempo
real quiere decir por turno, con una meta de 3 s en texto y 5 s en voz); no reconoce el acento por
el sonido, sino la región por el vocabulario ("parce", "wey", "che", "mate"); solo tiene español e
inglés, y no comparte ni exporta conversaciones, no edita el perfil ni clona la voz del usuario. El
catálogo tiene exactamente dos idiomas y dos regiones; otros idiomas los puede agregar el
administrador desde la app.

## 2. Actores

El Cliente Traductor es la persona con cuenta: se registra, crea conversaciones, escribe o habla,
lee y escucha la traducción, revisa su historial, reporta malas traducciones y puede borrar su
cuenta. El Interlocutor es la otra persona y no tiene cuenta ni app: el Cliente marca "Otra
persona", le pasa el celular y su respuesta se traduce al idioma del Cliente. El Administrador es
una cuenta con rol `admin` que revisa los reportes y gestiona idiomas y regiones.

## 3. Mapa de impacto

El proyecto no empezó por la tecnología sino por para qué sirve y para quién. Armamos el mapa de
impacto (Gojko Adzic) en vivo con el profesor Farid: Why (objetivo), Who (actores), How (impacto,
el beneficio de cada actor) y What (entregable, la épica que se abre en historias).

El objetivo SMART es que al cierre de la liberación 3 (08/01/2027) al menos 10 personas de prueba
sostengan cada una una conversación de 10 mensajes o más con alguien que habla otro idioma, con
menos del 20 % de traducciones reportadas como malas y 3 segundos o menos por traducción (p95).
Ya mostramos la app a estudiantes de idiomas de la universidad y el feedback fue positivo: nos
dijeron que serviría en varios países para que personas que no son técnicas logren traducciones
más exactas. Lo que nos falta es dejar registradas las cifras del objetivo.

Los 10 impactos, de mayor a menor valor:

| # | Valor | Actor | Impacto | Historias |
| --- | --- | --- | --- | --- |
| 1 | Alta | Cliente | Interactuar fácil y rápido con quien habla otro idioma, conservando contexto cultural, tono y modismos | HU0003, HU0002, HU0001 |
| 2 | Alta | Cliente | Sostener una conversación natural, hablando y escuchando como en su idioma | HU0004, HU0005 |
| 3 | Alta | Cliente | Empezar a conversar en menos de un minuto, configurando una sola vez y sin decir su idioma | HU0006, HU0007, HU0023 |
| 4 | Alta | Cliente | Mantener el contexto de toda la charla sin reconfigurar | HU0008, HU0009, HU0010 |
| 5 | Alta | Interlocutor | Participar en su idioma sin instalar la app ni crear cuenta | HU0019, HU0020 |
| 6 | Media | Cliente | Aprender y ganar confianza con conversaciones pasadas | HU0011 a HU0014 |
| 7 | Media | Cliente | Tener sus conversaciones en una cuenta segura que solo él ve | HU0015 a HU0018, HU0026 |
| 8 | Media | Cliente | Ayudar a mejorar el servicio señalando traducciones malas | HU0021 |
| 9 | Baja | Administrador | Decidir qué mejorar a partir de los reportes | HU0022 |
| 10 | Baja | Administrador | Ampliar idiomas y regiones activando solo los que ya traducen bien | HU0024, HU0025 |

La IA no es actor porque un actor es una persona que obtiene un beneficio; la IA es parte del
sistema (ADR-004 y ADR-020). La trazabilidad va del impacto a la épica, la historia, el requisito,
el driver, el ADR, el componente y la prueba. Un ejemplo completo: el impacto 1, la épica
Traducción de mensajes, HU0003, REQ-TRAD-003, DRV-02, ADR-004 y ADR-020, `aplicacion/traduccion.js`
con `prompt.js` y `glosario.json`, y la prueba de navegador con "Hay que ponerse las pilas con el
trabajo".

## 4. Historias de usuario

Son 26 historias en 6 épicas y 3 sprints de 120 horas (6, 12 y 8 historias). Las tallas son XS 4
h, S 8, M 16, L 24, XL 32 y XXL 48. Priorizamos por valor y no por dependencia, como pidió el
profesor, y por eso Cerrar sesión está en el sprint 2 aunque el registro esté en el 3. Los IDs no
cambian; solo cambia el orden. Los criterios completos están en el documento 04.

| Épica | Historia | Talla | Sprint |
| --- | --- | --- | --- |
| Traducción | HU0003 Traducir mi mensaje en tiempo real | XXL | 1 |
| | HU0002 Ingresar mi mensaje escribiendo | S | 1 |
| | HU0001 Ingresar mi mensaje hablando | L | 1 |
| | HU0004 Escuchar el mensaje traducido | M | 1 |
| | HU0005 Recibir la traducción por el mismo canal | S | 1 |
| Conversaciones | HU0006 Seleccionar idioma y región destino | M | 1 |
| | HU0007 Reconocer el idioma origen | L | 2 |
| | HU0008 Crear una conversación | S | 2 |
| | HU0009 Configurar los parámetros una sola vez | S | 2 |
| | HU0010 Mantener el hilo continuo | M | 2 |
| | HU0011 Consultar mi historial | M | 2 |
| | HU0012 Abrir una conversación anterior | S | 2 |
| | HU0013 Renombrar una conversación | XS | 2 |
| | HU0014 Eliminar una conversación | XS | 2 |
| Cuenta | HU0015 Registrarme | L | 3 |
| | HU0016 Iniciar sesión | M | 3 |
| | HU0017 Recuperar mi contraseña | L | 3 |
| | HU0018 Cerrar sesión | XS | 2 |
| | HU0026 Eliminar mi cuenta | XS | 3 |
| Interlocutor | HU0019 Recibir el mensaje traducido | S | 2 |
| | HU0020 Responder en mi idioma | M | 2 |
| Reportes | HU0021 Reportar una mala traducción | M | 3 |
| | HU0022 Revisar los reportes (admin) | M | 3 |
| Idiomas y regiones | HU0023 Consultar los idiomas disponibles | XS | 2 |
| | HU0024 Agregar un idioma o una región (admin) | M | 3 |
| | HU0025 Activar o desactivar un idioma o una región (admin) | XS | 3 |

Algunos criterios que suelen preguntar: en HU0003 un modismo sale con su equivalente cultural y con
nota cultural, si quedan palabras sin traducir se marca como aproximada y si no se puede traducir
se muestra un error y no un resultado vacío. En HU0007 el idioma de origen, una vez reconocido, no
cambia. En HU0015 la persona debe tener 13 años o más y aceptar la política de datos (Ley 1581). En
HU0017 el código es de 6 dígitos, vence en 15 minutos y sirve una sola vez. En HU0026 se pide la
contraseña y se borra todo (derecho al olvido).

Los criterios de HU0001 y HU0004 los escribimos cuando la voz era dictado del navegador y voz del
dispositivo; los actualizamos el 19/11 a grabación con Whisper y voz de ElevenLabs. Después del plan
agregamos cosas que no estaban en las 26 historias: la pantalla de inicio con la lista y la
búsqueda, el menú de tres puntos en cada tarjeta y el reporte de problemas generales de la app (PR
53).

## 5. Requisitos

Cada requisito funcional sale de una historia y cada no funcional responde a un driver. Hay 26 REQ
agrupados como REQ-TRAD (traducción), REQ-CONV (conversaciones), REQ-USR (cuenta), REQ-INT
(interlocutor), REQ-REP (reportes) y REQ-IDIOMA (idiomas). La lista completa está en el documento
05 y en `requerimientos/req.md`.

Los 11 no funcionales, con las cifras que conviene saber de memoria:

- RNF-001 desempeño: texto en 3 s o menos (p95) y voz en 5 s o menos (DRV-01).
- RNF-002 exactitud cultural: 80 % de los modismos del glosario de prueba con su equivalente
  cultural (DRV-02).
- RNF-003 seguridad y privacidad: mensajes cifrados, acceso solo del dueño, logs sin datos
  personales, consentimiento y eliminación de cuenta (DRV-03).
- RNF-004 extensibilidad: agregar idiomas y regiones sin cambiar código (DRV-04).
- RNF-005 disponibilidad: si un motor falla el servicio sigue; en traducción Claude y luego reglas,
  en voz ElevenLabs, Azure, OpenAI y la voz del celular (DRV-05).
- RNF-006 abuso: 30 mensajes por minuto por usuario, 8 intentos fallidos de login y 5 solicitudes de
  recuperación cada 15 minutos (DRV-06).
- RNF-007 portabilidad: una base de código para iOS, Android y web (DRV-07).
- RNF-008 mantenibilidad: cobertura de 80 % o más, pirámide en el CI y hexagonal verificada
  (DRV-08).
- RNF-009 interoperabilidad: API REST según la convención y OpenAPI 3.0.
- RNF-010 naturalidad de la voz: 7 de cada 10 personas de prueba la califican como comprensible y
  natural.
- RNF-011 cadena de suministro: 0 vulnerabilidades HIGH o CRITICAL y 0 secretos, salvo excepciones
  con vencimiento.

Quedaron fuera del MVP compartir o exportar conversaciones, editar el perfil, personalizar o clonar
la voz, detectar el acento por el sonido y reentrenar el modelo con los reportes.

## 6. Qué puede hacer cada persona hoy

El Cliente se registra (con fecha de nacimiento y aceptando la política de datos), inicia sesión
(se bloquea un rato tras varios fallos y la sesión se mantiene al reabrir la app), recupera la
contraseña con un código de 6 dígitos, cierra sesión y puede borrar su cuenta. En el MVP no hay
envío real de correos: el código de recuperación sale por la consola del servidor.

Para conversar, crea una conversación eligiendo idioma destino, región y opcionalmente su idioma,
escribe o habla con la burbuja de voz, y recibe la traducción escrita, con nota cultural y aviso de
aproximada cuando aplica, y hablada si habló. Puede cambiar entre burbuja y chat, volver a escuchar
una traducción sin que se sintetice de nuevo, darle la palabra a la otra persona y ver el tono de
cada mensaje.

En inicio ve la lista de sus conversaciones, las busca por nombre, las renombra o elimina desde el
menú de cada tarjeta y las abre para ver todos los mensajes en orden. Puede reportar una mala
traducción (una vez por traducción, motivo de 3 a 500 caracteres) o un problema de la app (máximo
10 por hora).

El Administrador revisa y filtra los reportes de mala traducción, revisa los problemas reportados y
agrega, activa o desactiva idiomas y regiones sin tocar código.

Por su cuenta, el sistema reconoce el idioma de origen con el primer mensaje, la región por
regionalismos y el tono por palabras y voz; estima el género por el pitch para elegir la voz de
salida; cifra cada mensaje antes de guardarlo, y si un motor de IA falla pasa al siguiente.

## 7. Cómo organizamos el trabajo

Usamos SoftVerse, nuestro framework con fases F0 a F10 (línea base, contexto, requerimientos,
arquitectura, diagramas, UI, scaffolding, backend, frontend, integración y despliegue). Hoy F0 a F8
están completas, F9 está en curso y F10 (despliegue en GCP) está pendiente. El detalle está en
`marco_metodologico.md`.

Trabajamos con Scrum en 3 sprints de un mes: 2 personas por 4 horas por 20 días son 160 horas y
planeamos con el 75 %, 120 horas. En promedio gastamos 118,5 horas por sprint. El flujo es issue
primero, rama `feature/{issue}-...`, commits convencionales, PR a `develop` revisado por el otro y
CI en verde. En la retrospectiva del sprint 1 (13/11/2026) vimos que con ayuda de la IA cada uno
podía avanzar sus módulos por separado y después usarla para acoplarlos, y así seguimos.

| Liberación | Fechas | Qué recibe el usuario |
| --- | --- | --- |
| 1 Traducción funcional | 19/10 al 13/11/2026 | Escribir o hablar, recibir la traducción con tono y modismos y escucharla |
| 2 Conversaciones completas | 16/11 al 11/12/2026 | Reconocer el idioma, historial, renombrar, eliminar, interlocutor y cerrar sesión |
| 3 Cuentas, calidad y administración | 14/12/2026 al 08/01/2027 | Registro con consentimiento, recuperar contraseña, borrar cuenta, reportes y administrar idiomas |

Como hicimos la prueba de concepto del 14/10 antes del sprint 1, al 19/11 las 26 historias ya
tenían su funcionalidad en la API y en la app. Por eso los sprints 2 y 3 se fueron más en medir,
probar en el celular y cerrar criterios de aceptación. Lo que no estaba en ninguna talla fueron los
cambios de proveedor: la voz pasó por la del celular, Azure u OpenAI, VoiceStudio y al final
ElevenLabs, y la traducción pasó de Qwen local a Claude en Vertex.

En costos, para la versión real calculamos unos 500.000 pesos de Google Cloud y 100.000 de
ElevenLabs; para la presentación en la universidad usamos la capa gratuita de Google Cloud y el
plan básico de ElevenLabs (5 dólares).

La documentación está en `entrega/` (20 documentos en Word y PDF y el documento completo),
`requerimientos/`, `arquitectura/`, `calidad/`, `convenciones/` y `seguimiento/`. Cómo se genera y
qué promete cada documento está en `guia_documentacion_equipo.md`.
