# 10. Componentes de la API TalkLate (C4 Nivel 3)

**Fase 3 - Arquitectura de software y base de datos**

**Versión:** 1.0 (29/10/2026)

Este documento abre el contenedor **API TalkLate** (`09_diagramas_c4.md`, Nivel 2) y muestra sus
componentes internos: qué piezas lo forman, de qué se encarga cada una y cómo se comunican.
Solo se detalla este contenedor: la App móvil se describe en `07_arquitectura.md` (sección 5.2)
y en `13_especificacion_vistas_ui.md`, y la base de datos en `12_modelo_de_datos.md`.

**Cómo lo hicimos:** la primera versión de este catálogo la armamos el 22/10 con 20 componentes, leyendo
`backend/src` archivo por archivo. Al día siguiente reorganizamos el backend en arquitectura hexagonal y
tuvimos que rehacerlo por capas (C01 a C27); desde entonces le fuimos agregando los componentes de la voz,
de Vertex y del reporte de problemas, hasta llegar a C38. Los adaptadores de credenciales (bcrypt y JWT) y el glosario cultural se sumaron al catálogo al final como C39 a C41. Por eso la numeración no sigue el orden del
diagrama. Cada
componente cita sus archivos, el Bounded Context al que pertenece y el ADR que lo justifica
(`11_decisiones_de_arquitectura_ADR.md`).

**Organización:** la API sigue una **arquitectura hexagonal (puertos y adaptadores)** dentro del
monolito modular (ADR-013). La escogimos porque queríamos poder cambiar la base de datos o el motor de
traducción sin reescribir las reglas, y eso fue justo lo que pasó después con Vertex. El dominio y los casos de uso están en el centro y no dependen de
Express, de la base de datos ni de los motores de IA; cada dependencia externa entra por un puerto
y se conecta con un adaptador. La composición (`src/composicion.js`) es el único lugar que conoce
los adaptadores concretos. Las reglas de dependencia se verifican con dependency-cruiser
(`backend/.dependency-cruiser.cjs`, `npm run arch:check`). El chequeo corre en el CI en cada pull request y hoy no marca ninguna violación. No siempre fue así: hasta el 05/11 marcaba dos, porque los casos de uso importaban bcrypt y jsonwebtoken directamente; ese día los pasamos detrás de los puertos `Hasheador` y `FirmadorTokens`.

---

## Diagrama de componentes

```mermaid
flowchart LR
    app["<b>App móvil</b><br/>[Contenedor externo]"]
    ollama["<b>Ollama + Qwen</b><br/>[Alternativo]"]
    claude["<b>Claude Sonnet (Vertex AI)</b><br/>[Sistema externo]"]
    whisper["<b>Whisper</b><br/>[Sistema externo]"]
    eleven["<b>ElevenLabs / Azure / OpenAI</b><br/>[Sistemas externos]"]
    db[("<b>SurrealDB / SQLite</b><br/>[Contenedor]")]

    subgraph api["Contenedor: API TalkLate (Node.js 22) - arquitectura hexagonal"]
        subgraph entrada["Adaptadores de entrada (HTTP)"]
            http["<b>C01 Adaptador HTTP</b><br/>[adaptadores/http/app.js]"]
            rutas["<b>C02-C05, C28 Rutas</b><br/>cuentas, conversaciones,<br/>catálogo, reportes, voz"]
            ses["<b>C06 Sesión HTTP</b> + <b>C07 Límites</b>"]
        end
        subgraph nucleo["Núcleo (no depende de nada externo)"]
            subgraph apl["Aplicación: casos de uso"]
                ucC["C08 Cuentas"]
                ucS["C09 Sesiones"]
                ucV["C10 Conversaciones"]
                ucT["<b>C11 Traducción</b><br/>Circuit Breaker"]
                ucK["C12 Catálogo"]
                ucR["C13 Reportes"]
                ucZ["<b>C29 Voz</b><br/>cadena de sintetizadores"]
            end
            subgraph dom["Dominio"]
                val["C14 Validaciones"]
                err["C15 Errores"]
                ana["C16 Análisis de texto"]
                pro["C30 Prosodia"]
                exv["C31 Expresión de voz"]
            end
            puertos{{"<b>C17 Puertos</b><br/>Repositorio, MotorTraduccion,<br/>Transcriptor, Sintetizador,<br/>DetectorGenero, Notificador,<br/>Cifrador, Hasheador, FirmadorTokens"}}
        end
        subgraph salida["Adaptadores de salida"]
            mq["C18 Motor Qwen"]
            mc["C19 Motor Claude"]
            mv["C36 Motor Vertex"]
            mr["C20 Motor de reglas"]
            rs["C22 Repositorio SurrealDB"]
            rq["C23 Repositorio SQLite"]
            nt["C24 Notificador"]
            cf["C25 Cifrador AES-GCM"]
            tw["C32 Transcriptor Whisper"]
            dg["C37 Detector de género"]
            sv["C33-C35 Sintetizadores<br/>ElevenLabs, Azure, OpenAI"]
            cr["C39-C40 Hasheador bcrypt<br/>y Firmador JWT"]
            gl["C41 Glosario cultural"]
        end
        comp["<b>C27 Composición</b><br/>[composicion.js]<br/>elige y conecta adaptadores"]
    end

    app -->|HTTPS/JSON /api/v1| http --> rutas
    rutas --> ses
    rutas -->|llaman casos de uso| apl
    apl --> dom
    apl -->|solo conocen contratos| puertos
    mq & mc & mv & mr -.->|cumplen MotorTraduccion| puertos
    rs & rq -.->|cumplen Repositorio| puertos
    nt -.->|cumple Notificador| puertos
    cf -.->|cumple Cifrador| puertos
    tw -.->|cumple Transcriptor| puertos
    dg -.->|cumple DetectorGenero| puertos
    sv -.->|cumplen Sintetizador| puertos
    cr -.->|cumplen Hasheador y FirmadorTokens| puertos
    mq & mc & mv -->|pistas de modismos| gl
    tw --> whisper
    sv --> eleven
    mq --> ollama
    mc & mv --> claude
    rs & rq --> db
    comp -.->|arma| apl
    comp -.->|elige| salida

    classDef externo fill:#999999,stroke:#6B6B6B,color:#FFFFFF
    classDef contenedor fill:#438DD5,stroke:#3C7FC0,color:#FFFFFF
    classDef componente fill:#85BBF0,stroke:#5D82A8,color:#000000
    classDef nucleo fill:#C6E0B4,stroke:#548235,color:#000000
    class app,ollama,claude,whisper,eleven externo
    class db contenedor
    class http,rutas,ses,mq,mc,mv,mr,rs,rq,nt,cf,tw,dg,sv,cr,gl,comp componente
    class ucC,ucS,ucV,ucT,ucK,ucR,ucZ,val,err,ana,pro,exv,puertos nucleo
```

> **Regla de dependencias:** las flechas siempre apuntan hacia el núcleo. Los casos de uso
> (aplicación) solo importan el dominio y los puertos; nunca un adaptador, ni Express, ni la base.
> Los adaptadores de salida "cumplen" un puerto y la composición verifica al arrancar que lo
> cumplen (`asegurarPuerto`). Por eso se puede cambiar SurrealDB por otra base, o agregar un
> motor de traducción, sin tocar los casos de uso. Log estructurado (C26) lo usan todas las capas.

---

## Catálogo de componentes

Esta tabla es la que más consultamos cuando hay que cambiar algo: dice en qué archivo vive cada pieza y qué decisión la respalda. Si un componente no aparece aquí, o aparece con otro archivo, el que manda es el código y hay que corregir la tabla.

| # | Componente | Capa | Bounded Context | Responsabilidad | Archivo(s) | Patrón / ADR |
| --- | --- | --- | --- | --- | --- | --- |
| C01 | Adaptador HTTP | Entrada | Plataforma | Arma Express: CORS, límite de cuerpo, `/health`, OpenAPI/Swagger, monta las rutas `/api/v1`, 404 y manejador global de errores. | `src/adaptadores/http/app.js`, `src/server.js` | ADR-002, ADR-011, ADR-013 |
| C02 | Rutas de cuentas | Entrada | Identidad y Acceso | Traduce HTTP a casos de uso: registro, login, refresco, recuperación, logout, `/usuarios/yo` y eliminar cuenta. | `src/adaptadores/http/rutas/cuentas.js` | ADR-011 |
| C03 | Rutas de conversaciones | Entrada | Conversaciones y Mensajes | CRUD de conversaciones, envío de mensajes escritos y hablados (`/mensajes/voz`), `Location` y paginación. | `src/adaptadores/http/rutas/conversaciones.js` | ADR-011 |
| C04 | Rutas de catálogo | Entrada | Catálogo de Idiomas | Consultar el catálogo y las operaciones del administrador. | `src/adaptadores/http/rutas/catalogo.js` | ADR-011 |
| C05 | Rutas de reportes | Entrada | Reportes de Calidad | Reportar una traducción y revisión del administrador. | `src/adaptadores/http/rutas/reportes.js` | ADR-011 |
| C06 | Sesión HTTP y roles | Entrada | Identidad y Acceso | Lee la cabecera `Authorization` y delega en el caso de uso de sesiones; `requerirAdmin`. | `src/adaptadores/http/sesion.js` | Token-Based Auth (5.1) / ADR-006 |
| C07 | Límites de uso | Entrada | Plataforma | Rate limiting por usuario e IP (mensajes, registro, recuperación). | `src/adaptadores/http/limites.js` | ADR-010 (RNF-006) |
| C08 | Caso de uso Cuentas | Aplicación | Identidad y Acceso | Registro con consentimiento, login con bloqueo por intentos, recuperación, cierre de sesión y eliminar cuenta. | `src/aplicacion/cuentas.js` | ADR-006, ADR-010 |
| C09 | Caso de uso Sesiones | Aplicación | Identidad y Acceso | JWT de acceso, token de refresco rotativo y atómico, revocación. | `src/aplicacion/sesiones.js` | Token-Based Auth (5.1) / ADR-006 |
| C10 | Caso de uso Conversaciones | Aplicación | Conversaciones y Mensajes | Reglas Conversacion-RN-1 a RN-5, detección del idioma origen, mensajes hablados (transcribe, valida tipo y tamaño del audio, estima la prosodia), orquesta la traducción, cifra al guardar; paginación. | `src/aplicacion/conversaciones.js`, `src/aplicacion/paginacion.js` | ADR-004, ADR-010, ADR-014 |
| C11 | Caso de uso Traducción | Aplicación | Traducción | Prueba los motores en orden y salta 60 s el que falla (Circuit Breaker); no conoce ningún motor concreto. | `src/aplicacion/traduccion.js` | Circuit Breaker (4.1) / ADR-004, ADR-013 |
| C12 | Caso de uso Catálogo | Aplicación | Catálogo de Idiomas | Alta, edición y activación de idiomas y regiones; combinaciones únicas. | `src/aplicacion/catalogo.js` | ADR-008 |
| C13 | Caso de uso Reportes | Aplicación | Reportes de Calidad | Reportar una traducción propia una vez y revisión del administrador. | `src/aplicacion/reportes.js` | ADR-010 |
| C14 | Validaciones | Dominio | Plataforma | Reglas de formato de entrada (nombres, correo, contraseña, contenido, nombre de conversación). | `src/dominio/validaciones.js` | ADR-011 |
| C15 | Errores | Dominio | Plataforma | `ErrorNegocio` y cuerpo de error uniforme de la API. | `src/dominio/errores.js` | ADR-011 |
| C16 | Análisis de texto | Dominio | Traducción | Detecta idioma, tono y región de origen por vocabulario. | `src/dominio/analisis.js` | ADR-004, ADR-005 |
| C17 | Puertos | Puertos | (todos) | Contratos `Repositorio`, `MotorTraduccion`, `Transcriptor`, `Sintetizador`, `DetectorGenero`, `Notificador`, `Cifrador`, `Hasheador` y `FirmadorTokens`, y su verificación al arrancar. | `src/puertos/index.js` | Puertos y adaptadores / ADR-013 |
| C18 | Motor Qwen | Salida | Traducción | Cumple `MotorTraduccion` vía Ollama local (HTTP `/api/chat`). | `src/adaptadores/traduccion/qwen.js` | ADR-004 |
| C19 | Motor Claude | Salida | Traducción | Cumple `MotorTraduccion` vía la API de Anthropic (solo si hay clave). | `src/adaptadores/traduccion/claude.js` | ADR-004 |
| C20 | Motor de reglas | Salida | Traducción | Cumple `MotorTraduccion` sin red: español/inglés con modismos por país. Solo traduce si el texto trae modismos conocidos; sin coincidencias falla en vez de entregar una traducción palabra por palabra. | `src/adaptadores/traduccion/reglas.js`, `acentos.js` | ADR-004 |
| C21 | Constructor de prompt | Salida | Traducción | Prompt de transcreación cultural común a Qwen y Claude (incluye tono, prosodia de la voz y ejemplos del glosario), y lectura de su JSON validado (la nota y la región solo se aceptan como texto de largo acotado). | `src/adaptadores/traduccion/prompt.js` | ADR-004 |
| C22 | Repositorio SurrealDB | Salida | (todos) | Cumple `Repositorio` sobre SurrealDB (HTTP `/sql` con token de sesión; valores serializados, nunca texto concatenado). | `src/adaptadores/persistencia/surreal/repositorio.js`, `cliente.js` | Repository / ADR-012 |
| C23 | Repositorio SQLite | Salida | (todos) | Cumple `Repositorio` sobre SQLite para pruebas sin servidor. | `src/adaptadores/persistencia/sqlite/repositorio.js`, `esquema.js` | Repository / ADR-003 |
| C24 | Notificador | Salida | Identidad y Acceso | Cumple `Notificador`; en desarrollo devuelve el código de recuperación en la respuesta; un proveedor de correo se conecta como otro adaptador del mismo puerto. | `src/adaptadores/correo/consola.js` | ADR-006 |
| C25 | Cifrador AES-GCM | Salida | Plataforma | Cumple `Cifrador`: cifra/descifra el contenido de los mensajes en reposo. | `src/adaptadores/cifrado/aesGcm.js` | ADR-010 |
| C26 | Log estructurado | Transversal | Plataforma | Logs JSON sin datos personales; evento `traduccion` con `duracion_ms`. | `src/compartido/log.js` | Structured Logging (6.1) / ADR-010 |
| C27 | Composición | Arranque | Plataforma | Único lugar que conoce los adaptadores: los elige según el entorno (`TRADUCTOR`, `TRANSCRIPCION_URL`, `VOZ_MOTOR`), verifica sus puertos y arma los casos de uso. | `src/composicion.js` | ADR-013 |
| C28 | Rutas de voz | Entrada | Voz | `POST /voz` (con sesión y límite por usuario) y `GET /voz/audio/:id` (id aleatorio de 128 bits que vence en 5 minutos). | `src/adaptadores/http/rutas/voz.js` | ADR-015 |
| C29 | Caso de uso Voz | Aplicación | Voz | Valida texto, idioma y tono; prueba los sintetizadores en orden; guarda el audio en memoria con vencimiento. | `src/aplicacion/voz.js` | ADR-015 |
| C30 | Prosodia | Dominio | Voz | Estima intensidad, ritmo y expresividad con el volumen y las palabras por segundo; combina el tono de la voz con el de las palabras. | `src/dominio/prosodia.js` | ADR-014 |
| C31 | Expresión de voz | Dominio | Voz | Define cómo suena cada tono: voz por idioma y país, estilo SSML, prosodia, instrucción y vector de emoción. | `src/dominio/voz.js` | ADR-015, ADR-019 |
| C32 | Transcriptor Whisper | Salida | Voz | Cumple `Transcriptor`: envía el audio multipart a la API compatible con OpenAI y devuelve el texto. | `src/adaptadores/transcripcion/whisper.js` | ADR-014 |
| C33 | Sintetizador ElevenLabs | Salida | Voz | Cumple `Sintetizador`: API REST de ElevenLabs con voz por región (paisa, New York) y género; la emoción va en `voice_settings`. | `src/adaptadores/sintesis/elevenlabs.js` | ADR-019 |
| C34 | Sintetizador Azure | Salida | Voz | Cumple `Sintetizador`: SSML con `mstts:express-as` y prosodia de respaldo. | `src/adaptadores/sintesis/azure.js` | ADR-015 |
| C35 | Sintetizador OpenAI | Salida | Voz | Cumple `Sintetizador`: `/v1/audio/speech` con la emoción y el acento como instrucción. | `src/adaptadores/sintesis/openai.js` | ADR-015 |
| C36 | Motor Vertex | Salida | Traducción | Cumple `MotorTraduccion` con Claude Sonnet en Google Vertex AI (SDK oficial, credenciales de Google); tiempo límite de 30 s y sin reintentos del SDK. | `src/adaptadores/traduccion/vertex.js` | ADR-020 |
| C37 | Detector de género | Salida | Voz | Cumple `DetectorGenero`: decodifica el audio con ffmpeg y estima el pitch; menos de 160 Hz hombre, más de 180 Hz mujer, en medio no decide. | `src/adaptadores/audio/genero.js` | ADR-019 |
| C38 | Caso de uso Problemas | Aplicación | Reportes de Calidad | Reportar un problema general de la app (con límite de 10 por hora por usuario) y revisión del administrador. | `src/aplicacion/problemas.js`, `src/adaptadores/http/rutas/problemas.js` | ADR-010 |
| C39 | Hasheador bcrypt | Salida | Identidad y Acceso | Cumple `Hasheador`: hash y comparación de contraseñas y de códigos de recuperación con bcrypt (costo 10 para contraseñas y 8 para códigos). | `src/adaptadores/credenciales/bcrypt.js` | ADR-006, ADR-013 |
| C40 | Firmador JWT | Salida | Identidad y Acceso | Cumple `FirmadorTokens`: firma y verifica el token de acceso con JWT (HS256); no arranca sin secreto. | `src/adaptadores/credenciales/jwt.js` | Token-Based Auth (5.1) / ADR-006, ADR-013 |
| C41 | Glosario cultural | Salida | Traducción | Busca en `glosario.json` los modismos paisas y neoyorquinos que trae el mensaje (sin tildes, primero las expresiones más largas, máximo 15) y se los pasa al constructor de prompt como ejemplos; si el archivo no está, se traduce sin pistas. | `src/adaptadores/traduccion/glosario.js`, `glosario.json` | ADR-020 |

---

## Bounded Contexts

Los Bounded Contexts salen del modelo de dominio y nos sirven para no mezclar responsabilidades: por ejemplo, la traducción no tiene tablas propias y no debería escribir en la base. Cada contexto agrupa componentes y las entidades del modelo (`12_modelo_de_datos.md`) que gobierna.
En el código se reconocen por el caso de uso y por el namespace del repositorio.

| Bounded Context | Componentes | Namespace del repositorio | Entidades principales |
| --- | --- | --- | --- |
| Identidad y Acceso | C02, C06, C08, C09, C24, C39, C40 | `usuarios`, `tokens`, `sesiones`, `recuperaciones` | Usuario, TokenRefresco, SesionRevocada, Recuperación |
| Conversaciones y Mensajes | C03, C10 | `conversaciones`, `mensajes` | Conversación, LenguajePorConversacion, MensajeOriginal, MensajeDestino |
| Traducción | C11, C16, C18-C21, C36, C41 | - (servicio, sin tablas propias) | - |
| Catálogo de Idiomas | C04, C12 | `catalogo` | País, Región, Lenguaje, LenguajeRegion, Canal, Entonación |
| Reportes de Calidad | C05, C13, C38 | `reportes` | Reporte |
| Voz | C28-C35, C37 | - (audio en memoria, sin tablas) | - |
| Plataforma (transversal) | C01, C07, C14, C15, C17, C22, C23, C25-C27 | - | - |

---

## Trazabilidad: de requerimiento a componente

En `05_requisitos_funcionales_y_no_funcionales.md` cada requisito ya está amarrado a una historia y a un impacto del mapa. Aquí cerramos esa cadena hasta el código, para poder responder en qué parte del backend se cumple cada requisito.

| Requerimiento | Componentes que lo realizan |
| --- | --- |
| REQ-TRAD-001 (mensaje hablado) | C03, C10, C30, C32; grabación con `expo-audio` en la app (ADR-014) |
| REQ-TRAD-002 (mensaje escrito 1-5000) | C10, C14 |
| REQ-TRAD-003 (traducir con tono/modismos + nota) | C10, C11, C36 (principal), C18/C19/C20, C21, C41, C16 |
| REQ-TRAD-004 (voz natural con emoción) | C10 (`ritmo_voz`), C28, C29, C31, C33-C35; `expo-speech` de respaldo en la app |
| REQ-TRAD-005 (entregar por el mismo canal) | C10 |
| REQ-CONV-001 (idioma/región destino válida) | C10, C14, C22 (`regionValidaParaLenguaje`) |
| REQ-CONV-002 (reconocer origen y fijarlo) | C10, C16 (`detectarIdioma`), C22 (`conversaciones.crearLpc`) |
| REQ-CONV-003 (crear conversación, par soportado) | C10, C11 (`soportaPar`) |
| REQ-CONV-004 (configurar una sola vez) | C10, C22 (`lpcDe`) |
| REQ-CONV-005 (guardar hilo en orden) | C10, C25, C22 (`mensajes.crear`) |
| REQ-CONV-006 (historial paginado) | C03 (`paginar`), C10 |
| REQ-CONV-007 (ver míos, negar ajenos) | C10 (`delUsuario`), C06 |
| REQ-CONV-008 (renombrar 3-80) | C10, C14 (`validarNombreConversacion`) |
| REQ-CONV-009 (eliminar con cascada) | C10, C22 (`conversaciones.eliminar`) |
| REQ-USR-001 (registro + consentimiento) | C02, C08, C14, C39 |
| REQ-USR-002 (login + bloqueo + refresco) | C02, C08, C09, C39, C40 |
| REQ-USR-003 (código de recuperación) | C02, C08, C24 |
| REQ-USR-004 (logout invalida tokens) | C02, C08, C09 |
| REQ-USR-005 (eliminar cuenta) | C02, C08 |
| REQ-INT-001 (traducción al interlocutor sin cuenta) | C10 |
| REQ-INT-002 (responder en mi idioma) | C10 (`remitente=interlocutor`), C11 |
| REQ-REP-001 (reportar una vez) | C05, C13 |
| REQ-REP-002 (admin revisa reportes) | C05, C13, C06 (`requerirAdmin`) |
| REQ-IDIOMA-001 (ver idiomas activos) | C04, C12 |
| REQ-IDIOMA-002 (agregar idioma/región) | C04, C12, C06, C14 |
| REQ-IDIOMA-003 (activar/desactivar) | C04, C12, C06 |
| RNF-001 (3 s texto, 5 s voz) | C11 (Circuit Breaker), C26 (`duracion_ms`), C32, C33 |
| RNF-003 (protección de datos) | C25, C26, C09, C08 (eliminar cuenta) |
| RNF-005 (degradación si falla la IA) | C11, C20, C29 |
| RNF-006 (límites de uso) | C07, C08 (bloqueo de login) |
| RNF-008 (facilidad de prueba) | C17 (puertos), C23, C27 (adaptadores falsos en pruebas) |
| RNF-009 (API REST + OpenAPI) | C01, C15 |
| RNF-010 (voz con emoción) | C30, C31, C33-C35 |

---

## Limitaciones conocidas y evolución

- **C24 Notificador:** en desarrollo el código de recuperación vuelve en la respuesta; en producción se conecta un proveedor de correo como otro adaptador del mismo puerto (ADR-006).
- **C22 Repositorio SurrealDB:** algunas consultas filtran recorriendo enlaces; se agregan índices sobre esos campos al crecer el volumen (ADR-012).
- **C16 Análisis:** la región de origen se reconoce por vocabulario; reconocerla por el sonido de la voz es evolución futura sobre el puerto `Transcriptor`.
