# Guia tecnica para exponer

Version 2.0 (04/12/2026). La primera version es del 12/11/2026.

Son nuestras notas de estudio de la parte tecnica de TalkLate: como viaja un mensaje, como esta
armado el backend, como funcionan la traduccion y la voz, y donde estamos debiles. No repiten la
entrega; cuando algo esta bien explicado alli, lo enlazamos. La parte de producto, requisitos y
metodologia esta en `manual_de_entendimiento_talklate.md`.

Documentos de la entrega que conviene tener a mano: 07 arquitectura, 10 componentes, 11 ADR, 12
modelo de datos, 16 y 17 datos personales, 18 piramide de pruebas, 19 Trivy y 20 OWASP (todos en
`entrega/fuente/`).

## 1. Recorrido de un mensaje

Si entendemos esta parte, entendemos el sistema.

### Crear la conversacion

En Nueva conversacion la persona elige el idioma destino (Ingles), la region de ese idioma (New
York) y, si quiere, su propio idioma (por defecto "Detectar automaticamente"). La app llama
`POST /api/v1/conversaciones` y el backend valida que el idioma este activo, que la region sea
valida para ese idioma y que algun motor soporte el par. La configuracion se hace una sola vez
(HU0009).

### Un mensaje escrito

Tomemos "Hay que ponerse las pilas con el trabajo":

1. La app envia `POST /conversaciones/:id/mensajes` con el texto y el canal `texto`
   (`frontend/lib/api.ts`).
2. El backend comprueba que la conversacion sea de ese usuario; si no, responde que no existe, para
   no revelar que existe (`aplicacion/conversaciones.js`, `delUsuario`).
3. Valida que el contenido tenga de 1 a 5000 caracteres (`dominio/validaciones.js`).
4. Si es el primer mensaje, detecta el idioma de origen (palabras comunes del espanol contra las
   del ingles, tildes, enie y signos de apertura) y lo deja fijo para esa conversacion. Tambien
   intenta reconocer la region de origen por regionalismos, por ejemplo "parce" para Antioquia
   (`dominio/analisis.js`, `asegurarOrigen`).
5. Calcula el tono por las palabras ("idiota", "urgente", "felicidades", "estimado"); las mayusculas
   sostenidas o "!!" suman enojo (`detectarTono`).
6. Llama al servicio de traduccion, que prueba los motores en orden (seccion 3).
7. El motor devuelve un JSON con traduccion, tono, genero de quien escribe, nota cultural y region
   de origen (`adaptadores/traduccion/prompt.js`).
8. Cifra el original y la traduccion con AES-256-GCM y los guarda en `mensaje_original` y
   `mensaje_destino` (`adaptadores/cifrado/aesGcm.js`).
9. Responde con el mensaje, la traduccion, la nota cultural, el tono, la configuracion y los datos
   de entrega: si hay que reproducir audio, a que velocidad y con que genero (`enviarMensaje`).

El resultado esperado es "We need to get cracking on the work", con tono Preocupado y una nota
cultural. Es lo mismo que comprueba la prueba automatica en navegador.

### Un mensaje hablado

![Recorrido de un mensaje de voz](../entrega/diagramas/img/archify_secuencia_voz.png)

*Figura 1. Recorrido de un mensaje de voz (version interactiva en `entrega/diagramas/secuencia_voz.html`).*

Es el mismo flujo con pasos extra al inicio y al final. La app graba con `expo-audio` y mientras
graba mide el volumen cada 100 ms, que resume en tres numeros: volumen promedio, maximo y variacion
en decibelios. Envia el audio en base64 con esas medidas a `POST /conversaciones/:id/mensajes/voz`,
donde se valida el formato (m4a, aac, webm, wav...) y que pese menos de 10 MB.

El servidor manda el audio a Whisper y recibe el texto; si no escucho nada, pide acercarse al
microfono. Con el volumen y las palabras por segundo calcula la prosodia (intensidad, ritmo y si la
voz fue expresiva) y de ahi un tono de la voz. Con ffmpeg mide el pitch para estimar el genero.
Despues sigue igual que un mensaje escrito, pero el prompt incluye como hablo la persona ("hablo
fuerte, rapido, con mucha variacion").

La respuesta trae `reproducir_audio: true`, y la app llama `POST /voz` con el texto traducido, el
tono, el genero y el ritmo. El servidor pide la voz a ElevenLabs, guarda el mp3 en memoria 5
minutos y devuelve una URL con un identificador aleatorio de 128 bits. Si no hay voz natural, la
app usa la del celular con tono y velocidad ajustados. Al volver a pulsar "Escuchar" reusa el audio
que ya tiene.

La regla de mismo canal (HU0005) es simple: quien escribe recibe texto y quien habla recibe voz.

### La respuesta del Interlocutor

El Cliente marca el mensaje como de la otra persona y el sistema traduce en sentido contrario. En
el codigo es el campo `remitente: "usuario" | "interlocutor"`. No se puede registrar un mensaje del
Interlocutor antes del primero del Cliente, porque todavia no se conoce el idioma de origen.

## 2. Arquitectura

### Contenedores y servicios externos

Son tres contenedores. La app movil (Expo SDK 58, React Native 0.88, expo-router y NativeWind) es un
cliente delgado: pantallas, grabar y reproducir, sin logica de negocio. La API (Node.js 22.5+,
Express 4, monolito modular, REST en `/api/v1`) tiene toda la logica. La base de datos es SurrealDB
3.x en SurrealDB Cloud; SQLite solo se usa en las pruebas.

| Servicio | Donde corre | Para que | Que sale del servidor |
| --- | --- | --- | --- |
| Whisper | Nuestro servidor | Voz a texto | Nada, por defecto |
| ffmpeg | Nuestro servidor | Medir el pitch | Nada |
| Claude Sonnet en Vertex AI | Google Cloud | Traducir (motor principal) | El texto del mensaje y el contexto del prompt |
| Ollama con Qwen (`qwen2.5:7b`) | Nuestro servidor | Traducir (alternativo) | Nada |
| ElevenLabs | Nube | Voz con emocion | El texto traducido |
| Azure Speech u OpenAI | Nube | Voz de respaldo, si estan configurados | El texto traducido |

En la demo el servidor es una Mac M5 de 32 GB. El despliegue lo vamos a hacer en Google Cloud y
todavia esta pendiente.

![Arquitectura con voz](../entrega/diagramas/img/archify_general.png)

*Figura 2. Arquitectura general con voz (`entrega/diagramas/arquitectura_talklate.html`).*

Elegimos un monolito y no microservicios porque somos dos personas con seis meses, una traduccion
por turno no necesita nada asincrono y un monolito modular nos da limites claros sin operar muchos
servicios. Si algun dia crece, la arquitectura hexagonal ya lo separa por dentro y partirlo seria
mover carpetas (ADR-002 y ADR-013).

### Arquitectura hexagonal

La forma en que nos la explicamos es con un electrodomestico y un enchufe. El electrodomestico (el
nucleo, con las reglas del negocio) solo sabe que necesita corriente, no si viene de la pared o de
una bateria. El enchufe es el puerto: un contrato que dice que se necesita y con que forma. Cada
fuente concreta que cumple el contrato es un adaptador.

En TalkLate el nucleo (dominio y casos de uso) tiene las validaciones, el orden de los pasos al
enviar un mensaje y la logica de los respaldos, y no sabe que existen Express, SurrealDB, Claude o
ElevenLabs. Solo conoce puertos como "algo que traduzca" o "algo que guarde conversaciones".

Nos sirvio de verdad en tres cosas. Cambiamos de VoiceStudio a ElevenLabs y de Qwen a Claude en
Vertex agregando un adaptador cada vez, sin tocar los casos de uso; lo mismo con SQLite y
SurrealDB. Los casos de uso se prueban con adaptadores falsos, y por eso las 78 pruebas unitarias
corren en menos de 2 segundos sin internet ni claves. Y `npm run arch:check` (dependency-cruiser)
falla en el CI si alguien hace que el nucleo importe algo de afuera.

![Arquitectura hexagonal](../entrega/diagramas/img/archify_hexagonal.png)

*Figura 3. Arquitectura hexagonal del backend (`entrega/diagramas/arquitectura_hexagonal.html`). Las flechas punteadas hacia los puertos quieren decir "implementa el contrato".*

### Los 9 puertos

| Puerto | Para que | Quien lo cumple |
| --- | --- | --- |
| `Repositorio` | Guardar y leer usuarios, conversaciones, mensajes, catalogo y reportes | SurrealDB y SQLite (pruebas) |
| `MotorTraduccion` | Traducir | Claude (Vertex o API directa), Qwen y motor de reglas |
| `Transcriptor` | Audio a texto | Whisper |
| `Sintetizador` | Texto a voz con emocion | ElevenLabs, Azure y OpenAI |
| `DetectorGenero` | Estimar el genero por el pitch | ffmpeg con autocorrelacion |
| `Notificador` | Enviar el codigo de recuperacion | Consola (en el MVP no hay correo real) |
| `Cifrador` | Cifrar mensajes en reposo | AES-256-GCM |
| `Hasheador` | Hash de contrasenas y codigos | bcrypt |
| `FirmadorTokens` | Firmar y verificar el token de acceso | JWT (HS256) |

`asegurarPuerto()` revisa al arrancar el servidor que cada adaptador cumpla su contrato, para no
descubrirlo en mitad de una peticion.

### Donde esta cada cosa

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
configuracion, arma Claude (Vertex) y despues reglas; con `TRADUCTOR=auto` arma Qwen, Claude y
reglas; con `VOZ_MOTOR=auto` arma ElevenLabs, Azure y OpenAI. Cambiar de motor es cambiar una
variable.

### La API

Es REST bajo `/api/v1`, documentada con OpenAPI 3.0 en `/api/v1/docs`, con errores en formato
`{ statusCode, message, path }` y 22 rutas:

- Cuenta: `POST /auth/registro`, `/auth/login`, `/auth/refrescar`, `/auth/recuperar`,
  `/auth/restablecer`, `/auth/logout`; `GET` y `DELETE /usuarios/yo`.
- Catalogo: `GET /catalogo` (idiomas, regiones, tonos, canales).
- Conversaciones: `GET` y `POST /conversaciones`; `GET`, `PATCH` y `DELETE /conversaciones/:id`.
- Mensajes: `POST /conversaciones/:id/mensajes` y `/mensajes/voz`.
- Voz: `POST /voz` y `GET /voz/audio/:id`.
- Reportes: `POST /reportes`; para admin `GET /admin/reportes` y `PATCH /admin/reportes/:id`.
- Problemas de la app: `POST /problemas` (10 por hora por usuario); para admin
  `GET /admin/problemas` y `PATCH /admin/problemas/:id`.
- Administracion: `POST /admin/idiomas`, `GET` y `PATCH /admin/idiomas/:id`; `POST /admin/regiones`
  y `GET /admin/regiones/:id`.
- Salud: `GET /health`, con el estado de la base y de los motores.

## 3. La traduccion por dentro

### Cadena de motores y Circuit Breaker

`aplicacion/traduccion.js` recibe una lista de motores y usa el primero que responda. Con nuestra
configuracion (`./run-talklate.sh`, `TRADUCTOR=claude`) el primero es Claude Sonnet en Vertex AI
(ADR-020). Se autentica con las credenciales de Google (ADC), sin clave en el codigo, tiene un
tiempo limite de 30 s y no reintenta. Lo dejamos como principal porque nos resulto el mas
confiable en la calidad de la traduccion; a cambio, el texto sale a Google Cloud y cada traduccion
cuesta.

El segundo es el motor de reglas, un traductor propio espanol e ingles con un diccionario de
modismos. Solo traduce si el texto trae al menos un modismo o frase que conoce; si no, devuelve un
error ("No pudimos traducir tu mensaje en este momento"). Lo decidimos asi despues de ver que
entregaba cosas como "eat go" con total confianza. Cuando traduce y quedan palabras sin traducir,
marca la traduccion como aproximada y la app lo avisa.

Qwen 2.5 (7B) en Ollama sigue disponible detras del mismo puerto (`TRADUCTOR=auto` o `qwen`): no
cobra por mensaje y el texto no sale del servidor. Tambien esta Claude por la API directa de
Anthropic (`ANTHROPIC_API_KEY`).

Si un motor falla, el Circuit Breaker lo salta durante 60 segundos para no esperar su tiempo limite
en cada mensaje. Eso responde al driver de continuidad (DRV-05), aunque hoy de forma parcial: si
Claude se cae, el motor de reglas solo cubre los modismos que conoce. Con Qwen en la cadena el
respaldo es mas amplio.

### El prompt

El prompt (`adaptadores/traduccion/prompt.js`) es el mismo para todos los modelos y es de
transcreacion cultural. Le pide al modelo que no traduzca palabra por palabra sino que entienda la
intencion, la situacion y el tono y lo diga como lo diria alguien de la region destino, con el
mismo registro. Le pasa los idiomas y regiones de origen y destino, los tonos posibles, como hablo
la persona si fue por voz, y los modismos del glosario que aparecen en el mensaje con su
equivalente y un ejemplo real (few-shot). Le pide responder solo con un JSON: `traduccion`, `tono`,
`genero`, `nota_cultural` y `region_origen`.

`leerRespuesta` valida lo que vuelve: la traduccion tiene que ser texto no vacio, el tono tiene que
estar en la lista y la nota cultural y la region solo se aceptan como texto de largo acotado.

### El glosario cultural

`glosario.json` tiene 196 modismos del espanol paisa y del ingles de New York. Cada entrada trae el
termino, su significado, el equivalente natural en la otra variedad, un ejemplo, el registro, si es
sensible (26 lo son) y la fuente. Cuando el mensaje contiene uno, se mete en el prompt ("'pilas' =
estar atento; en New York: 'get cracking'"), hasta 15 por mensaje y prefiriendo las expresiones mas
largas. Ninguna entrada esta validada por hablantes nativos todavia (`native_validated: false` en
las 196). Lo mismo pasa con el dataset de 1500 pares Paisa / NYC de `datasets/`.

### Idioma, tono y region sin IA

`dominio/analisis.js` detecta el idioma contando palabras funcionales (el, la, que, de frente a
the, and, of); si empata, pide escribir mas. El tono sale de palabras senal, mayusculas sostenidas y
"!!". La region de origen sale de regionalismos ("parce", "no manches", "che", "mate"). El modelo
tambien devuelve tono y region; el codigo local sirve de respaldo y de verificacion.

## 4. La voz por dentro

### Entrada

`expo-audio` graba en el celular (funciona en Expo Go). Whisper transcribe con una API compatible
con OpenAI y corre local con faster-whisper o whisper.cpp; usamos el modelo `small` porque `tiny`
confunde jerga como "parce".

La prosodia (`dominio/prosodia.js`) mide como se dijo algo, no que se dijo. La intensidad sale del
volumen promedio y del pico en dB (alta, media o baja). El ritmo sale de las palabras por segundo
(rapido desde 3.2, lento hasta 1.8). La voz es expresiva si el volumen varia 8 dB o mas. Con eso se
infiere el tono: fuerte y expresiva es Alegre, fuerte y pareja es Enojado, baja es Preocupado,
lenta y pareja es Formal y expresiva es Amigable. Es una heuristica. Las palabras mandan; la voz
solo decide cuando el texto es neutro. Ademas se calcula una velocidad de salida entre 0.85 y 1.2
para que la voz traducida imite el ritmo de quien hablo.

### Genero por el pitch

Primero inferiamos el genero por el texto (cansada o cansado), pero en ingles casi no se marca y
fallaba. Ademas el servicio de traduccion descartaba el campo `genero` y por eso la voz siempre
salia de hombre (ADR-019). Ahora `adaptadores/audio/genero.js` decodifica el audio con ffmpeg a PCM
mono de 16 bits y estima la frecuencia fundamental por autocorrelacion: por debajo de 160 Hz es
hombre, por encima de 180 Hz es mujer y entre los dos no se decide. Si no se puede decidir se usa
el genero que infiere el modelo y al final `ELEVENLABS_GENERO` (hombre). Solo sirve para elegir la
voz de salida, pero el valor se guarda por mensaje (`genero` en `mensaje_original`), asi que
tenemos que decidir si hace falta guardarlo.

### Salida

Con `VOZ_MOTOR=auto` el orden es ElevenLabs, Azure Speech, una API compatible con OpenAI y la voz
del celular (`expo-speech`). En ElevenLabs (`eleven_multilingual_v2`) la emocion va en
`voice_settings` (menos stability es mas expresivo y style exagera los modismos), la velocidad en
`speed` y la voz se elige por region y genero: `es-CO` para la voz paisa y `en-US` para la de New
York, cada una de hombre o mujer. En Azure la emocion va en SSML (`angry`, `cheerful`, `sad`,
`friendly`) y en OpenAI (`gpt-4o-mini-tts`) como instruccion en lenguaje natural.
`dominio/voz.js` define una sola vez como suena cada tono y cada adaptador lo traduce a su API. El
audio vive 5 minutos en memoria (maximo 200) y no se guarda en disco.

Primero elegimos VoiceStudio (ADR-016) para tener voz local con emocion, pero en la Mac IndexTTS 2
no usaba la GPU y tardaba unos 30 segundos por frase. Lo revertimos y pasamos a ElevenLabs
(ADR-019), que responde en 1 a 5 segundos con acento regional. El costo es que el texto traducido
sale a un tercero y que las voces de su libreria solo se usan por API con plan pago. Para la
presentacion en la universidad usamos el plan basico (5 dolares); para la version real calculamos
unos 100.000 pesos.

## 5. Los datos

![Modelo de datos](../entrega/diagramas/img/archify_modelo_datos.png)

*Figura 4. Modelo de datos del nucleo (`entrega/diagramas/modelo_datos.html`).*

La cadena principal es usuario, conversacion, lenguaje por conversacion, mensaje original y mensaje
destino. Una conversacion tiene dos idiomas (origen y destino, con el campo `rol`), cada uno con su
region. El mensaje original guarda lo que dijo la persona con su canal, tono y genero; el mensaje
destino guarda la traduccion, la nota cultural, si fue aproximada y que motor la hizo. Un reporte
es una queja sobre una traduccion y solo se puede hacer una vez por traduccion. El catalogo
(`lenguaje`, `region`, `pais`, `canal`, `entonacion`) son datos, asi que el administrador agrega
idiomas sin tocar codigo (DRV-04). Las tablas de apoyo son `token_refresco`, `sesion_revocada` y
`recuperacion`.

Las reglas de negocio que mas preguntan, cada una con su prueba: correo unico (Usuario-RN-1), edad
minima de 13 anos (RN-2), contrasena de 8 o mas caracteres con mayuscula, numero y simbolo (RN-4),
codigo de recuperacion que vence en 15 minutos (RN-8), region valida para el idioma
(Conversacion-RN-1), idioma de origen que no cambia (RN-2), par de idiomas soportado (RN-3) y nombre
de conversacion de 3 a 80 caracteres sin simbolos ni groserias (RN-4). Las combinaciones unicas las
reviso el profesor el 02/12/2026 y nos pidio ajustarlas; estamos en eso.

SurrealDB es la base real (ADR-012). La escogimos porque guarda la cadena de relaciones como
enlaces nativos y la recorre sin JOIN, porque trae herramientas que nos facilitaron mucho el
trabajo (servidor MCP y la interfaz Surrealist, donde se ven el esquema, las relaciones y los
datos), porque su capa gestionada nos sale mas barata y porque para nuestro volumen el rendimiento
frente a PostgreSQL es equivalente (28 ms por mensaje, muy lejos del limite de 3 s). Las reglas
quedan en el esquema con `ASSERT` y `UNIQUE`. SQLite (`node:sqlite`) solo se usa en pruebas, en
memoria; como las dos cumplen el puerto `Repositorio`, la misma suite corre contra las dos. Los
identificadores del dominio estan en espanol y el esquema de SurrealDB en ingles (ADR-009).

## 6. Seguridad y privacidad

Sesiones (ADR-006): el token de acceso es un JWT HS256 de 15 minutos. El de refresco es una cadena
aleatoria de 48 bytes que dura 30 dias, rota en cada uso y solo se guarda su hash SHA-256. Cerrar
sesion revoca el refresco y pone el `jti` del token de acceso en una lista de revocados hasta que
venza. Las contrasenas se guardan solo como hash bcrypt, y el login se bloquea un rato tras varios
fallos. Con un JWT largo solo no se puede cerrar sesion de verdad; con uno corto y refresco rotativo
si, y si alguien usa dos veces el mismo refresco, el segundo uso falla.

Datos personales (ADR-010, Ley 1581 de 2012): el contenido de mensajes y traducciones se guarda
cifrado con AES-256-GCM, que ademas detecta si alguien altero el dato. La clave viene de
`TALKLATE_CLAVE_CIFRADO` y en produccion el servidor no arranca sin ella. Cada persona solo ve sus
conversaciones, al registrarse queda guardado cuando acepto la politica de datos, puede eliminar su
cuenta con todo lo suyo (HU0026) y el log descarta por codigo `password`, `token`, `correo`,
`contenido`, `texto` y `codigo`.

Limites contra abuso (DRV-06):

| Que | Limite |
| --- | --- |
| Mensajes | 30 por minuto por usuario |
| Voces sintetizadas | 40 por minuto por usuario |
| Registros | 10 por hora por IP |
| Recuperar contrasena | 5 cada 15 minutos por IP |
| Tamano del mensaje | 5000 caracteres; 1000 para voz de salida |
| Audio | 10 MB |
| Peticion JSON | 1 MB (15 MB en el endpoint de voz) |

Todas las llamadas externas tienen tiempo limite (Vertex 30 s sin reintentos, Whisper 30 s,
ElevenLabs 20 s, ffmpeg 15 s, Qwen 60 s) y un tope de 1024 tokens de salida. Los contadores viven
en memoria, asi que sirven para una sola instancia.

Trivy (ADR-018) revisa dependencias, secretos y configuraciones en cada PR, en cada push a
`develop` y `main` y cada lunes, y bloquea el merge si encuentra algo alto o critico. El 05/11
encontro 1 alta en el backend y 1 critica y 50 altas en el frontend, casi todas en librerias de
Expo, y las corregimos con `overrides`. En el reescaneo del 12/11 quedo en cero, con una excepcion
documentada (`decode-uri-component`, vence el 28/02/2027) porque la version parchada rompe la
navegacion. No usamos `trivy-action` porque fue comprometida en marzo de 2026; el CI baja el binario
oficial y verifica el checksum.

OWASP LLM Top 10 (edicion 2026): el profesor nos pregunto si lo habiamos aplicado. Los controles
existian pero no los habiamos contrastado con la lista; ahora estan en `calidad/owasp_llm_top10.md`.
Nuestro argumento central es que el modelo solo recibe texto y devuelve texto: no tiene
herramientas, no toca la base, no envia correos y no ve datos de otros usuarios, asi que un mensaje
malicioso solo puede danar su propia traduccion. Estan cubiertos LLM03 (Excessive Agency), LLM08
(Hidden Context Exposure) y LLM10 (Improper Output Handling); LLM09 (vectores y embeddings) no
aplica porque no hay RAG, y los otros seis estan parciales.

## 7. La app

Expo SDK 58 con React Native 0.88 nos da una sola base de codigo para iOS, Android y web (DRV-07).
La navegacion es por carpetas con expo-router, los estilos con NativeWind y los componentes de UI
vienen del template Luna (ADR-007). El estado global va en Context API: `AuthContext` (sesion
guardada en el celular), `ConversacionesContext`, tema y menu lateral. La probamos siempre en el
celular con Expo Go.

Las pantallas son bienvenida, login, registro y recuperar contrasena; inicio, que es la lista de
conversaciones con busqueda (tolera tildes, puntuacion y errores de tipeo), el boton + y un menu de
tres puntos por tarjeta; el chat; historial; perfil y politica de datos; reportar un problema, y
las pantallas de administracion de idiomas, reportes y problemas.

El chat tiene dos modos que se cambian con un icono y se recuerdan: la burbuja de voz ("Toca la
burbuja y habla"), que graba, traduce y reproduce, y el chat clasico, donde cada mensaje muestra su
traduccion, la nota cultural desplegable y el aviso de traduccion aproximada. Nueva conversacion
tiene tres selectores con bandera (Traducir a, Region del idioma de destino y Mi idioma) y el boton
"Empezar a traducir".

Archivos clave: `lib/api.ts` (cliente de la API, resuelve el servidor en web, Expo Go y emulador y
renueva el token solo), `lib/grabacion.ts` (graba, mide volumen y entrega base64), `lib/voz.ts`
(reproduce la voz natural o la del celular), `lib/reglas.ts` y `components/talklate/` (`ChatView`,
`TranslatorInput`, `MessageBubble`, `NuevaConversacion`, `BurbujaVoz`).

## 8. Pruebas y CI

La piramide (ADR-017) tiene 78 unitarias (73 del backend y 5 del frontend) que prueban una regla a
la vez con piezas falsas en menos de 2 s; 29 de integracion (18 de la API corridas contra SQLite y
contra SurrealDB, mas 11 de problemas) que tardan unos 3 s, y 4 de punta a punta (2 de la API y 2
en navegador con Playwright) que tardan cerca de un minuto. La cobertura del backend es 96.5 % de
lineas y el CI falla si baja de 80 %. La prueba de navegador abre la app en Chromium con pantalla de
celular, inicia sesion, crea una conversacion a Ingles / New York y comprueba la traduccion de "Hay
que ponerse las pilas con el trabajo". Los jobs del CI son `backend`, `backend-surreal`,
`frontend`, `e2e-web` y `trivy`, y todos tienen que pasar para hacer merge. Una regla nuestra: no se
desactiva una prueba para que pase.

## 9. Donde estamos debiles

Lo que ya corregimos el 12/11: la entrega decia VoiceStudio, Qwen como motor principal, 51 pruebas,
8 puertos, Expo SDK 57 y frances y portugues inactivos. Lo arreglamos con ADR-019 y ADR-020, los 11
documentos afectados, la politica de datos, la matriz y la entrega 1.2. Ese mismo dia cerramos
varias brechas de OWASP: validacion de `nota_cultural` y `region_origen`, tope de salida de Qwen,
tiempo limite de Vertex, limite de reportes de problemas, terceros y genero en la politica y la
matriz, y `ADMIN_PASSWORD` obligatorio en produccion.

Lo que sigue abierto:

- Calidad sin medir con el motor de produccion. El 14 de 15 (93 %) es del motor de reglas, hecho
  con esos mismos modismos: es linea base, no evidencia. Tenemos el feedback positivo de los
  estudiantes de idiomas, pero no una medicion formal con Claude.
- Tiempos sin medicion formal. Con Claude y ElevenLabs los medimos a mano varias veces, sin registro
  ni prueba de carga.
- Glosario sin validar con nativos (0 de 196).
- Las pruebas en el celular son manuales; no hay pruebas automaticas en un dispositivo.
- La deteccion de tono por la voz es una heuristica.
- Dependemos de internet y de las credenciales de Google para traducir.
- El texto entra al prompt sin marcarse como dato y no hay pruebas de inyeccion (LLM01). El riesgo
  es bajo porque solo afecta la propia traduccion, y preferimos no tocar el prompt sin poder
  probarlo con el modelo real.
- El texto de cada mensaje sale a Google Cloud y la app no lo recuerda en pantalla (LLM02). Esta en
  la politica de datos; falta el aviso.
- No hay tope de gasto para Vertex ni ElevenLabs y los limites viven en memoria (LLM06).
- No hay SBOM y falta revisar los terminos de Google, Anthropic y ElevenLabs sobre retencion y
  entrenamiento (LLM04).
- El genero inferido de la voz se guarda por mensaje.
- El correo personal del administrador por defecto sigue en el codigo y en los README, y el campo
  `contacto` de los problemas es texto libre.
- Los modelos por defecto no coinciden (`claude-sonnet-4-6` en Vertex y `claude-sonnet-5-5` en la
  API directa) y `run-talklate.sh` trae escrito el identificador del proyecto de Google.
- Limites de alcance: solo espanol de Antioquia e ingles de New York, tiempo real por turno, region
  por vocabulario y no por acento, sin despliegue todavia (sera en GCP) y sin correo real (el
  codigo de recuperacion sale por consola).

## 10. Preguntas que nos pueden hacer

Que hace TalkLate que no haga Google Translate: adapta el mensaje a una region concreta, conserva
el tono y los modismos, explica la adaptacion con una nota cultural y habla con la emocion del
mensaje.

Por que hexagonal: para que las reglas no dependan de ninguna tecnologia. Cambiamos VoiceStudio por
ElevenLabs y Qwen por Claude agregando adaptadores, las pruebas unitarias corren sin internet y
`arch:check` evita que se rompa la separacion.

Por que monolito: dos personas, seis meses, traduccion por turno y nada asincrono. Es modular, asi
que partirlo despues seria mover carpetas.

Por que SurrealDB y no PostgreSQL: lo evaluamos en la revision del 22/10. En rendimiento no habia
diferencia que el usuario notara; nos quedamos con SurrealDB por los enlaces nativos que siguen el
dominio, por las herramientas (MCP y Surrealist) y por costo (ADR-012).

Por que Claude en Vertex y no Qwen: porque la prioridad es la calidad cultural (DRV-02) y Claude nos
resulto mas confiable. Qwen sigue detras del mismo puerto. El costo es que el texto sale a Google
Cloud, cada traduccion cuesta y sin internet no hay traduccion general.

Cuanto cuesta: para la version real calculamos unos 500.000 pesos de Google Cloud y 100.000 de
ElevenLabs. Para la presentacion en la universidad usamos la capa gratuita de Google Cloud y el
plan basico de ElevenLabs (5 dolares).

Que pasa si falla la IA: el motor caido se salta 60 segundos. Si es Claude, el motor de reglas solo
traduce los modismos que conoce y en lo demas la persona ve un error claro.

Como saben que traduce bien: reportes de usuarios, notas culturales, glosario con fuente, la linea
base y la prueba con estudiantes de idiomas de la universidad, que dieron feedback positivo. Falta
la medicion formal con Claude y la validacion del glosario con nativos.

Detecta emociones: estima uno de seis tonos por las palabras y, en voz, por volumen, ritmo y
variacion. No es un modelo de reconocimiento de emociones.

Como protegen los datos y que sale a terceros: secciones 6 y 2. El audio original no sale del
servidor.

Aplicaron OWASP LLM Top 10: si, 3 cubiertos, 1 no aplica y 6 parciales con plan de cierre.

Quien escribio el codigo: nosotros, con apoyo de Claude Code, declarado en el marco metodologico.
Cada decision esta en un ADR y cada regla tiene su prueba.

Que sigue: la medicion formal con Claude, validar el glosario con nativos, desplegar en GCP y el
envio real de correos.

## 11. Demo

Una forma de contarlo en cinco minutos: el problema (la traduccion literal de "ponerse las pilas"
no significa nada en ingles), la solucion (traducir intencion, tono y modismos para una region), la
demo en vivo (crear la conversacion, escribir el modismo, ver la nota cultural, hablar un mensaje y
escuchar la traduccion), el diagrama hexagonal, la piramide con Trivy y OWASP, y lo que falta.

Antes de la demo revisamos:

- [ ] `./run-talklate.sh --full` levanta backend, Expo y Whisper (ya no levanta Ollama).
- [ ] Credenciales de Google activas (`gcloud auth application-default login`) y el proyecto de
  Vertex con acceso a Claude; Whisper `small` disponible.
- [ ] `ELEVENLABS_API_KEY` y las voces configuradas.
- [ ] Celular con Expo Go en la misma red que el servidor.
- [ ] Contrasena del administrador cambiada (no mostrar `Admin123!`).
- [ ] Si falla la voz, la app usa sola la del celular; si falla Claude, el motor de reglas solo
  cubre los modismos conocidos, asi que probamos antes con internet y credenciales.
- [ ] Diagramas abiertos: `entrega/diagramas/arquitectura_hexagonal.html`,
  `arquitectura_talklate.html`, `secuencia_voz.html` y `modelo_datos.html`.

## 12. Glosario corto

- ADC: credenciales por defecto de Google; el programa se autentica sin clave escrita en el codigo.
- Adaptador: pieza que conecta el nucleo con una tecnologia concreta cumpliendo un puerto.
- AES-256-GCM: cifrado simetrico con autenticacion.
- Circuit Breaker: deja de llamar por un tiempo a un servicio que esta fallando.
- Driver: requisito medible que obliga a tomar una decision de arquitectura.
- Pitch: agudeza de la voz (frecuencia fundamental).
- Prompt injection: el texto del usuario intenta cambiar las instrucciones del modelo.
- Prosodia: como se dice algo (volumen, ritmo, entonacion).
- Puerto: contrato que el nucleo le exige al exterior.
- SBOM: lista de todos los componentes de software de un sistema.
- Transcreacion: traducir recreando la intencion y el tono para otra cultura.
