# Planificación por sprints - TalkLate

Metodología pedida por el mentor: priorizar las historias por **valor** (no por dependencia), tallarlas con tallas de ropa, asignarles horas y llenar sprints de duración fija.

Esta planificación es la segunda que hicimos. La primera la armamos después de la reunión presencial de octubre con el profe, con sprints de una semana: 2 personas, 4 horas al día, 5 días, 40 horas, de las que usábamos el 75 %, o sea 30 horas. Con eso la construcción cabía en unas tres semanas. Poco después, en la reunión del 15 de octubre, el profe nos dijo sin rodeos que tres semanas de construcción no eran creíbles para un trabajo de grado y que los jurados no iban a preguntar por qué una historia era compleja sino por qué habíamos planeado tan poco tiempo. Por eso rehicimos todo con sprints de un mes y lo subimos el 20 de octubre. Lo que no cambió fue el criterio: las historias se ordenan por valor, de mayor a menor, aunque una dependa de otra.

## Supuestos

- El trabajo de grado dura unos 6 meses: 1 mes de análisis y diseño, 3 meses de construcción y 1 mes de cierre (ver el cronograma abajo).
- Sprint de **un mes** (4 semanas, 20 días hábiles). 2 personas por 4 horas al día = 160 horas brutas por sprint.
- Se usa el 75 % (**120 horas**): el resto es planeación, dailies, refinamiento, retrospectiva e imprevistos (por ejemplo, festivos).
- Talla a horas (una persona desarrolla la historia, incluyendo análisis, desarrollo, pruebas, revisión y documentación): XS = 4, S = 8, M = 16, L = 24, XL = 32, XXL = 48.
- Se llena cada sprint de mayor a menor valor hasta cerca de 120 horas y, si sobra espacio, se acomoda una historia pequeña de más abajo. **No se planifica por dependencia** (indicación del mentor): por eso Cerrar sesión (prioridad 22) entra en el sprint 2 aunque Iniciar sesión llegue en el sprint 3.

## Historias por prioridad

Para leer la tabla: la prioridad es el orden por valor (1 es lo que más le sirve al usuario), la talla es nuestra estimación de tamaño y las horas son esa talla convertida para una sola persona, contando análisis, desarrollo, pruebas, revisión y documentación. El sprint sale de ir llenando las 120 horas de cada mes en ese orden. Por eso hay saltos que a primera vista parecen raros, como que las prioridades 19, 20 y 22 queden en el sprint 2 y la 16 en el sprint 3: es porque las pequeñas cupieron en el espacio que sobraba y las grandes no. Más abajo explicamos ese caso con las cuentas.

| Prioridad | Historia | Épica | Talla | Horas | Sprint | Por qué genera valor |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | HU0003 Traducir mi mensaje al idioma destino en tiempo real | Traducción de mensajes | XXL | 48 | 1 | Es el corazón del producto: sin esto TalkLate no entrega su valor diferencial. |
| 2 | HU0002 Ingresar mi mensaje escribiendo | Traducción de mensajes | S | 8 | 1 | Es la entrada más simple y la que permite usar la traducción desde el primer día. |
| 3 | HU0001 Ingresar mi mensaje hablando | Traducción de mensajes | L | 24 | 1 | Es la forma natural de usar el producto: hablar y ser entendido sin escribir. |
| 4 | HU0004 Escuchar el mensaje traducido | Traducción de mensajes | M | 16 | 1 | Permite que la otra persona reciba el mensaje de forma cómoda y natural. |
| 5 | HU0005 Recibir la traducción por el mismo canal que usé | Traducción de mensajes | S | 8 | 1 | Mantiene la experiencia coherente: si hablo, escucho; si escribo, leo. |
| 6 | HU0006 Seleccionar el idioma y la región destino | Gestión de conversaciones | M | 16 | 1 | Define a qué persona y lugar se adapta el mensaje: de ahí sale el matiz cultural. |
| 7 | HU0007 Reconocer el idioma origen | Gestión de conversaciones | L | 24 | 2 | Evita configurar a mano el idioma cada vez y acelera la conversación. |
| 8 | HU0008 Crear una conversación | Gestión de conversaciones | S | 8 | 2 | Agrupa los mensajes de una misma charla para no perder el contexto. |
| 9 | HU0009 Configurar los parámetros una sola vez | Gestión de conversaciones | S | 8 | 2 | Ahorra repetir la configuración en cada mensaje. |
| 10 | HU0010 Mantener el hilo continuo | Gestión de conversaciones | M | 16 | 2 | Hace posible un diálogo fluido, que es lo que busca el usuario. |
| 11 | HU0019 Recibir el mensaje traducido | Participación del interlocutor | S | 8 | 2 | Hace que la otra persona participe sin instalar ni operar la app. |
| 12 | HU0020 Responder en mi idioma | Participación del interlocutor | M | 16 | 2 | Cierra el diálogo en ambos sentidos. |
| 13 | HU0023 Consultar los idiomas disponibles | Administración de idiomas y regiones | XS | 4 | 2 | Muestra con qué idiomas se puede hablar antes de empezar. |
| 14 | HU0011 Consultar mi historial | Gestión de conversaciones | M | 16 | 2 | Permite repasar y aprender de conversaciones pasadas. |
| 15 | HU0012 Abrir una conversación anterior | Gestión de conversaciones | S | 8 | 2 | Permite retomar una conversación donde se dejó. |
| 16 | HU0015 Registrarme en la aplicación | Cuenta de usuario | L | 24 | 3 | Guarda las conversaciones del usuario y protege sus datos; el valor central no depende de esto. |
| 17 | HU0016 Iniciar sesión | Cuenta de usuario | M | 16 | 3 | Da acceso seguro a lo guardado. |
| 18 | HU0021 Reportar una mala traducción | Reportes | M | 16 | 3 | Alimenta la mejora de calidad con casos reales. |
| 19 | HU0013 Renombrar una conversación | Gestión de conversaciones | XS | 4 | 2 | Ayuda a ubicar conversaciones, pero no cambia el valor central. |
| 20 | HU0014 Eliminar una conversación | Gestión de conversaciones | XS | 4 | 2 | Da control sobre los datos propios; es de apoyo. |
| 21 | HU0017 Recuperar mi contraseña | Cuenta de usuario | L | 24 | 3 | Evita perder la cuenta; es de apoyo. |
| 22 | HU0018 Cerrar sesión | Cuenta de usuario | XS | 4 | 2 | Protege la cuenta en un dispositivo compartido; es de apoyo. Por valor cabe en el sprint 2. |
| 23 | HU0022 Revisar los reportes de mala traducción | Reportes | M | 16 | 3 | Permite priorizar qué mejorar primero. |
| 24 | HU0024 Agregar un idioma o una región | Administración de idiomas y regiones | M | 16 | 3 | Hace crecer el servicio a más personas. |
| 25 | HU0025 Activar o desactivar un idioma o una región | Administración de idiomas y regiones | XS | 4 | 3 | Controla qué idiomas se ofrecen con calidad suficiente. |
| 26 | HU0026 Eliminar mi cuenta | Cuenta de usuario | XS | 4 | 3 | Cumple el derecho al olvido (Ley 1581 de 2012): la persona controla sus datos. |

## Sprints

| Sprint | Fechas | Horas | Historias |
| --- | --- | --- | --- |
| 1 | 19 de octubre al 13 de noviembre de 2026 | 120 | HU0003, HU0002, HU0001, HU0004, HU0005, HU0006 |
| 2 | 16 de noviembre al 11 de diciembre de 2026 | 120 | HU0007, HU0008, HU0009, HU0010, HU0019, HU0020, HU0023, HU0011, HU0012, HU0013, HU0014, HU0018 |
| 3 | 14 de diciembre de 2026 al 8 de enero de 2027 | 120 | HU0015, HU0016, HU0021, HU0017, HU0022, HU0024, HU0025, HU0026 |

Total: 360 horas en 3 sprints (3 meses de construcción).

Cómo se llena el sprint 2: con las prioridades 7 a 15 llega a 108 horas. Las siguientes (HU0015 de 24 h, HU0016 y HU0021 de 16 h) no caben en las 12 horas que quedan, así que entran las siguientes que sí caben: HU0013, HU0014 y HU0018 (4 h cada una).

## Por qué el sprint 1 tiene pocas historias

El sprint 1 lleva la historia de mayor valor y más grande: traducir el mensaje (XXL, 48 h). Además de la historia, en ese sprint se deja lista la base que usan todas las demás (arquitectura en capas, seguridad, conexión a la base de datos, integración continua). Hacerlo completo desde el inicio evita rehacer trabajo en los sprints siguientes. También es el sprint en el que el equipo ajusta su forma de trabajar (issues, ramas, revisiones).

## Cronograma del trabajo de grado

| Etapa | Fechas | Entregable | Estado |
| --- | --- | --- | --- |
| Análisis y diseño | agosto a octubre de 2026 | Visión, modelo de dominio, mapa de impacto, historias, requerimientos y arquitectura (fases F0 a F5) | Terminado |
| Construcción: sprint 1 | 19/10/2026 al 13/11/2026 | Liberación 1: traducción funcional | En curso |
| Construcción: sprint 2 | 16/11/2026 al 11/12/2026 | Liberación 2: conversaciones completas | Planeado |
| Construcción: sprint 3 | 14/12/2026 al 08/01/2027 | Liberación 3: cuentas, calidad y administración | Planeado |
| Cierre | 11/01/2027 al 05/02/2027 | Pruebas con usuarios, manual de usuario, documento final y preparación de la sustentación | Planeado |

## Relación con la prueba de concepto del 14/10/2026

Antes del sprint 1 se hizo una **prueba de concepto (spike)** autorizada por el mentor ("primero construir y luego justificar"): una versión funcional de la app para validar el stack y el motor de traducción (ver `seguimiento/marco_metodologico.md`). Los sprints toman cada historia desde ese punto: revisar y completar el código, probarlo en celular, cumplir sus criterios de aceptación, sus pruebas y la documentación. Cada historia se trabaja con su issue de GitHub, su rama y su pull request.

## Para la sustentación

- Por qué traducir va primero: porque es el valor del producto, no porque lo demás dependa de eso. Registro y cierre de sesión son de apoyo.
- Por qué cerrar sesión va antes que iniciar sesión: el orden es por valor y no por dependencia; en la práctica la base de autenticación ya existe desde el sprint 1.
- Por qué el sprint 1 tiene pocas historias: ver la sección de arriba (base completa para no rehacer trabajo).
- La respuesta a "cómo lo hicieron" es metodológica (valor, tallas, capacidad, sprints), no técnica.
- La estimación es metodológica: el plan de liberaciones sale de estos sprints; las horas reales de cada mes pueden variar.

## Lo que cambió en el camino y lo que aprendimos

- **De semanas a meses.** El primer plan tenía sprints de una semana de 30 horas y tallas de 1 a 12 horas. Después de la reunión del 15 de octubre pasamos a sprints de un mes de 120 horas y multiplicamos las tallas por cuatro (XS 4 horas hasta XXL 48 horas). Aprendimos que el plan también tiene que ser creíble para quien lo lee, no solo cuadrar en la hoja de cálculo.
- **Cerrar sesión.** En el primer plan habíamos puesto Cerrar sesión junto con Iniciar sesión en el sprint 3, como una excepción "lógica". Al rehacer el plan la quitamos: si decimos que priorizamos por valor, tenemos que hacerlo en todos los casos, y por eso Cerrar sesión quedó en el sprint 2.
- **La prueba de concepto adelantó el trabajo.** Como hicimos el spike del 14 de octubre antes del sprint 1, al 19 de noviembre las 26 historias ya tenían su funcionalidad en la API y en la app. Eso cambió para qué usamos los sprints 2 y 3: menos construir desde cero y más medir, probar en celular y cerrar los criterios de aceptación.
- **Cambios que no estaban en las tallas.** La voz pasó por varias opciones (voz del celular, Azure u OpenAI, VoiceStudio y al final ElevenLabs, porque VoiceStudio en la Mac tardaba unos 30 segundos por frase) y el motor principal de traducción pasó de Qwen local a Claude en Google Vertex. Esas horas no estaban en ninguna historia; las tallas sirven para ordenar y comparar, pero no avisan cuando toca cambiar de proveedor.
- **Horas reales.** En promedio gastamos unas 118,5 horas por sprint, muy cerca de las 120 que planeamos. Las tallas por cuatro resultaron una buena estimación.
- **Retrospectiva.** En la retrospectiva del sprint 1 (13/11/2026) concluimos que, con ayuda de la IA, cada uno podía avanzar en sus módulos por separado y después usar la IA para ayudarnos a acoplarlos. Así trabajamos los sprints siguientes.
