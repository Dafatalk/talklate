# Arquitectura de TalkLate

**Fase 3 - Arquitectura de software y base de datos**

**Version:** 1.0 (29/10/2026)

Este documento es la puerta de entrada a la arquitectura de TalkLate. Aqui contamos como quedo
construida la aplicacion y por que la hicimos asi. Para cada decision remitimos a su ADR
(`11_decisiones_de_arquitectura_ADR.md`) y al driver que la motivo (`06_drivers_de_arquitectura.md`),
y cuando nombramos un archivo es el que esta en `backend/src` o en `frontend/`.

## Como llegamos a esta arquitectura

Esta arquitectura no salio de una sola vez. La fuimos armando entre agosto y noviembre de 2026, y varias piezas que hoy parecen obvias fueron en su momento la segunda o la tercera opcion. Contamos el recorrido en orden porque explica algo que a primera vista puede extranar: por que en este documento hay ADR reemplazados y uno revertido.

**Agosto a comienzos de octubre: primero el problema, despues la tecnologia.** El 15 de agosto subimos el primer commit con el contexto del proyecto, y la mentoria de ese mismo dia con el profesor Wider Farid Sanchez se fue completa en la vision, el modelo de dominio y el mapa de impacto. En ese momento el archivo del stack decia "por decidir" en cada linea. No sabiamos si el motor de traduccion lo ibamos a construir, a contratar o a mezclar, y si teniamos claro que esa iba a ser la decision mas critica. Las semanas siguientes las dedicamos al mapa de impacto, las historias de usuario, las epicas y la priorizacion por valor.

**14 de octubre: construir para poder decidir.** En la reunion presencial de esa semana el profesor nos dijo que podiamos empezar a construir y justificar despues con drivers y ADR, siempre que las alternativas que mostraramos fueran reales. Ese dia Diego subio el template Luna, que ya habiamos comprado, y armamos una prueba de concepto: la app en Expo, la API en Node.js con Express y una base SQLite que no pedia instalar nada. Para traducir escogimos Qwen corriendo local con Ollama, con Claude Sonnet como plan B y un motor de reglas como ultimo recurso. La idea era no pagar por mensaje ni sacar los textos a terceros mientras validabamos el producto.

**15 de octubre: de SQLite a SurrealDB.** Un dia despues Julian cambio la base a SurrealDB (PR #29). El modelo de dominio tiene muchas relaciones y combinaciones unicas, y queriamos que esas reglas vivieran tambien en la base y no solo en el codigo. El cambio no fue gratis. Descubrimos que nuestro esquema no cargaba en la version 2.x, que mandar usuario y clave en cada consulta costaba unos 38 ms por consulta (unos 420 ms por mensaje) hasta que pasamos a un token de sesion, y que renovar la sesion tenia que hacerse en un solo paso para que dos pedidos al mismo tiempo no terminaran con dos sesiones. SQLite no se fue del todo: se quedo como la base de las pruebas.

**22 y 23 de octubre: la revision critica y el paso a hexagonal.** Julian escribio la primera version de este documento y le hicimos una revision critica. Salieron dos cosas incomodas. La primera, que nuestro monolito era modular mas de nombre que de hecho: las rutas HTTP mezclaban reglas de negocio, acceso a datos y cifrado, y la traduccion conocia cada motor por su nombre. La segunda, que tal vez nos convenia volver a PostgreSQL. Para lo primero reorganizamos la API en puertos y adaptadores (ADR-013, PR #34) sin tocar el contrato de la API, y las mismas pruebas siguieron pasando contra SQLite y contra SurrealDB. Para lo segundo lo discutimos y decidimos quedarnos con SurrealDB. En la bitacora dejamos anotado que no queriamos sostenerla solo con el argumento de que nos la habia recomendado el profesor, sino con razones tecnicas, y esas son las que quedaron en ADR-012. La hexagonal ademas nos dejo una salida por si nos equivocabamos: cambiar de base es escribir un adaptador nuevo.

**Finales de octubre a noviembre: la voz, tres intentos.** La voz fue lo que mas cambiamos. El dictado del teclado no funcionaba parejo en Expo Go y no nos dejaba medir la voz, asi que pasamos a grabar en el celular y transcribir con Whisper en el servidor (ADR-014). Para la voz de salida probamos primero Azure Speech y OpenAI (ADR-015), y el 29 de octubre apostamos por VoiceStudio con IndexTTS 2 para tener emocion local y sin costo (ADR-016). En la Mac no usaba la GPU y tardaba unos 30 segundos por frase, algo imposible en una conversacion, asi que el 5 de noviembre lo revertimos y entro ElevenLabs (ADR-019). Ese mismo dia pasamos bcrypt y JWT detras de sus propios puertos para que el chequeo de capas quedara limpio en el CI, y poco despues agregamos la deteccion del genero de quien habla a partir de la agudeza del audio.

**12 de noviembre: Claude en Vertex como motor principal.** Para nosotros la prioridad siempre fue la calidad cultural de la traduccion (DRV-02), y Qwen local tiene la capacidad de un modelo de 7B parametros. Hicimos entonces lo que ADR-004 ya dejaba previsto y pasamos a Claude Sonnet como motor principal, servido por Google Vertex AI para no guardar una clave de API en el codigo (ADR-020). Tampoco salio a la primera: ese dia intentamos usar `claude-sonnet-5-5`, vimos que no teniamos acceso en nuestro proyecto de Google y volvimos a `claude-sonnet-4-6`. Con este cambio aceptamos dos costos que antes no teniamos: el texto de los mensajes sale a Google Cloud y cada traduccion se paga.

Mirando el recorrido completo, la aplicacion cambio de base de datos, de motor de traduccion y de motor de voz sin que tuvieramos que reescribir el nucleo. Para nosotros esa es la mejor prueba de que separar el sistema en puertos valio la pena.

Lo mas dificil, sin embargo, no fue la tecnologia sino la traduccion en si: lograr que un mensaje conservara su matiz cultural y que en el otro idioma sonara con una jerga y una emocion equivalentes, respetando ademas el acento y la forma de hablar de cada region. Si volvieramos a empezar, estudiariamos desde el principio como se comporta la IA por si sola frente a jergas, emociones y modismos, antes de construir alrededor de ella. Entender eso nos tomo mucho mas tiempo del que planeamos.

## Como leer esta entrega

Partimos la arquitectura en varios documentos porque en uno solo no cabia sin volverse ilegible.
Si el lector tiene poco tiempo, le sugerimos empezar por este y seguir con el de decisiones (ADR);
los demas son el detalle de cada vista.

| Documento | Vista C4 / tema | Contenido |
| --- | --- | --- |
| `07_arquitectura.md` (este) | Sintesis y justificacion | Resumen de las vistas y de por que las escogimos |
| `06_drivers_de_arquitectura.md` | Drivers | Requisitos que obligan decisiones (DRV-01 a DRV-08) |
| `08_stack_tecnologico.md` | Stack | Tecnologia por capa y alternativas evaluadas |
| `09_diagramas_c4.md` | C4 Niveles 1 y 2 | Contexto del sistema y contenedores |
| `10_componentes.md` | C4 Nivel 3 (API) | Componentes internos de la API TalkLate |
| `11_decisiones_de_arquitectura_ADR.md` | Decisiones | 20 ADR con contexto, alternativas y consecuencias |
| `12_modelo_de_datos.md` | Datos | Modelo de dominio, reglas y correspondencia con la base |
| `../entrega/diagramas/arquitectura_talklate.html` | Vista general interactiva | Diagrama de arquitectura (Archify) con el flujo de voz |
| `../entrega/diagramas/arquitectura_hexagonal.html` | Vista interactiva del backend | Nucleo, 9 puertos y adaptadores (Archify) |

## 1. Estilo arquitectonico

![Vista general de la arquitectura de TalkLate con el flujo de voz (Archify)](../entrega/diagramas/img/archify_general.png)

TalkLate es una arquitectura **cliente-servidor** de tres contenedores:

- **App movil** multiplataforma en Expo / React Native, una sola base de codigo para iOS,
  Android y web (ADR-001, responde a DRV-07).
- **API TalkLate**, un **monolito modular** en Node.js 22 + Express con API REST sincrona
  `/api/v1` (ADR-002, ADR-011, responde a DRV-01, DRV-08).
- **Base de datos** SurrealDB 3.x, detras de un patron **Repository** que permite usar SQLite
  en pruebas (ADR-012, responde a DRV-04, DRV-08).

El corazon del producto, que es traducir conservando tono, intencion, emocion y modismos, vive en
subsistemas que dependen de motores de IA. Cada uno esta detras de un puerto y tiene respaldo, y fue
justamente aqui donde mas cambiamos de tecnologia durante el proyecto:

| Subsistema | Puerto | Motores (en orden) | ADR | Drivers |
| --- | --- | --- | --- | --- |
| Transcripcion de voz | `Transcriptor` | Whisper (API compatible con OpenAI: whisper.cpp o faster-whisper locales) | ADR-014 | DRV-01, DRV-06 |
| Traduccion cultural | `MotorTraduccion` | Claude Sonnet en Google Vertex AI y luego el motor de reglas, con Circuit Breaker (Qwen local queda como adaptador alternativo) | ADR-004, ADR-020 | DRV-01, DRV-02, DRV-05 |
| Voz con emocion | `Sintetizador` | ElevenLabs; si falla, Azure Speech, OpenAI y por ultimo la voz del celular | ADR-015, ADR-019 | DRV-02, DRV-05, DRV-06 |
| Genero de quien habla | `DetectorGenero` | Pitch del audio con ffmpeg; si no se decide, lo infiere el modelo desde el texto | - | DRV-02 |

La entonacion de un mensaje hablado se estima en el dominio (`dominio/prosodia.js`) con el
volumen, la variacion y la velocidad de la voz, y se combina con el tono de las palabras. Ese
tono viaja al prompt de traduccion y al sintetizador, que lo convierte en emocion audible
(`dominio/voz.js`).

Por dentro, la API sigue una **arquitectura hexagonal (puertos y adaptadores)** (ADR-013): el
dominio y los casos de uso estan en el centro y no dependen de Express, de la base ni de los
motores de IA; cada dependencia externa entra por un puerto (`Repositorio`, `MotorTraduccion`,
`Transcriptor`, `Sintetizador`, `DetectorGenero`, `Notificador`, `Cifrador`, `Hasheador`, `FirmadorTokens`) y se conecta con un adaptador. Las
reglas de dependencia entre capas se verifican con dependency-cruiser
(`npm run arch:check`). El chequeo corre en el CI en cada pull request y hoy no marca ninguna violacion: el hash de contrasenas (bcrypt) y los tokens (JWT) tambien entran por puertos (`Hasheador` y `FirmadorTokens`).

![Backend hexagonal: nucleo, 9 puertos y adaptadores (Archify)](../entrega/diagramas/img/archify_hexagonal.png)

```mermaid
flowchart LR
    http["Adaptador HTTP<br/>(Express)"] --> apl
    subgraph nucleo["Nucleo"]
        apl["Casos de uso<br/>(aplicacion)"] --> dom["Dominio<br/>prosodia, voz, reglas"]
        apl --> p{{"Puertos"}}
    end
    w["Whisper"] -.cumple Transcriptor.-> p
    q["Claude (Vertex) / Qwen / reglas"] -.cumplen MotorTraduccion.-> p
    v["ElevenLabs / Azure / OpenAI"] -.cumplen Sintetizador.-> p
    g["ffmpeg (pitch)"] -.cumple DetectorGenero.-> p
    r["SurrealDB / SQLite"] -.cumplen Repositorio.-> p
    o["Correo / Cifrado"] -.cumplen.-> p
    c["Composicion"] -.arma.-> apl
```

---

## 2. Como la arquitectura responde a los drivers

Esta es la tabla que mas usamos para preparar la sustentacion. Por cada driver ponemos que
decidimos (ADR), en que parte del codigo se ve esa decision y como la comprobamos. No todo esta
igual de solido: en DRV-01, por ejemplo, la latencia de Claude y de ElevenLabs todavia hay que
medirla, y preferimos dejarlo escrito asi antes que darlo por cumplido.

| Driver | Decision (ADR) | Mecanismo en el codigo | Como se comprueba |
| --- | --- | --- | --- |
| DRV-01 Tiempo por turno | ADR-002 (REST por turno), ADR-004 (motores en cadena, sin reintentos), ADR-014, ADR-019, ADR-020 | `aplicacion/traduccion.js`: al fallar un motor se pasa al siguiente y el circuito evita esperar el timeout en cada mensaje; Whisper corre local; Claude (Vertex) y ElevenLabs son llamadas a la nube, con tiempo limite y su latencia por medir | `npm run medir` y `npm run medir:voz`; evento de log `traduccion` con `duracion_ms` |
| DRV-02 Calidad cultural y emocional | ADR-004 (prompt de equivalencia cultural), ADR-014 (entonacion), ADR-015 y ADR-016 (voz con emocion) | `adaptadores/traduccion/prompt.js` arma el prompt con tono, prosodia y region destino; `dominio/voz.js` traduce el tono a estilo SSML, instruccion o vector de emocion | `npm run medir` con glosario de prueba; audios de `npm run medir:voz`; prueba de escucha |
| DRV-03 Privacidad | ADR-006 (JWT + refresco), ADR-010 (proteccion de datos) | `adaptadores/cifrado/aesGcm.js` (AES-256-GCM en reposo), `compartido/log.js` (JSON sin datos personales), aislamiento por usuario, eliminar cuenta; los audios de voz solo viven en memoria 5 minutos | `test/api.test.js`, `test/seguridad.test.js` |
| DRV-04 Crecimiento de idiomas | ADR-008 (LenguajeRegion N:M), ADR-012 (catalogo en datos) | `aplicacion/catalogo.js` + puerto `Repositorio.catalogo`: alta y activacion de idiomas y regiones sin tocar codigo | Prueba del administrador |
| DRV-05 Continuidad ante fallas | ADR-004 (Circuit Breaker), ADR-015 (cadena de voz) | Circuito abierto 60 s por motor; motor de reglas y voz del celular como ultimo recurso | `test/motores.test.js` |
| DRV-06 Costo y abuso | ADR-004, ADR-010, ADR-020 | Whisper local sin costo; Claude (Vertex) y ElevenLabs cuestan por uso, asi que `adaptadores/http/limites.js` pone limites: 30 mensajes por minuto, limites de registro, recuperacion y voz | Pruebas de seguridad |
| DRV-07 Multiplataforma | ADR-001 (Expo), ADR-007 (template Luna) | Una base de codigo en `frontend/`; grabacion con `expo-audio`, que funciona en Expo Go | Compilacion web y Expo Go |
| DRV-08 Facilidad de prueba | ADR-002, ADR-012, ADR-013 | Adaptador SQLite sin servidor ni claves; casos de uso probados con adaptadores falsos; dependency-cruiser verifica las capas | `npm run coverage` (cercana al 96 %), `npm run arch:check`, CI contra SQLite y SurrealDB |

---

## 3. Vista de contexto (C4 Nivel 1)

Quien usa TalkLate (Cliente Traductor, Interlocutor, Administrador) y con que sistemas externos
habla: Claude Sonnet (Google Vertex AI), Whisper, ElevenLabs (con Azure Speech u OpenAI de respaldo) y la
voz del dispositivo. Diagrama completo en `09_diagramas_c4.md`.

---

## 4. Vista de contenedores (C4 Nivel 2)

Tres contenedores propios (App, API, Base de datos) y los servicios de IA (uno local y dos en la nube). Diagrama
completo en `09_diagramas_c4.md`. Justificacion por contenedor:

| Contenedor | Decision | ADR |
| --- | --- | --- |
| App movil (Expo) | Una base de codigo multiplataforma, reusa el template Luna; graba la voz con `expo-audio` | ADR-001, ADR-007, ADR-014 |
| API TalkLate (Node + Express) | Monolito modular hexagonal, REST sincrona por turno | ADR-002, ADR-011, ADR-013 |
| Base de datos (SurrealDB) | Fuente de verdad detras de un repositorio; enlaces nativos, ASSERT y UNIQUE | ADR-012 |
| Servicios de IA | Whisper corre en el servidor de TalkLate; la traduccion (Claude en Google Vertex AI) y la voz (ElevenLabs) son servicios de nube que reciben solo texto | ADR-014, ADR-019, ADR-020 |

---

## 5. Vista de componentes (C4 Nivel 3)

### 5.1 API TalkLate

El detalle completo (componentes, bounded contexts y trazabilidad de cada requisito hasta su
componente) esta en `10_componentes.md`. La API esta organizada en capas hexagonales.
El adaptador HTTP (rutas, sesion, limites) recibe la peticion y llama a los casos de uso (cuentas,
sesiones, conversaciones, traduccion, voz, catalogo, reportes). Los casos de uso se apoyan en el
dominio (reglas, prosodia, voz) y en los puertos. Del otro lado de los puertos estan los adaptadores
de salida: los motores Claude (Vertex), Qwen y reglas; el transcriptor Whisper; los sintetizadores
ElevenLabs, Azure y OpenAI; el detector de genero; los repositorios SurrealDB y SQLite; el
notificador y el cifrador. La composicion es la que conecta todo al arrancar.

### 5.2 App movil

El contenedor App reusa el sistema de componentes del template Luna (ADR-007) y agrega las
vistas y la logica de TalkLate. Es un cliente delgado: toda la logica de negocio esta en la API.

```mermaid
flowchart TB
    subgraph app["Contenedor: App movil (Expo / React Native)"]
        nav["<b>Navegacion</b><br/>[expo-router]<br/>app/_layout, (drawer), screens"]
        subgraph pant["Pantallas (app/screens)"]
            pAuth["Login / Signup / Recuperar"]
            pChat["Chat [(drawer)/index]"]
            pHist["Historial"]
            pAdmin["Admin idiomas / reportes"]
            pPerfil["Perfil / Politica de datos"]
        end
        subgraph estado["Estado global (Context API)"]
            auth["<b>AuthContext</b><br/>sesion + AsyncStorage"]
            convs["<b>ConversacionesContext</b><br/>historial"]
            tema["ThemeContext / DrawerContext"]
        end
        subgraph comp["Componentes TalkLate"]
            chat["ChatView"]
            bvoz["BurbujaVoz"]
            input["TranslatorInput"]
            burbuja["MessageBubble"]
            nueva["NuevaConversacion"]
            sel["Selector / PromptModal"]
        end
        subgraph libf["Libreria (lib)"]
            apicli["<b>Cliente API</b><br/>[api.ts]<br/>REST + refresco de token"]
            grab["<b>Grabacion</b><br/>[grabacion.ts]<br/>expo-audio + volumen"]
            vozc["<b>Voz</b><br/>[voz.ts]<br/>voz natural + respaldo"]
            reglas["Reglas cliente [reglas.ts]"]
        end
    end
    apiback["<b>API TalkLate</b><br/>[Contenedor]"]
    vozsys["<b>Voz y microfono del dispositivo</b><br/>[Sistema externo]"]

    nav --> pant
    pChat --> chat
    chat --> bvoz & input & burbuja
    bvoz --> grab
    input --> grab
    grab --> vozsys
    vozc -->|POST /voz| apiback
    pChat --> nueva
    pant -.->|consumen| estado
    chat --> apicli
    auth --> apicli
    convs --> apicli
    input --> vozc
    burbuja --> vozc
    apicli -->|HTTPS /api/v1| apiback
    vozc --> vozsys

    classDef externo fill:#999999,stroke:#6B6B6B,color:#FFFFFF
    classDef contenedor fill:#438DD5,stroke:#3C7FC0,color:#FFFFFF
    classDef componente fill:#85BBF0,stroke:#5D82A8,color:#000000
    class apiback contenedor
    class vozsys externo
    class nav,pAuth,pChat,pHist,pAdmin,pPerfil,auth,convs,tema,chat,bvoz,input,burbuja,nueva,sel,apicli,grab,vozc,reglas componente
```

La tabla siguiente baja el diagrama a archivos concretos. Parte de lo que se ve en pantalla viene
del template Luna (la burbuja animada, por ejemplo, parte del AiCircle del template) y el resto lo
escribimos nosotros encima de su sistema de componentes.

| Componente | Responsabilidad | Archivo(s) | ADR |
| --- | --- | --- | --- |
| Navegacion | Rutas y layout (drawer, pantallas) | `app/_layout.tsx`, `app/(drawer)/`, `app/[...404].tsx` | ADR-001 |
| Pantallas | Una vista por etapa del journey (ver `13_especificacion_vistas_ui.md`) | `app/screens/*` | ADR-007 |
| AuthContext | Sesion en memoria + persistencia en AsyncStorage; renueva usuario al abrir | `app/contexts/AuthContext.tsx` | ADR-006 |
| ConversacionesContext | Historial del usuario para el menu lateral y la pantalla de historial | `app/contexts/ConversacionesContext.tsx` | ADR-007 |
| ChatView | Pantalla del traductor con dos modos: burbuja de voz (por defecto) y chat | `components/talklate/ChatView.tsx` | ADR-007, ADR-014 |
| BurbujaVoz | Burbuja animada que representa la IA: escucha (ondas), traduce (gira) y habla | `components/talklate/BurbujaVoz.tsx` | ADR-014 |
| TranslatorInput + MessageBubble | Modo chat: escribir o grabar, mostrar y reproducir la traduccion | `components/talklate/*` | ADR-007 |
| Grabacion | Graba con `expo-audio`, mide el volumen cada 100 ms y detecta el fin de la frase (1.5 s de silencio) | `lib/grabacion.ts` | ADR-014 |
| Cliente API | REST a `/api/v1`; **refresco automatico del token** (ante un 401 renueva una vez, con guardia single-flight, y repite la peticion) | `lib/api.ts` | ADR-006, ADR-011 |
| Voz | Pide la voz natural con emocion a la API (`POST /voz`) y la reproduce; si no hay motor, usa `expo-speech` con tono y velocidad ajustados | `lib/voz.ts` | ADR-015 |

> Justificacion: la App es delgada a proposito (ADR-002: la logica vive en la API). La app solo
> graba y reproduce; transcribir, estimar la entonacion, traducir y sintetizar la voz ocurre en
> el servidor (ADR-014, ADR-015). La region de origen se reconoce por el vocabulario.

---

## 6. Vista de datos

Modelo de dominio (10 objetos + relacion N:M `LenguajeRegion` + tablas de soporte) y su
correspondencia con la base, en `12_modelo_de_datos.md`. Justificacion:

| Decision | ADR |
| --- | --- |
| SurrealDB como fuente de verdad, esquema SCHEMAFULL con ASSERT y UNIQUE | ADR-012 |
| Identificadores del dominio en espanol (lenguaje ubicuo); esquema de la base en ingles | ADR-009 |
| LenguajeRegion N:M y tablas de soporte (`reporte`, `token_refresco`, `sesion_revocada`, `recuperacion`) | ADR-008 |
| Contenido de mensajes cifrado en reposo (AES-256-GCM) | ADR-010 |

---

## 7. Vista dinamica: traducir un mensaje

El flujo central (HU0003). Muestra el Circuit Breaker (ADR-004), el cifrado al persistir
(ADR-010) y la entrega por el mismo canal (REQ-TRAD-005).

> Fuente editable: `diagramas/secuencia_traduccion.drawio`.

```mermaid
sequenceDiagram
    actor U as Cliente Traductor
    participant A as App (ChatView + api.ts)
    participant API as API (rutas + caso de uso Conversaciones)
    participant F as Caso de uso Traduccion
    participant CL as Claude (Vertex AI)
    participant R as Motor de reglas
    participant DB as SurrealDB

    U->>A: Escribe o dicta un mensaje
    A->>API: POST /conversaciones/:id/mensajes (JWT)
    Note over API: Si falta el idioma origen,<br/>lo detecta con el 1er mensaje (RN-2)
    API->>F: traducir(texto, origen, destino, region, tonos)
    F->>CL: traducir (si el circuito esta cerrado)
    alt Claude responde
        CL-->>F: traduccion + tono + nota cultural
    else Claude falla (30 s o error)
        Note over F: Abre el circuito 60 s (ADR-004)
        F->>R: traducir (solo modismos conocidos)
        alt hay modismos conocidos
            R-->>F: traduccion aproximada
        else sin coincidencias
            R-->>F: error (no entrega palabra por palabra)
        end
    end
    F-->>API: resultado + motor usado
    API->>DB: guarda mensaje (contenido cifrado AES-256-GCM)
    API-->>A: 201 mensaje + entrega (canal, reproducir_audio)
    A->>U: Muestra y, si el canal es Voz, reproduce con expo-speech
```

### 7.1 Mensaje hablado (burbuja de voz)

```mermaid
sequenceDiagram
    actor U as Cliente Traductor
    participant A as App (BurbujaVoz + grabacion.ts)
    participant API as API (caso de uso Conversaciones)
    participant W as Whisper
    participant F as Caso de uso Traduccion
    participant V as Caso de uso Voz
    participant EL as ElevenLabs

    U->>A: Toca la burbuja y habla
    Note over A: Ondas mientras escucha,<br/>mide el volumen cada 100 ms
    Note over A: 1.5 s de silencio: fin de la frase
    A->>API: POST /conversaciones/:id/mensajes/voz (audio + volumen)
    Note over A: La burbuja gira (traduciendo)
    API->>W: transcribir(audio, idioma)
    W-->>API: texto
    Note over API: dominio/prosodia: tono de la voz<br/>+ tono de las palabras<br/>ffmpeg mide el pitch: genero de quien habla
    API->>F: traducir(texto, tono, prosodia)
    F-->>API: traduccion + tono
    API-->>A: 201 mensaje + transcripcion + ritmo_voz
    A->>API: POST /voz (traduccion, idioma, pais, tono, ritmo, genero)
    API->>V: sintetizar
    V->>EL: texto, tono, genero y velocidad
    alt ElevenLabs responde
        EL-->>V: audio mp3
    else falla o no esta configurado
        Note over V: Azure Speech -> OpenAI,<br/>si ninguno, la app usa la voz del celular
    end
    V-->>A: URL del audio (vence en 5 min)
    A->>U: Reproduce la traduccion con la misma emocion
```

> El token de acceso dura 15 minutos. Si vence a mitad del flujo, `lib/api.ts` responde al 401
> renovando el token con el de refresco (una sola vez, con guardia) y repite la peticion sin que
> el usuario lo note (ADR-006).

---

## 8. Vista de despliegue

Donde corre cada pieza. La API y Whisper viven en el **servidor** de TalkLate (ADR-014); la
traduccion (Claude en Google Vertex AI, ADR-020) y la voz (ElevenLabs, ADR-019) son servicios de
**nube**; SurrealDB es una instancia **remota** gestionada (ADR-012). Equipo de referencia para la
demostracion: Mac con chip M5 y 32 GB de RAM; se arranca con `./run-talklate.sh`.

> Fuente editable: `diagramas/despliegue.drawio`. Vista interactiva: `../entrega/diagramas/arquitectura_talklate.html`.

```mermaid
flowchart LR
    subgraph disp["Dispositivo del Cliente Traductor"]
        appd["<b>App TalkLate</b><br/>Expo Go / web / build"]
        vozd["Microfono y voz<br/>del dispositivo"]
    end
    subgraph srv["Servidor de TalkLate"]
        apin["<b>API TalkLate</b><br/>Node.js 22 - puerto 3000"]
        wh["<b>Whisper</b><br/>whisper.cpp - puerto 9000"]
    end
    cloud[("<b>SurrealDB Cloud</b><br/>gestionado")]
    vtx["<b>Google Vertex AI</b><br/>Claude Sonnet"]
    eleven["<b>ElevenLabs</b><br/>voz con emocion"]
    azu["<b>Azure Speech / OpenAI</b><br/>voz de respaldo"]

    appd -->|HTTPS /api/v1| apin
    appd --> vozd
    apin -->|HTTP local /v1/audio/transcriptions| wh
    apin -->|HTTPS, solo el texto traducido| eleven
    apin -->|HTTP /sql + token de sesion| cloud
    apin -->|HTTPS, credenciales de Google, solo el texto| vtx
    apin -.->|HTTPS, solo si hay clave| azu

    classDef comp fill:#85BBF0,stroke:#5D82A8,color:#000000
    classDef ext fill:#999999,stroke:#6B6B6B,color:#FFFFFF
    class appd,vozd,apin,wh comp
    class cloud,vtx,eleven,azu ext
```

---

## 9. Patrones aplicados

Estos son los patrones del catalogo de nuestra convencion que de verdad aparecen en el codigo.
Algunos los escogimos desde el principio (Request-Reply, Repository) y otros llegaron cuando el
proyecto los pidio, como la cadena de respaldo de la voz despues de los cambios de motor:

| Patron | Donde | ADR |
| --- | --- | --- |
| Request-Reply | API REST sincrona por turno | ADR-002, ADR-011 |
| Circuit Breaker (con degradacion aceptable) | Caso de uso de traduccion (`aplicacion/traduccion.js`) | ADR-004 |
| Cadena de respaldo (fallback) | Caso de uso de voz (`aplicacion/voz.js`): ElevenLabs, luego Azure, luego OpenAI y por ultimo la voz del celular | ADR-015 |
| Token-Based Authentication | Sesion JWT + refresco rotativo | ADR-006 |
| Repository | Puerto `Repositorio` con dos adaptadores (`adaptadores/persistencia/`) | ADR-012 |
| Puertos y adaptadores (hexagonal) | Toda la API: dominio, casos de uso, puertos, adaptadores y composicion | ADR-013 |
| Structured Logging | Logs JSON sin PII (`compartido/log.js`) | ADR-010 |

Patrones del catalogo que **no** se usan y por que (microservicios, API Gateway, BFF, CQRS,
Event Sourcing, Strangler Fig): ver la nota en `11_decisiones_de_arquitectura_ADR.md`.

---

## 10. Indice de decisiones (ADR)

Son 20 decisiones y no todas siguen vigentes: ADR-003 (SQLite) la reemplazo ADR-012, y ADR-016
(VoiceStudio) la revertimos con ADR-019. Las dejamos en la lista a proposito, porque cuentan como fue
cambiando el proyecto. El detalle completo esta en `11_decisiones_de_arquitectura_ADR.md`; aqui va
un resumen de que resuelve cada una:

| ADR | Decision | Driver |
| --- | --- | --- |
| ADR-001 | App Expo (React Native) + NativeWind | DRV-07 |
| ADR-002 | Backend monolitico Node + Express, REST sincrona | DRV-07, DRV-08 |
| ADR-003 | SQLite inicial (reemplazada por ADR-012; queda para pruebas) | DRV-04, DRV-08 |
| ADR-004 | Traduccion con motores en cadena (Circuit Breaker); ajustada por ADR-020 | DRV-01, DRV-02, DRV-05, DRV-06, DRV-08 |
| ADR-005 | Voz en el cliente con expo-speech (la entrada por voz la reemplaza ADR-014) | DRV-07 |
| ADR-006 | JWT de acceso corto + refresco rotativo | DRV-03 |
| ADR-007 | Interfaz basada en el template Luna | - |
| ADR-008 | Ajustes al modelo de dominio (LenguajeRegion, soporte) | DRV-04 |
| ADR-009 | Identificadores del dominio en espanol | - |
| ADR-010 | Proteccion de datos personales | DRV-03 |
| ADR-011 | API v1 REST + OpenAPI | - |
| ADR-012 | SurrealDB como fuente de verdad detras de un repositorio | DRV-01, DRV-03, DRV-04, DRV-08 |
| ADR-013 | Arquitectura hexagonal (puertos y adaptadores) dentro del monolito | DRV-04, DRV-05, DRV-08 |
| ADR-014 | Voz en Expo Go: grabacion en el celular, Whisper en el servidor y entonacion por texto y voz | DRV-01, DRV-02, DRV-07 |
| ADR-015 | Voz natural con emocion en el servidor (puerto Sintetizador) | DRV-02, DRV-05 |
| ADR-016 | VoiceStudio local como motor de voz (revertida, ver ADR-019) | DRV-02, DRV-06 |
| ADR-017 | Piramide de pruebas en tres niveles, todos en el CI | DRV-08 |
| ADR-018 | Escaneo de seguridad con Trivy en el CI | DRV-03 |
| ADR-019 | ElevenLabs como motor de voz (reemplaza a ADR-016) | DRV-01, DRV-02 |
| ADR-020 | Claude Sonnet en Google Vertex AI como motor de traduccion principal | DRV-02, DRV-03, DRV-05, DRV-06 |

---

## 11. Riesgos tecnicos y mitigaciones

Estos son los riesgos que hoy vemos nosotros mismos. Varios llegaron con el paso a servicios de nube
en noviembre (costo por uso, texto que sale a terceros, dependencia de internet) y los aceptamos
sabiendo lo que implicaban, a cambio de una mejor traduccion y una voz mas natural.

| Riesgo | Impacto | Mitigacion |
| --- | --- | --- |
| La latencia de Claude (Vertex), Whisper y ElevenLabs supera DRV-01 | Conversacion lenta | Medicion con `npm run medir` y `npm run medir:voz` antes de cada demostracion; si la voz natural tarda, la app usa la voz del celular |
| El tiempo de espera de Claude (30 s) es mayor que el limite de DRV-01 | Un turno puede tardar demasiado si Claude se cuelga | El Circuit Breaker abre el circuito y los mensajes siguientes van directo al respaldo |
| El texto sale a terceros (Google Cloud para traducir, ElevenLabs para la voz) | Privacidad de los mensajes | Solo viaja texto (nunca el audio original); politica de datos y matriz actualizadas; consentimiento al registrarse; Whisper sigue local |
| Costo por uso de Claude (Vertex) y ElevenLabs, y dependencia de internet | Gasto no controlado o servicio caido | Limites de 30 mensajes y 40 voces por minuto por usuario; respaldo de voz en el celular; falta un tope de gasto diario |
| Consultas por enlaces sin indice en SurrealDB | Lentitud con muchos datos | Indices sobre los campos de enlace al crecer el volumen (ADR-012) |
| Servicio de correo para recuperacion | El codigo de recuperacion no llega por correo en produccion | Puerto `Notificador` listo para un proveedor SMTP; en desarrollo el codigo se muestra en la respuesta (ADR-006) |
| Reconocer la region por el sonido de la voz | Precision regional limitada al vocabulario | Evolucion futura sobre el mismo puerto `Transcriptor` |

---

## 12. Trazabilidad global

La idea es que cualquier pieza del sistema se pueda rastrear hasta la vision. La cadena que
seguimos en el proyecto es esta:

1. **Vision** (`01_vision_y_contexto.md`).
2. **Impacto** (`02_mapa_de_impacto.md`).
3. **Historia** (`03_historias_de_usuario.md`).
4. **Requisito** (`05_requisitos_funcionales_y_no_funcionales.md`).
5. **Driver** (`06_drivers_de_arquitectura.md`).
6. **ADR** (`11_decisiones_de_arquitectura_ADR.md`).
7. **Componente** (`10_componentes.md` y seccion 5.2).
8. **Evidencia** (pruebas del backend, `npm run medir` y `npm run medir:voz`).
