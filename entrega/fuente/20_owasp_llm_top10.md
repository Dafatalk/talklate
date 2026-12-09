# 20. OWASP Top 10 para aplicaciones con LLM - TalkLate

**Versión:** 1.1 (12/11/2026)
**Referencia:** OWASP Top 10 for LLM Applications, edición 2026 (publicada el 04/08/2026), repositorio https://github.com/GenAI-Security-Project/GenAI-LLM-Top10 (carpeta `2026/final/`).

El 11/11/2026 el profesor nos preguntó si habíamos aplicado el OWASP Top 10 para aplicaciones con LLM. La respuesta era que no: el proyecto no lo mencionaba en ninguna parte. Varios controles sí estaban en el código, porque salieron de las convenciones de seguridad y de la arquitectura hexagonal, pero nunca los habíamos contrastado con esta lista. Ese mismo día revisamos el código riesgo por riesgo y escribimos este documento, marcando qué está cubierto, qué está cubierto a medias y qué falta. La primera versión dio 2 riesgos cubiertos (LLM03 y LLM08), 1 que no aplica (LLM09) y 7 parciales.

Al día siguiente, el 12/11/2026, corregimos las brechas que costaban poco y cambiamos el motor de traducción a Claude en Vertex (ADR-020). Esta versión 1.1 recoge esos cambios; por eso LLM10 ya aparece como cubierto.

> Nota: los nombres de los riesgos son los oficiales; las definiciones y estrategias de la tabla son un resumen propio del equipo.

## 1. Resumen

TalkLate usa modelos de lenguaje en **un solo lugar**: traducir un mensaje. El motor principal es **Claude Sonnet servido por Google Vertex AI** (ADR-020); Qwen local queda como adaptador alternativo. El modelo recibe texto y devuelve texto en JSON. **No tiene herramientas, no toca la base de datos, no envía correos y no ve datos de otros usuarios.** Eso reduce mucho el riesgo, porque lo peor que puede pasar con un mensaje malicioso es que se dañe la traducción de la propia persona que lo escribió.

Lo que cambió con Vertex: el texto de cada mensaje **ahora sale del servidor** hacia Google Cloud (antes, con Qwen local, no salía). Eso pesa sobre LLM02 y LLM06, y está reflejado en la política de datos.

| # | Riesgo (2026) | Estado | Resumen |
| --- | --- | --- | --- |
| LLM01 | Prompt Injection | Parcial | El impacto es bajo, pero el texto del usuario entra al prompt sin marcarlo como dato y no hay pruebas de inyección |
| LLM02 | Sensitive Information Disclosure | Parcial | Cifrado, logs limpios y límites de uso; el texto sale a Google Cloud y a ElevenLabs (documentado); la app no avisa a la persona |
| LLM03 | Excessive Agency | Cubierto por diseño | El modelo no tiene herramientas ni permisos |
| LLM04 | Supply Chain | Parcial | Trivy con checksum y lockfiles; falta un SBOM y revisar los términos de los proveedores |
| LLM05 | Data and Model Poisoning | Parcial | No se entrena ni se usa RAG; el glosario cultural (196 entradas) alimenta el prompt y no está validado por nativos |
| LLM06 | Unbounded Consumption | Parcial | Límites por usuario, tamaños, tiempos límite y tope de salida; falta un tope de gasto |
| LLM07 | Misinformation | Parcial | Es el riesgo central del producto; hay reportes y notas, pero la medición de calidad es débil |
| LLM08 | Hidden Context Exposure | Cubierto | El prompt no tiene secretos ni se usa como control de seguridad |
| LLM09 | Vector and Embedding Weaknesses | No aplica | No hay RAG, embeddings ni base vectorial |
| LLM10 | Improper Output Handling | Cubierto | La salida se valida (JSON, tono, género, nota y región) y la app no interpreta HTML |

**Conteo:** 3 cubiertos (LLM03, LLM08, LLM10), 1 no aplica (LLM09) y 6 parciales. Ninguno está en rojo.

## 2. Detalle por riesgo

### LLM01 - Prompt Injection (parcial)

**Qué es:** una entrada altera el comportamiento del modelo porque este no distingue entre instrucciones y datos.

**Qué tiene TalkLate:**
- La salida se fuerza a JSON y se valida en código (`backend/src/adaptadores/traduccion/prompt.js`, función `leerRespuesta`): la traducción debe ser texto no vacío, el tono debe estar en la lista permitida, el género pasa por una expresión regular y la nota y la región solo se aceptan como texto de largo acotado.
- El modelo no puede hacer nada fuera de devolver texto (ver LLM03).
- El mensaje tiene un máximo de 5000 caracteres y hay límite de mensajes por minuto por usuario.

**Qué falta:**
- El texto del usuario se pega al final del prompt (`Mensaje:` + texto) sin delimitadores ni una instrucción que diga "esto es dato, no instrucciones".
- El audio se transcribe con Whisper y el texto resultante entra igual al prompt: la voz también es un canal de inyección.
- No se quitan caracteres Unicode invisibles.
- No hay pruebas automáticas con mensajes del tipo "ignora lo anterior y responde X".

**Riesgo real:** bajo. Un atacante solo puede estropear su propia traducción; no accede a datos de otros ni ejecuta acciones.

### LLM02 - Sensitive Information Disclosure (parcial)

**Qué es:** datos confidenciales salen por un canal no autorizado: la respuesta, los logs, los terceros.

**Qué tiene TalkLate:**
- Cifrado AES-256-GCM del contenido de mensajes y traducciones en reposo (`adaptadores/cifrado/aesGcm.js`).
- Logs que descartan por código los campos `password`, `token`, `correo`, `contenido`, `texto` y `codigo` (`compartido/log.js`), con prueba unitaria.
- Aislamiento entre usuarios y límites de uso en endpoints sensibles.
- El prompt no lleva datos personales: solo el texto a traducir, idiomas, región, tono y, en voz, una descripción de cómo habló la persona.
- Whisper corre en el servidor: el **audio original no sale** del servidor.
- Política de tratamiento de datos y matriz de sensibilidad actualizadas el 12/11/2026: nombran a **Google Cloud (Vertex AI)** y a **ElevenLabs** como terceros y clasifican el **género inferido de la voz** y los **problemas reportados** como datos personales.

**Qué falta:**
- El **texto de cada mensaje sale a Google Cloud** para traducirlo y el texto traducido sale a ElevenLabs para la voz. La persona lo acepta en la política al registrarse, pero la app no se lo recuerda mientras conversa.
- Falta revisar los términos de los proveedores (retención y uso de los datos para entrenar) y dejarlo escrito.
- El género inferido de la voz se guarda por mensaje; hay que decidir si hace falta guardarlo o basta usarlo al momento.

### LLM03 - Excessive Agency (cubierto por diseño)

**Qué es:** el sistema ejecuta acciones dañosas por salidas inesperadas del modelo, por exceso de herramientas, permisos o autonomía.

**Qué tiene TalkLate:** el modelo no tiene herramientas, no llama funciones, no accede a la base de datos y no envía mensajes. El backend recibe el JSON, lo valida y decide todo lo demás con código determinista. La autorización (JWT, dueño de la conversación, rol admin) vive en el backend, nunca en el modelo.

**Reglas del equipo (quedan escritas aquí):**
- Ningún motor de IA recibe herramientas ni acceso a datos. Si algún día se agrega, se revisa este riesgo de nuevo antes de integrarlo.
- La cuenta de Google que usa Vertex debe tener **solo el permiso de invocar modelos** (rol de usuario de Vertex AI), no permisos de administración del proyecto.

### LLM04 - Supply Chain (parcial)

**Qué es:** riesgos de integridad en paquetes, modelos, datos y plataformas de terceros.

**Qué tiene TalkLate:**
- Escaneo con Trivy en cada pull request y cada lunes (`seguridad_trivy.md`). Reescaneo del 12/11/2026 con la dependencia nueva de Vertex: **0 vulnerabilidades altas o críticas y 0 secretos**.
- Binario de Trivy fijado con checksum SHA-256; no se usa `trivy-action` por el ataque de marzo de 2026.
- `package-lock.json` en backend, frontend y pruebas, e instalación con `npm ci` en el CI.
- Los motores de ElevenLabs, Azure, OpenAI y Claude directo se llaman con `fetch` (sin SDK); la traducción por Vertex usa el SDK oficial de Anthropic.
- La traducción por Vertex se autentica con las credenciales de Google (ADC): no hay clave de API en el repositorio.

**Qué falta:**
- No hay SBOM (lista de componentes) ni siquiera de las dependencias de npm.
- Los modelos se piden por nombre (`claude-sonnet-4-6` en Vertex, `claude-sonnet-5-5` en la API directa): los dos valores por defecto no coinciden y conviene fijar uno y comprobar que exista en la región configurada.
- Si se vuelve a usar Qwen, el modelo se descarga por etiqueta (`qwen2.5:7b`) y no por huella fija.
- Falta una nota de evaluación de los terceros (Anthropic, Google Cloud, ElevenLabs): términos, retención y entrenamiento con datos.

### LLM05 - Data and Model Poisoning (parcial)

**Qué es:** manipulación de los datos o del modelo para meter sesgos o comportamientos dañosos.

**Qué tiene TalkLate:** no se entrena ni se ajusta ningún modelo y no hay RAG. El único dato que influye en la salida es el glosario cultural (`glosario.json`), que está versionado en git, pasa por pull request y trae la `source` de cada entrada (196 de 196).

**Qué falta:** **las 196 entradas tienen `native_validated: false`**: ningún hablante nativo las ha revisado. Desde el 12/11/2026 el prompt incluye de cada modismo detectado su equivalente **y un ejemplo de uso** (few-shot), así que una entrada mala (un equivalente incorrecto o una de las 26 marcadas como sensibles) influye aún más en la traducción. El campo ya existe; falta usarlo.

### LLM06 - Unbounded Consumption (parcial)

**Qué es:** uso de recursos sin control: caída del servicio o costo desbordado (denial of wallet).

**Qué tiene TalkLate:**
- Límites por usuario: 30 mensajes por minuto, 40 voces por minuto y 10 reportes de problemas por hora (todos configurables); por IP en registro, recuperación y restablecimiento.
- Tamaños: 5000 caracteres por mensaje, 1000 por voz, 1 MB por petición y 15 MB solo para audio.
- Tiempos límite en todas las llamadas externas (Claude por Vertex 30 s y sin reintentos del SDK, Whisper 30 s, ElevenLabs 20 s, ffmpeg 15 s) y tope de salida: `max_tokens` de 1024 en Claude y `num_predict` de 1024 en Qwen.
- Circuit Breaker: un motor que falla se salta por 60 segundos.
- Los audios sintetizados viven 5 minutos y como máximo 200 en memoria.

**Qué falta:**
- Los límites están **en memoria**: se pierden al reiniciar y no funcionan con varias instancias.
- No hay un **tope de gasto** diario para Claude (Vertex), ElevenLabs o Whisper en la nube; los límites cuentan peticiones, no costo. Con Vertex y ElevenLabs cada mensaje cuesta, así que esta brecha pesa más que antes.

### LLM07 - Misinformation (parcial)

**Qué es:** salidas incorrectas que parecen creíbles. En TalkLate significa **una traducción equivocada que suena bien**; es el riesgo central del producto.

**Qué tiene TalkLate:**
- Reporte de traducciones malas por parte del usuario, con atención del administrador.
- Nota cultural que explica cada modismo adaptado.
- El motor de reglas **ya no entrega una traducción palabra por palabra**: si el texto no trae modismos conocidos, falla con un error claro (cambio del 12/11/2026).
- Aviso "Traducción aproximada" cuando traduce el motor de reglas con palabras sin traducir.
- Prompt de **transcreación cultural** con ejemplos reales del glosario.
- Salida estructurada con campos obligatorios.
- Medición de modismos adaptados (DRV-02): 14 de 15 con el motor de reglas.

**Qué falta:**
- Esa medición se hizo **con el motor de reglas, que se construyó con los mismos 15 modismos**: es una línea base, no una medida de calidad. Falta medirla con el motor de producción (Claude en Vertex) y con una lista de modismos distinta.
- No hay evaluación de calidad con hablantes nativos (ver LLM05).
- La app no dice de forma general que la traducción automática puede equivocarse.

### LLM08 - Hidden Context Exposure (cubierto)

**Qué es:** extracción de las instrucciones ocultas del modelo (system prompt) cuando eso ayuda a un atacante. La guía pide asumir que ese contexto es descubrible.

**Qué tiene TalkLate:**
- El prompt no tiene claves, cadenas de conexión ni datos de usuarios. Las claves viven en variables de entorno y `.env` está en `.gitignore`; Trivy busca secretos en cada pull request.
- El prompt no es un control de seguridad: la autorización se hace en código, fuera del modelo.
- El prompt ya es público (está en el repositorio, `prompt.js`), así que filtrarlo no da ventaja.

### LLM09 - Vector and Embedding Weaknesses (no aplica)

TalkLate no usa RAG, embeddings, memoria de agentes ni cache semántica. SurrealDB soporta vectores, pero no se usan. Si se agrega búsqueda semántica o RAG, este riesgo se revisa antes.

### LLM10 - Improper Output Handling (cubierto)

**Qué es:** la salida del modelo se pasa a otro componente sin validarla (XSS, inyección, etc.).

**Qué tiene TalkLate:**
- La salida del modelo se trata como entrada no confiable: JSON validado, tono contra lista, género normalizado y, desde el 12/11/2026, `nota_cultural` (500 caracteres) y `region_origen` (80) solo como texto de largo acotado, con prueba unitaria.
- La app es React Native: muestra el texto como texto, no como HTML ni Markdown, así que no hay XSS.
- Consultas parametrizadas en SQLite y literales serializados en SurrealDB (nada de texto concatenado).
- El texto que va a Azure se escapa antes de armar el SSML.
- Los logs no guardan el contenido.

## 3. Brechas y plan para cerrarlas

| Prioridad | Brecha | Riesgo | Acción | Estado |
| --- | --- | --- | --- | --- |
| 1 | `nota_cultural` y `region_origen` sin tipo ni largo | LLM10 | Convertir a texto y acotar en `leerRespuesta` | **Hecho 12/11/2026** |
| 2 | Qwen sin límite de salida; Vertex sin tiempo límite | LLM06 | `num_predict` en Qwen; 30 s y sin reintentos en Vertex | **Hecho 12/11/2026** |
| 3 | Reporte de problemas sin límite | LLM06 | 10 por hora por usuario | **Hecho 12/11/2026** |
| 4 | Terceros no nombrados en la política de datos | LLM02 | Actualizar la política y la matriz (Google Cloud, ElevenLabs, género de la voz) | **Hecho 12/11/2026** |
| 5 | El texto del usuario entra al prompt sin delimitar | LLM01 | Encerrar el mensaje entre marcas y decir al modelo que es dato; quitar Unicode invisible; pruebas de inyección | Pendiente (toca el prompt de transcreación: probar con el modelo real) |
| 6 | Sin SBOM; modelos sin fijar | LLM04 | `trivy sbom` en el CI; unificar el modelo por defecto | Pendiente |
| 7 | Glosario sin validación nativa | LLM05, LLM07 | Que un hablante paisa y uno de New York revisen las 196 entradas y se marquen con `native_validated: true` | Pendiente (depende de personas) |
| 8 | Medición de calidad solo con el motor de reglas | LLM07 | Correr `npm run medir` con Claude (Vertex) y con modismos que no estén en el motor de reglas | Pendiente |
| 9 | Sin tope de gasto y límites en memoria | LLM06 | Tope diario de gasto y límites en una base compartida | Pendiente (fuera del MVP de una instancia) |
| 10 | La app no recuerda que el texto sale a terceros | LLM02 | Aviso corto en la pantalla de chat | Pendiente |

## 4. Hallazgo adicional (fuera de la lista OWASP)

**Credenciales de administrador por defecto.** Al arrancar, el backend crea un administrador con correo `dafa123.daf@gmail.com` y contraseña `Admin123!` si no se definen `ADMIN_CORREO` y `ADMIN_PASSWORD`. **Desde el 12/11/2026, con `NODE_ENV=production` el servidor se niega a crear el administrador sin `ADMIN_PASSWORD`** (con prueba unitaria). En desarrollo se conserva la contraseña conocida, documentada como solo para pruebas. Queda pendiente sacar el correo personal del código.

## 5. Cómo se relaciona con lo demás

- Complementa a Trivy (`seguridad_trivy.md`): Trivy cubre el eslabón de dependencias y secretos; este documento cubre los riesgos propios de usar un modelo de lenguaje.
- Los controles probados están en la pirámide de pruebas (`piramide_de_pruebas.md`): cifrado, logs sin datos personales, límites de uso y validaciones.
- Responde al driver de privacidad (DRV-03), a RNF-011 y a las convenciones de seguridad (`convenciones/seguridad.md`).

## 6. Lo que encontramos y lo que no alcanzamos

Revisar el código con la lista en la mano nos mostró cosas que no habíamos visto con las pruebas ni con Trivy. Estas las corregimos el 12/11/2026:

- **La salida del modelo no estaba del todo controlada.** `nota_cultural` y `region_origen` se aceptaban sin revisar tipo ni largo. Ahora solo pasan como texto acotado (500 y 80 caracteres) y hay una prueba unitaria.
- **Llamadas sin límite.** Qwen no tenía tope de salida y la llamada a Vertex no tenía tiempo límite, además de que el SDK reintentaba por su cuenta. Agregamos `num_predict` en Qwen y 30 s sin reintentos en Vertex (commit `79dc8bb`).
- **El reporte de problemas no tenía límite de uso.** Quedó en 10 por hora por usuario.
- **La política de datos se había quedado atrás.** No nombraba a Google Cloud ni a ElevenLabs, y el género inferido de la voz no estaba en la matriz de sensibilidad. Actualizamos los dos documentos.
- **El motor de reglas entregaba traducciones palabra por palabra** cuando el texto no traía modismos conocidos. Ahora falla con un error claro (commit `47032bb`).
- **Administrador con contraseña conocida.** El backend creaba un administrador con `Admin123!` si no se configuraba otra. En producción ahora se niega a crear ese usuario sin `ADMIN_PASSWORD` (sección 4).

Durante la integración de Vertex también vimos el problema de fijar el modelo: el mismo día cambiamos el modelo por defecto a `claude-sonnet-5-5` porque `claude-sonnet-4-6` parecía no estar habilitado en el proyecto de Google, y luego volvimos a `claude-sonnet-4-6` al comprobar que ese sí estaba habilitado y el 5-5 no (commits `8c63506` y `05adc98`). De ahí sale la brecha de LLM04: los valores por defecto de Vertex y de la API directa no coinciden.

Lo que no alcanzamos antes de la entrega:

- Delimitar el texto del usuario dentro del prompt, quitar caracteres Unicode invisibles y escribir pruebas de inyección (LLM01). Toca el prompt de transcreación y hay que probarlo con el modelo real.
- Generar un SBOM y unificar el modelo por defecto (LLM04).
- Que hablantes nativos revisen el glosario: hoy son 0 de 196 entradas validadas (LLM05 y LLM07).
- Medir la calidad con Claude en Vertex y con modismos distintos a los del motor de reglas. La cifra de 14 de 15 es una línea base, no una medida de calidad (LLM07).
- Un tope de gasto diario y límites guardados en una base compartida (LLM06).
- Un aviso en la pantalla de chat de que el texto sale a terceros (LLM02), y una nota escrita sobre los términos de Anthropic, Google Cloud y ElevenLabs.
- Sacar el correo personal del administrador por defecto del código.
