# Guía técnica para exponer

Versión 2.0 (04/12/2026). La primera versión es del 12/11/2026.

Son nuestras notas de estudio de la parte técnica de TalkLate: cómo viaja un mensaje, cómo está
armado el backend, cómo funcionan la traducción y la voz, y dónde estamos débiles. No repiten la
entrega; cuando algo está bien explicado allí, lo enlazamos. La parte de producto, requisitos y
metodología está en `manual_de_entendimiento_talklate.md`.

Documentos de la entrega que conviene tener a mano: 07 arquitectura, 10 componentes, 11 ADR, 12
modelo de datos, 16 y 17 datos personales, 18 pirámide de pruebas, 19 Trivy y 20 OWASP (todos en
`entrega/fuente/`).

## 1. Recorrido de un mensaje

Si entendemos esta parte, entendemos el sistema.

### Crear la conversación

En Nueva conversación la persona elige el idioma destino (Inglés), la región de ese idioma (New
York) y, si quiere, su propio idioma (por defecto "Detectar automáticamente"). La app llama
`POST /api/v1/conversaciones` y el backend valida que el idioma esté activo, que la región sea
válida para ese idioma y que algún motor soporte el par. La configuración se hace una sola vez
(HU0009).

### Un mensaje escrito

Tomemos "Hay que ponerse las pilas con el trabajo":

1. La app envía `POST /conversaciones/:id/mensajes` con el texto y el canal `texto`
   (`frontend/lib/api.ts`).
2. El backend comprueba que la conversación sea de ese usuario; si no, responde que no existe, para
   no revelar que existe (`aplicacion/conversaciones.js`, `delUsuario`).
3. Valida que el contenido tenga de 1 a 5000 caracteres (`dominio/validaciones.js`).
4. Si es el primer mensaje, detecta el idioma de origen (palabras comunes del español contra las
   del inglés, tildes, eñe y signos de apertura) y lo deja fijo para esa conversación. También
   intenta reconocer la región de origen por regionalismos, por ejemplo "parce" para Antioquia
   (`dominio/analisis.js`, `asegurarOrigen`).
5. Calcula el tono por las palabras ("idiota", "urgente", "felicidades", "estimado"); las mayúsculas
   sostenidas o "!!" suman enojo (`detectarTono`).
6. Llama al servicio de traducción, que prueba los motores en orden (sección 3).
7. El motor devuelve un JSON con traducción, tono, género de quien escribe, nota cultural y región
   de origen (`adaptadores/traduccion/prompt.js`).
8. Cifra el original y la traducción con AES-256-GCM y los guarda en `mensaje_original` y
   `mensaje_destino` (`adaptadores/cifrado/aesGcm.js`).
9. Responde con el mensaje, la traducción, la nota cultural, el tono, la configuración y los datos
   de entrega: si hay que reproducir audio, a qué velocidad y con qué género (`enviarMensaje`).

El resultado esperado es "We need to get cracking on the work", con tono Preocupado y una nota
cultural. Es lo mismo que comprueba la prueba automática en navegador.

### Un mensaje hablado

![Recorrido de un mensaje de voz](../entrega/diagramas/img/archify_secuencia_voz.png)

*Figura 1. Recorrido de un mensaje de voz (versión interactiva en `entrega/diagramas/secuencia_voz.html`).*

Es el mismo flujo con pasos extra al inicio y al final. La app graba con `expo-audio` y mientras
graba mide el volumen cada 100 ms, que resume en tres números: volumen promedio, máximo y variación
en decibelios. Envía el audio en base64 con esas medidas a `POST /conversaciones/:id/mensajes/voz`,
donde se valida el formato (m4a, aac, webm, wav...) y que pese menos de 10 MB.

El servidor manda el audio a Whisper y recibe el texto; si no escuchó nada, pide acercarse al
micrófono. Con el volumen y las palabras por segundo calcula la prosodia (intensidad, ritmo y si la
voz fue expresiva) y de ahí un tono de la voz. Con ffmpeg mide el pitch para estimar el género.
Después sigue igual que un mensaje escrito, pero el prompt incluye cómo habló la persona ("habló
fuerte, rápido, con mucha variación").

La respuesta trae `reproducir_audio: true`, y la app llama `POST /voz` con el texto traducido, el
tono, el género y el ritmo. El servidor pide la voz a ElevenLabs, guarda el mp3 en memoria 5
minutos y devuelve una URL con un identificador aleatorio de 128 bits. Si no hay voz natural, la
app usa la del celular con tono y velocidad ajustados. Al volver a pulsar "Escuchar" reusa el audio
que ya tiene.

La regla de mismo canal (HU0005) es simple: quien escribe recibe texto y quien habla recibe voz.

### La respuesta del Interlocutor

El Cliente marca el mensaje como de la otra persona y el sistema traduce en sentido contrario. En
el código es el campo `remitente: "usuario" | "interlocutor"`. No se puede registrar un mensaje del
Interlocutor antes del primero del Cliente, porque todavía no se conoce el idioma de origen.

## 2. Arquitectura

### Contenedores y servicios externos

Son tres contenedores. La app móvil (Expo SDK 58, React Native 0.88, expo-router y NativeWind) es un
cliente delgado: pantallas, grabar y reproducir, sin lógica de negocio. La API (Node.js 22.5+,
Express 4, monolito modular, REST en `/api/v1`) tiene toda la lógica. La base de datos es SurrealDB
3.x en SurrealDB Cloud; SQLite solo se usa en las pruebas.

| Servicio | Dónde corre | Para qué | Qué sale del servidor |
| --- | --- | --- | --- |
| Whisper | Nuestro servidor | Voz a texto | Nada, por defecto |
| ffmpeg | Nuestro servidor | Medir el pitch | Nada |
| Claude Sonnet en Vertex AI | Google Cloud | Traducir (motor principal) | El texto del mensaje y el contexto del prompt |
| Ollama con Qwen (`qwen2.5:7b`) | Nuestro servidor | Traducir (alternativo) | Nada |
| ElevenLabs | Nube | Voz con emoción | El texto traducido |
| Azure Speech u OpenAI | Nube | Voz de respaldo, si están configurados | El texto traducido |

En la demo el servidor es una Mac M5 de 32 GB. El despliegue lo vamos a hacer en Google Cloud y
todavía está pendiente.

![Arquitectura con voz](../entrega/diagramas/img/archify_general.png)

*Figura 2. Arquitectura general con voz (`entrega/diagramas/arquitectura_talklate.html`).*

Elegimos un monolito y no microservicios porque somos dos personas con seis meses, una traducción
por turno no necesita nada asíncrono y un monolito modular nos da límites claros sin operar muchos
servicios. Si algún día crece, la arquitectura hexagonal ya lo separa por dentro y partirlo sería
mover carpetas (ADR-002 y ADR-013).

### Arquitectura hexagonal

La forma en que nos la explicamos es con un electrodoméstico y un enchufe. El electrodoméstico (el
núcleo, con las reglas del negocio) solo sabe que necesita corriente, no si viene de la pared o de
una batería. El enchufe es el puerto: un contrato que dice qué se necesita y con qué forma. Cada
fuente concreta que cumple el contrato es un adaptador.

En TalkLate el núcleo (dominio y casos de uso) tiene las validaciones, el orden de los pasos al
enviar un mensaje y la lógica de los respaldos, y no sabe que existen Express, SurrealDB, Claude o
ElevenLabs. Solo conoce puertos como "algo que traduzca" o "algo que guarde conversaciones".

Nos sirvió de verdad en tres cosas. Cambiamos de VoiceStudio a ElevenLabs y de Qwen a Claude en
Vertex agregando un adaptador cada vez, sin tocar los casos de uso; lo mismo con SQLite y
SurrealDB. Los casos de uso se prueban con adaptadores falsos, y por eso las 78 pruebas unitarias
corren en menos de 2 segundos sin internet ni claves. Y `npm run arch:check` (dependency-cruiser)
falla en el CI si alguien hace que el núcleo importe algo de afuera.

![Arquitectura hexagonal](../entrega/diagramas/img/archify_hexagonal.png)

*Figura 3. Arquitectura hexagonal del backend (`entrega/diagramas/arquitectura_hexagonal.html`). Las flechas punteadas hacia los puertos quieren decir "implementa el contrato".*

### Los 9 puertos

| Puerto | Para qué | Quién lo cumple |
| --- | --- | --- |
| `Repositorio` | Guardar y leer usuarios, conversaciones, mensajes, catálogo y reportes | SurrealDB y SQLite (pruebas) |
| `MotorTraduccion` | Traducir | Claude (Vertex o API directa), Qwen y motor de reglas |
| `Transcriptor` | Audio a texto | Whisper |
| `Sintetizador` | Texto a voz con emoción | ElevenLabs, Azure y OpenAI |
| `DetectorGenero` | Estimar el género por el pitch | ffmpeg con autocorrelación |
| `Notificador` | Enviar el código de recuperación | Consola (en el MVP no hay correo real) |
| `Cifrador` | Cifrar mensajes en reposo | AES-256-GCM |
| `Hasheador` | Hash de contraseñas y códigos | bcrypt |
| `FirmadorTokens` | Firmar y verificar el token de acceso | JWT (HS256) |

`asegurarPuerto()` revisa al arrancar el servidor que cada adaptador cumpla su contrato, para no
descubrirlo en mitad de una petición.

### Dónde está cada cosa

```
backend/src/
  dominio/        Reglas puras: validaciones, analisis (idioma, tono, region), prosodia, voz, errores
  aplicacion/     Casos de uso, uno por epica: cuentas, sesiones, conversaciones, traduccion,
                  voz, catalogo, reportes
  puertos/        Los 9 contratos
  adaptadores/    http/ (rutas, sesion, limites), persistencia/ (surreal y sqlite),
                  traduccion/ (vertex, claude, qwen, reglas, prompt, glosario),
                  transcripcion/ (whisper), sintesis/ (elevenlabs, azure, openai),
                  audio/ (genero), cifrado/, credenciales/ (bcrypt y jwt), correo/ (consola)
  composicion.js  Elige los adaptadores segun las variables de entorno y arma los casos de uso
  server.js       Arranca el servidor
```

`composicion.js` es la pieza que conecta todo. Con `TRADUCTOR=claude`, que es nuestra
configuración, arma Claude (Vertex) y después reglas; con `TRADUCTOR=auto` arma Qwen, Claude y
reglas; con `VOZ_MOTOR=auto` arma ElevenLabs, Azure y OpenAI. Cambiar de motor es cambiar una
variable.

### La API

Es REST bajo `/api/v1`, documentada con OpenAPI 3.0 en `/api/v1/docs`, con errores en formato
`{ statusCode, message, path }` y 22 rutas:

- Cuenta: `POST /auth/registro`, `/auth/login`, `/auth/refrescar`, `/auth/recuperar`,
  `/auth/restablecer`, `/auth/logout`; `GET` y `DELETE /usuarios/yo`.
- Catálogo: `GET /catalogo` (idiomas, regiones, tonos, canales).
- Conversaciones: `GET` y `POST /conversaciones`; `GET`, `PATCH` y `DELETE /conversaciones/:id`.
- Mensajes: `POST /conversaciones/:id/mensajes` y `/mensajes/voz`.
- Voz: `POST /voz` y `GET /voz/audio/:id`.
- Reportes: `POST /reportes`; para admin `GET /admin/reportes` y `PATCH /admin/reportes/:id`.
- Problemas de la app: `POST /problemas` (10 por hora por usuario); para admin
  `GET /admin/problemas` y `PATCH /admin/problemas/:id`.
- Administración: `POST /admin/idiomas`, `GET` y `PATCH /admin/idiomas/:id`; `POST /admin/regiones`
  y `GET /admin/regiones/:id`.
- Salud: `GET /health`, con el estado de la base y de los motores.

## 3. La traducción por dentro

### Cadena de motores y Circuit Breaker

`aplicacion/traduccion.js` recibe una lista de motores y usa el primero que responda. Con nuestra
configuración (`./run-talklate.sh`, `TRADUCTOR=claude`) el primero es Claude Sonnet en Vertex AI
(ADR-020). Se autentica con las credenciales de Google (ADC), sin clave en el código, tiene un
tiempo límite de 30 s y no reintenta. Lo dejamos como principal porque nos resultó el más
confiable en la calidad de la traducción; a cambio, el texto sale a Google Cloud y cada traducción
cuesta.

El segundo es el motor de reglas, un traductor propio español e inglés con un diccionario de
modismos. Solo traduce si el texto trae al menos un modismo o frase que conoce; si no, devuelve un
error ("No pudimos traducir tu mensaje en este momento"). Lo decidimos así después de ver que
entregaba cosas como "eat go" con total confianza. Cuando traduce y quedan palabras sin traducir,
marca la traducción como aproximada y la app lo avisa.

Qwen 2.5 (7B) en Ollama sigue disponible detrás del mismo puerto (`TRADUCTOR=auto` o `qwen`): no
cobra por mensaje y el texto no sale del servidor. También está Claude por la API directa de
Anthropic (`ANTHROPIC_API_KEY`).

Si un motor falla, el Circuit Breaker lo salta durante 60 segundos para no esperar su tiempo límite
en cada mensaje. Eso responde al driver de continuidad (DRV-05), aunque hoy de forma parcial: si
Claude se cae, el motor de reglas solo cubre los modismos que conoce. Con Qwen en la cadena el
respaldo es más amplio.

### El prompt

El prompt (`adaptadores/traduccion/prompt.js`) es el mismo para todos los modelos y es de
transcreación cultural. Le pide al modelo que no traduzca palabra por palabra sino que entienda la
intención, la situación y el tono y lo diga como lo diría alguien de la región destino, con el
mismo registro. Le pasa los idiomas y regiones de origen y destino, los tonos posibles, cómo habló
la persona si fue por voz, y los modismos del glosario que aparecen en el mensaje con su
equivalente y un ejemplo real (few-shot). Le pide responder solo con un JSON: `traduccion`, `tono`,
`genero`, `nota_cultural` y `region_origen`.

`leerRespuesta` valida lo que vuelve: la traducción tiene que ser texto no vacío, el tono tiene que
estar en la lista y la nota cultural y la región solo se aceptan como texto de largo acotado.

### El glosario cultural

`glosario.json` tiene 196 modismos del español paisa y del inglés de New York. Cada entrada trae el
término, su significado, el equivalente natural en la otra variedad, un ejemplo, el registro, si es
sensible (26 lo son) y la fuente. Cuando el mensaje contiene uno, se mete en el prompt ("'pilas' =
estar atento; en New York: 'get cracking'"), hasta 15 por mensaje y prefiriendo las expresiones más
largas. Ninguna entrada está validada por hablantes nativos todavía (`native_validated: false` en
las 196). Lo mismo pasa con el dataset de 1500 pares Paisa / NYC de `datasets/`.

### Idioma, tono y región sin IA

`dominio/analisis.js` detecta el idioma contando palabras funcionales (el, la, que, de frente a
the, and, of); si empata, pide escribir más. El tono sale de palabras señal, mayúsculas sostenidas y
"!!". La región de origen sale de regionalismos ("parce", "no manches", "che", "mate"). El modelo
también devuelve tono y región; el código local sirve de respaldo y de verificación.

## 4. La voz por dentro

### Entrada

`expo-audio` graba en el celular (funciona en Expo Go). Whisper transcribe con una API compatible
con OpenAI y corre local con faster-whisper o whisper.cpp; usamos el modelo `small` porque `tiny`
confunde jerga como "parce".

La prosodia (`dominio/prosodia.js`) mide cómo se dijo algo, no qué se dijo. La intensidad sale del
volumen promedio y del pico en dB (alta, media o baja). El ritmo sale de las palabras por segundo
(rápido desde 3.2, lento hasta 1.8). La voz es expresiva si el volumen varía 8 dB o más. Con eso se
infiere el tono: fuerte y expresiva es Alegre, fuerte y pareja es Enojado, baja es Preocupado,
lenta y pareja es Formal y expresiva es Amigable. Es una heurística. Las palabras mandan; la voz
solo decide cuando el texto es neutro. Además se calcula una velocidad de salida entre 0.85 y 1.2
para que la voz traducida imite el ritmo de quien habló.

### Género por el pitch

Primero inferíamos el género por el texto (cansada o cansado), pero en inglés casi no se marca y
fallaba. Además el servicio de traducción descartaba el campo `genero` y por eso la voz siempre
salía de hombre (ADR-019). Ahora `adaptadores/audio/genero.js` decodifica el audio con ffmpeg a PCM
mono de 16 bits y estima la frecuencia fundamental por autocorrelación: por debajo de 160 Hz es
hombre, por encima de 180 Hz es mujer y entre los dos no se decide. Si no se puede decidir se usa
el género que infiere el modelo y al final `ELEVENLABS_GENERO` (hombre). Solo sirve para elegir la
voz de salida, pero el valor se guarda por mensaje (`genero` en `mensaje_original`), así que
tenemos que decidir si hace falta guardarlo.

### Salida

Con `VOZ_MOTOR=auto` el orden es ElevenLabs, Azure Speech, una API compatible con OpenAI y la voz
del celular (`expo-speech`). En ElevenLabs (`eleven_multilingual_v2`) la emoción va en
`voice_settings` (menos stability es más expresivo y style exagera los modismos), la velocidad en
`speed` y la voz se elige por región y género: `es-CO` para la voz paisa y `en-US` para la de New
York, cada una de hombre o mujer. En Azure la emoción va en SSML (`angry`, `cheerful`, `sad`,
`friendly`) y en OpenAI (`gpt-4o-mini-tts`) como instrucción en lenguaje natural.
`dominio/voz.js` define una sola vez cómo suena cada tono y cada adaptador lo traduce a su API. El
audio vive 5 minutos en memoria (máximo 200) y no se guarda en disco.

Primero elegimos VoiceStudio (ADR-016) para tener voz local con emoción, pero en la Mac IndexTTS 2
no usaba la GPU y tardaba unos 30 segundos por frase. Lo revertimos y pasamos a ElevenLabs
(ADR-019), que responde en 1 a 5 segundos con acento regional. El costo es que el texto traducido
sale a un tercero y que las voces de su librería solo se usan por API con plan pago. Para la
presentación en la universidad usamos el plan básico (5 dólares); para la versión real calculamos
unos 100.000 pesos.

## 5. Los datos

![Modelo de datos](../entrega/diagramas/img/archify_modelo_datos.png)

*Figura 4. Modelo de datos del núcleo (`entrega/diagramas/modelo_datos.html`).*

La cadena principal es usuario, conversación, lenguaje por conversación, mensaje original y mensaje
destino. Una conversación tiene dos idiomas (origen y destino, con el campo `rol`), cada uno con su
región. El mensaje original guarda lo que dijo la persona con su canal, tono y género; el mensaje
destino guarda la traducción, la nota cultural, si fue aproximada y qué motor la hizo. Un reporte
es una queja sobre una traducción y solo se puede hacer una vez por traducción. El catálogo
(`lenguaje`, `region`, `pais`, `canal`, `entonacion`) son datos, así que el administrador agrega
idiomas sin tocar código (DRV-04). Las tablas de apoyo son `token_refresco`, `sesion_revocada` y
`recuperacion`.

Las reglas de negocio que más preguntan, cada una con su prueba: correo único (Usuario-RN-1), edad
mínima de 13 años (RN-2), contraseña de 8 o más caracteres con mayúscula, número y símbolo (RN-4),
código de recuperación que vence en 15 minutos (RN-8), región válida para el idioma
(Conversacion-RN-1), idioma de origen que no cambia (RN-2), par de idiomas soportado (RN-3) y nombre
de conversación de 3 a 80 caracteres sin símbolos ni groserías (RN-4). Las combinaciones únicas las
revisó el profesor el 02/12/2026 y nos pidió ajustarlas; estamos en eso.

SurrealDB es la base real (ADR-012). La escogimos porque guarda la cadena de relaciones como
enlaces nativos y la recorre sin JOIN, porque trae herramientas que nos facilitaron mucho el
trabajo (servidor MCP y la interfaz Surrealist, donde se ven el esquema, las relaciones y los
datos), porque su capa gestionada nos sale más barata y porque para nuestro volumen el rendimiento
frente a PostgreSQL es equivalente (28 ms por mensaje, muy lejos del límite de 3 s). Las reglas
quedan en el esquema con `ASSERT` y `UNIQUE`. SQLite (`node:sqlite`) solo se usa en pruebas, en
memoria; como las dos cumplen el puerto `Repositorio`, la misma suite corre contra las dos. Los
identificadores del dominio están en español y el esquema de SurrealDB en inglés (ADR-009).

## 6. Seguridad y privacidad

Sesiones (ADR-006): el token de acceso es un JWT HS256 de 15 minutos. El de refresco es una cadena
aleatoria de 48 bytes que dura 30 días, rota en cada uso y solo se guarda su hash SHA-256. Cerrar
sesión revoca el refresco y pone el `jti` del token de acceso en una lista de revocados hasta que
venza. Las contraseñas se guardan solo como hash bcrypt, y el login se bloquea un rato tras varios
fallos. Con un JWT largo solo no se puede cerrar sesión de verdad; con uno corto y refresco rotativo
sí, y si alguien usa dos veces el mismo refresco, el segundo uso falla.

Datos personales (ADR-010, Ley 1581 de 2012): el contenido de mensajes y traducciones se guarda
cifrado con AES-256-GCM, que además detecta si alguien alteró el dato. La clave viene de
`TALKLATE_CLAVE_CIFRADO` y en producción el servidor no arranca sin ella. Cada persona solo ve sus
conversaciones, al registrarse queda guardado cuando aceptó la política de datos, puede eliminar su
cuenta con todo lo suyo (HU0026) y el log descarta por código `password`, `token`, `correo`,
`contenido`, `texto` y `codigo`.

Límites contra abuso (DRV-06):

| Qué | Límite |
| --- | --- |
| Mensajes | 30 por minuto por usuario |
| Voces sintetizadas | 40 por minuto por usuario |
| Registros | 10 por hora por IP |
| Recuperar contraseña | 5 cada 15 minutos por IP |
| Tamaño del mensaje | 5000 caracteres; 1000 para voz de salida |
| Audio | 10 MB |
| Petición JSON | 1 MB (15 MB en el endpoint de voz) |

Todas las llamadas externas tienen tiempo límite (Vertex 30 s sin reintentos, Whisper 30 s,
ElevenLabs 20 s, ffmpeg 15 s, Qwen 60 s) y un tope de 1024 tokens de salida. Los contadores viven
en memoria, así que sirven para una sola instancia.

Trivy (ADR-018) revisa dependencias, secretos y configuraciones en cada PR, en cada push a
`develop` y `main` y cada lunes, y bloquea el merge si encuentra algo alto o crítico. El 05/11
encontró 1 alta en el backend y 1 crítica y 50 altas en el frontend, casi todas en librerías de
Expo, y las corregimos con `overrides`. En el reescaneo del 12/11 quedó en cero, con una excepción
documentada (`decode-uri-component`, vence el 28/02/2027) porque la versión parchada rompe la
navegación. No usamos `trivy-action` porque fue comprometida en marzo de 2026; el CI baja el binario
oficial y verifica el checksum.

OWASP LLM Top 10 (edición 2026): el profesor nos preguntó si lo habíamos aplicado. Los controles
existían pero no los habíamos contrastado con la lista; ahora están en `calidad/owasp_llm_top10.md`.
Nuestro argumento central es que el modelo solo recibe texto y devuelve texto: no tiene
herramientas, no toca la base, no envía correos y no ve datos de otros usuarios, así que un mensaje
malicioso solo puede dañar su propia traducción. Están cubiertos LLM03 (Excessive Agency), LLM08
(Hidden Context Exposure) y LLM10 (Improper Output Handling); LLM09 (vectores y embeddings) no
aplica porque no hay RAG, y los otros seis están parciales.

## 7. La app

Expo SDK 58 con React Native 0.88 nos da una sola base de código para iOS, Android y web (DRV-07).
La navegación es por carpetas con expo-router, los estilos con NativeWind y los componentes de UI
vienen del template Luna (ADR-007). El estado global va en Context API: `AuthContext` (sesión
guardada en el celular), `ConversacionesContext`, tema y menú lateral. La probamos siempre en el
celular con Expo Go.

Las pantallas son bienvenida, login, registro y recuperar contraseña; inicio, que es la lista de
conversaciones con búsqueda (tolera tildes, puntuación y errores de tipeo), el botón + y un menú de
tres puntos por tarjeta; el chat; historial; perfil y política de datos; reportar un problema, y
las pantallas de administración de idiomas, reportes y problemas.

El chat tiene dos modos que se cambian con un icono y se recuerdan: la burbuja de voz ("Toca la
burbuja y habla"), que graba, traduce y reproduce, y el chat clásico, donde cada mensaje muestra su
traducción, la nota cultural desplegable y el aviso de traducción aproximada. Nueva conversación
tiene tres selectores con bandera (Traducir a, Región del idioma de destino y Mi idioma) y el botón
"Empezar a traducir".

Archivos clave: `lib/api.ts` (cliente de la API, resuelve el servidor en web, Expo Go y emulador y
renueva el token solo), `lib/grabacion.ts` (graba, mide volumen y entrega base64), `lib/voz.ts`
(reproduce la voz natural o la del celular), `lib/reglas.ts` y `components/talklate/` (`ChatView`,
`TranslatorInput`, `MessageBubble`, `NuevaConversacion`, `BurbujaVoz`).

## 8. Pruebas y CI

La pirámide (ADR-017) tiene 78 unitarias (73 del backend y 5 del frontend) que prueban una regla a
la vez con piezas falsas en menos de 2 s; 29 de integración (18 de la API corridas contra SQLite y
contra SurrealDB, más 11 de problemas) que tardan unos 3 s, y 4 de punta a punta (2 de la API y 2
en navegador con Playwright) que tardan cerca de un minuto. La cobertura del backend es 96.5 % de
líneas y el CI falla si baja de 80 %. La prueba de navegador abre la app en Chromium con pantalla de
celular, inicia sesión, crea una conversación a Inglés / New York y comprueba la traducción de "Hay
que ponerse las pilas con el trabajo". Los jobs del CI son `backend`, `backend-surreal`,
`frontend`, `e2e-web` y `trivy`, y todos tienen que pasar para hacer merge. Una regla nuestra: no se
desactiva una prueba para que pase.

## 9. Dónde estamos débiles

Lo que ya corregimos el 12/11: la entrega decía VoiceStudio, Qwen como motor principal, 51 pruebas,
8 puertos, Expo SDK 57 y francés y portugués inactivos. Lo arreglamos con ADR-019 y ADR-020, los 11
documentos afectados, la política de datos, la matriz y la entrega 1.2. Ese mismo día cerramos
varias brechas de OWASP: validación de `nota_cultural` y `region_origen`, tope de salida de Qwen,
tiempo límite de Vertex, límite de reportes de problemas, terceros y género en la política y la
matriz, y `ADMIN_PASSWORD` obligatorio en producción.

Lo que sigue abierto:

- Calidad sin medir con el motor de producción. El 14 de 15 (93 %) es del motor de reglas, hecho
  con esos mismos modismos: es línea base, no evidencia. Tenemos el feedback positivo de los
  estudiantes de idiomas, pero no una medición formal con Claude.
- Tiempos sin medición formal. Con Claude y ElevenLabs los medimos a mano varias veces, sin registro
  ni prueba de carga.
- Glosario sin validar con nativos (0 de 196).
- Las pruebas en el celular son manuales; no hay pruebas automáticas en un dispositivo.
- La detección de tono por la voz es una heurística.
- Dependemos de internet y de las credenciales de Google para traducir.
- El texto entra al prompt sin marcarse como dato y no hay pruebas de inyección (LLM01). El riesgo
  es bajo porque solo afecta la propia traducción, y preferimos no tocar el prompt sin poder
  probarlo con el modelo real.
- El texto de cada mensaje sale a Google Cloud y la app no lo recuerda en pantalla (LLM02). Está en
  la política de datos; falta el aviso.
- No hay tope de gasto para Vertex ni ElevenLabs y los límites viven en memoria (LLM06).
- No hay SBOM y falta revisar los términos de Google, Anthropic y ElevenLabs sobre retención y
  entrenamiento (LLM04).
- El género inferido de la voz se guarda por mensaje.
- El correo personal del administrador por defecto sigue en el código y en los README, y el campo
  `contacto` de los problemas es texto libre.
- Los modelos por defecto no coinciden (`claude-sonnet-4-6` en Vertex y `claude-sonnet-5-5` en la
  API directa) y `run-talklate.sh` trae escrito el identificador del proyecto de Google.
- Límites de alcance: solo español de Antioquia e inglés de New York, tiempo real por turno, región
  por vocabulario y no por acento, sin despliegue todavía (será en GCP) y sin correo real (el
  código de recuperación sale por consola).

## 10. Preguntas que nos pueden hacer

Qué hace TalkLate que no haga Google Translate: adapta el mensaje a una región concreta, conserva
el tono y los modismos, explica la adaptación con una nota cultural y habla con la emoción del
mensaje.

Por qué hexagonal: para que las reglas no dependan de ninguna tecnología. Cambiamos VoiceStudio por
ElevenLabs y Qwen por Claude agregando adaptadores, las pruebas unitarias corren sin internet y
`arch:check` evita que se rompa la separación.

Por qué monolito: dos personas, seis meses, traducción por turno y nada asíncrono. Es modular, así
que partirlo después sería mover carpetas.

Por qué SurrealDB y no PostgreSQL: lo evaluamos en la revisión del 22/10. En rendimiento no había
diferencia que el usuario notara; nos quedamos con SurrealDB por los enlaces nativos que siguen el
dominio, por las herramientas (MCP y Surrealist) y por costo (ADR-012).

Por qué Claude en Vertex y no Qwen: porque la prioridad es la calidad cultural (DRV-02) y Claude nos
resultó más confiable. Qwen sigue detrás del mismo puerto. El costo es que el texto sale a Google
Cloud, cada traducción cuesta y sin internet no hay traducción general.

Cuánto cuesta: para la versión real calculamos unos 500.000 pesos de Google Cloud y 100.000 de
ElevenLabs. Para la presentación en la universidad usamos la capa gratuita de Google Cloud y el
plan básico de ElevenLabs (5 dólares).

Qué pasa si falla la IA: el motor caído se salta 60 segundos. Si es Claude, el motor de reglas solo
traduce los modismos que conoce y en lo demás la persona ve un error claro.

Cómo saben que traduce bien: reportes de usuarios, notas culturales, glosario con fuente, la línea
base y la prueba con estudiantes de idiomas de la universidad, que dieron feedback positivo. Falta
la medición formal con Claude y la validación del glosario con nativos.

Detecta emociones: estima uno de seis tonos por las palabras y, en voz, por volumen, ritmo y
variación. No es un modelo de reconocimiento de emociones.

Cómo protegen los datos y qué sale a terceros: secciones 6 y 2. El audio original no sale del
servidor.

Aplicaron OWASP LLM Top 10: sí, 3 cubiertos, 1 no aplica y 6 parciales con plan de cierre.

Quién escribió el código: nosotros, con apoyo de Claude Code, declarado en el marco metodológico.
Cada decisión está en un ADR y cada regla tiene su prueba.

Qué sigue: la medición formal con Claude, validar el glosario con nativos, desplegar en GCP y el
envío real de correos.

## 11. Demo

Una forma de contarlo en cinco minutos: el problema (la traducción literal de "ponerse las pilas"
no significa nada en inglés), la solución (traducir intención, tono y modismos para una región), la
demo en vivo (crear la conversación, escribir el modismo, ver la nota cultural, hablar un mensaje y
escuchar la traducción), el diagrama hexagonal, la pirámide con Trivy y OWASP, y lo que falta.

Antes de la demo revisamos:

- [ ] `./run-talklate.sh --full` levanta backend, Expo y Whisper (ya no levanta Ollama).
- [ ] Credenciales de Google activas (`gcloud auth application-default login`) y el proyecto de
  Vertex con acceso a Claude; Whisper `small` disponible.
- [ ] `ELEVENLABS_API_KEY` y las voces configuradas.
- [ ] Celular con Expo Go en la misma red que el servidor.
- [ ] Contraseña del administrador cambiada (no mostrar `Admin123!`).
- [ ] Si falla la voz, la app usa sola la del celular; si falla Claude, el motor de reglas solo
  cubre los modismos conocidos, así que probamos antes con internet y credenciales.
- [ ] Diagramas abiertos: `entrega/diagramas/arquitectura_hexagonal.html`,
  `arquitectura_talklate.html`, `secuencia_voz.html` y `modelo_datos.html`.

## 12. Glosario corto

- ADC: credenciales por defecto de Google; el programa se autentica sin clave escrita en el código.
- Adaptador: pieza que conecta el núcleo con una tecnología concreta cumpliendo un puerto.
- AES-256-GCM: cifrado simétrico con autenticación.
- Circuit Breaker: deja de llamar por un tiempo a un servicio que está fallando.
- Driver: requisito medible que obliga a tomar una decisión de arquitectura.
- Pitch: agudeza de la voz (frecuencia fundamental).
- Prompt injection: el texto del usuario intenta cambiar las instrucciones del modelo.
- Prosodia: cómo se dice algo (volumen, ritmo, entonación).
- Puerto: contrato que el núcleo le exige al exterior.
- SBOM: lista de todos los componentes de software de un sistema.
- Transcreación: traducir recreando la intención y el tono para otra cultura.
