# 9. Diagramas C4 - TalkLate

**Fase 3 - Arquitectura**

**Versión:** 1.0 (29/10/2026)

Usamos la notación C4 porque nos deja contar la arquitectura de afuera hacia adentro y con el nivel de detalle que necesita cada lector. Quien solo quiere saber con qué servicios habla TalkLate se queda en el nivel 1; quien va a tocar el código baja hasta el nivel 3. Los primeros diagramas los hicimos en draw.io cuando decidimos el stack, y después los fuimos corrigiendo cada vez que cambió una pieza grande: la voz pasó por Azure, OpenAI y VoiceStudio antes de quedar en ElevenLabs (ADR-019), y el 12/11 Claude Sonnet en Google Vertex AI pasó a ser el motor de traducción principal (ADR-020). Qwen en Ollama aparece con línea punteada porque el adaptador sigue en el código y se puede activar con `TRADUCTOR`, pero no es la configuración con la que corremos hoy.

- **Nivel 1 - Contexto:** quién usa TalkLate y con qué sistemas externos habla.
- **Nivel 2 - Contenedores:** las piezas que forman TalkLate y cómo se comunican.
- **Nivel 3 - Componentes:** el interior de la API TalkLate, en `10_componentes.md`.

Fuentes editables en `diagramas/` (`c4_contexto.drawio`, `c4_contenedores.drawio`). Vistas interactivas (Archify): `diagramas/arquitectura_talklate.html` (general, con el flujo de voz) y `diagramas/arquitectura_hexagonal.html` (backend por puertos y adaptadores). La justificación de cada vista está en `07_arquitectura.md`.

---

## Nivel 1 - Contexto del sistema

```mermaid
flowchart LR
    cliente["<b>Cliente Traductor</b><br/>[Persona]<br/>Dueño del celular. Usa la app."]
    interlocutor["<b>Interlocutor</b><br/>[Persona]<br/>No instala la app. Responde con el celular del Cliente Traductor."]
    admin["<b>Administrador</b><br/>[Persona]<br/>Catálogo de idiomas y reportes."]

    talklate["<b>TalkLate</b><br/>[Sistema]<br/>Traducción en tiempo real con matices culturales y emoción."]

    ollama["<b>Ollama + modelo Qwen</b><br/>[Alternativo - servidor de TalkLate]<br/>Adaptador disponible; no se usa en la configuración actual."]
    claude["<b>Claude Sonnet - Google Vertex AI</b><br/>[Sistema externo - nube]<br/>Motor de traducción principal. Solo recibe el texto."]
    whisper["<b>Whisper</b><br/>[Sistema externo]<br/>En el servidor de TalkLate. Voz a texto."]
    eleven["<b>ElevenLabs</b><br/>[Sistema externo - nube]<br/>Voz con emoción y acento regional. Solo recibe el texto traducido."]
    nube["<b>Azure Speech / OpenAI</b><br/>[Sistema externo]<br/>Voz con emoción de respaldo, solo si hay clave."]
    correo["<b>Servicio de correo</b><br/>[Sistema externo]<br/>Código de recuperación."]
    voz["<b>Micrófono y voz del dispositivo</b><br/>[Sistema externo - en el cliente]<br/>Grabación (expo-audio) y voz de respaldo (expo-speech)."]

    cliente -->|Habla o escribe y escucha traducciones| talklate
    interlocutor -->|Responde con el celular del Cliente Traductor| talklate
    admin -->|Gestiona idiomas y consulta reportes| talklate
    talklate -.->|Alternativo - HTTP local| ollama
    talklate -->|Traduce - HTTPS, solo el texto| claude
    talklate -->|Transcribe el audio - HTTP local| whisper
    talklate -->|Sintetiza la voz con emoción - HTTPS, solo el texto traducido| eleven
    talklate -.->|Voz de respaldo - HTTPS| nube
    talklate -->|Envía código de recuperación| correo
    talklate -->|Graba y reproduce| voz

    classDef persona fill:#08427B,stroke:#073B6F,color:#FFFFFF
    classDef sistema fill:#1168BD,stroke:#0B4884,color:#FFFFFF
    classDef externo fill:#999999,stroke:#6B6B6B,color:#FFFFFF
    class cliente,interlocutor,admin persona
    class talklate sistema
    class ollama,claude,whisper,eleven,nube,correo,voz externo
```

---

## Nivel 2 - Contenedores

```mermaid
flowchart LR
    cliente["<b>Cliente Traductor</b><br/>[Persona]"]
    interlocutor["<b>Interlocutor</b><br/>[Persona]"]
    admin["<b>Administrador</b><br/>[Persona]"]

    subgraph talklate["Sistema TalkLate"]
        app["<b>App móvil</b><br/>[Expo / React Native]<br/>iOS, Android y web. Burbuja de voz y chat."]
        api["<b>API TalkLate</b><br/>[Node.js 22 + Express, hexagonal]<br/>Cuentas, conversaciones y mensajes, voz, catálogo, reportes."]
        db[("<b>Base de datos</b><br/>[SurrealDB 3.x]<br/>Mensajes cifrados AES-256-GCM.")]
    end

    voz["<b>Micrófono y voz del dispositivo</b><br/>[en el cliente]<br/>expo-audio y expo-speech."]
    ollama["<b>Ollama + Qwen</b><br/>[Alternativo]"]
    whisper["<b>Whisper</b><br/>[Servidor de TalkLate]"]
    eleven["<b>ElevenLabs</b><br/>[Nube]"]
    claude["<b>Claude Sonnet</b><br/>[Google Vertex AI]"]
    nube["<b>Azure Speech / OpenAI</b><br/>[Nube]"]
    correo["<b>Servicio de correo</b>"]

    cliente -->|Usa| app
    interlocutor -->|Responde con el mismo celular| app
    admin -->|Gestiona idiomas y reportes| app
    app -->|Graba y reproduce| voz
    app -->|HTTPS/JSON REST /api/v1<br/>JWT acceso 15 min + token de refresco| api
    api -->|Lee y escribe| db
    api -.->|Alternativo - /api/chat| ollama
    api -->|Transcribe - /v1/audio/transcriptions| whisper
    api -->|Voz con emoción - HTTPS| eleven
    api -->|Traduce - HTTPS, credenciales de Google| claude
    api -.->|Voz si ElevenLabs falla - HTTPS| nube
    api -->|Envía código| correo

    classDef persona fill:#08427B,stroke:#073B6F,color:#FFFFFF
    classDef contenedor fill:#438DD5,stroke:#3C7FC0,color:#FFFFFF
    classDef externo fill:#999999,stroke:#6B6B6B,color:#FFFFFF
    class cliente,interlocutor,admin persona
    class app,api,db contenedor
    class voz,ollama,whisper,eleven,claude,nube,correo externo
```

---

## Tabla de elementos

Los diagramas resumen mucho en cada caja, así que dejamos por escrito qué es cada elemento, con qué tecnología lo construimos y qué datos recibe. Esta última columna nos importa sobre todo para los servicios en la nube, porque es lo que declaramos en la política de tratamiento de datos.

| Elemento | Tipo | Tecnología | Descripción |
| --- | --- | --- | --- |
| Cliente Traductor | Persona | - | Dueño del celular. Usa la app para traducir sus conversaciones. |
| Interlocutor | Persona | - | La otra persona de la conversación. No instala la app; responde con el celular del Cliente Traductor. |
| Administrador | Persona | - | Gestiona el catálogo de idiomas y revisa reportes. |
| TalkLate | Sistema | - | Traducción por turnos que considera contexto, emociones, jerga e intención. |
| App móvil | Contenedor | Expo / React Native (iOS, Android y web) | Burbuja de voz animada y modo chat. Graba la voz, muestra y reproduce traducciones. |
| API TalkLate | Contenedor | Node.js 22 + Express, arquitectura hexagonal | REST en `/api/v1`. Transcribe, estima la entonación, traduce y sintetiza la voz con emoción. |
| Base de datos | Contenedor | SurrealDB 3.x (SQLite solo en pruebas) | Usuarios, conversaciones, catálogo y reportes. Mensajes cifrados con AES-256-GCM. |
| Ollama + Qwen | Sistema externo (alternativo) | Ollama, HTTP local `/api/chat` | Adaptador alternativo de traducción, en el servidor de TalkLate; no se usa en la configuración actual. |
| Whisper | Sistema externo | whisper.cpp o faster-whisper, API compatible con OpenAI | Pasa el audio a texto, en el servidor de TalkLate. |
| ElevenLabs | Sistema externo (nube) | API REST (`/v1/text-to-speech/{voz}`, `eleven_multilingual_v2`) | Voz con emoción y acento regional; recibe solo el texto traducido, el tono, el género y la velocidad. |
| Claude Sonnet (Google Vertex AI) | Sistema externo (nube) | SDK de Anthropic para Vertex, credenciales de Google (ADC) | Motor de traducción principal (ADR-020); solo recibe el texto y el contexto del prompt. |
| Azure Speech / OpenAI | Sistema externo | HTTPS (SSML con estilos / `gpt-4o-mini-tts`) | Respaldo de la voz con emoción; solo con clave. |
| Servicio de correo | Sistema externo | Puerto `Notificador` | Envía el código de recuperación de cuenta. |
| Micrófono y voz del dispositivo | Sistema externo (en el cliente) | expo-audio, expo-speech | Graba el mensaje y reproduce la voz de respaldo. |

## Comunicaciones principales

Esta tabla la usamos para revisar tiempos límite y respaldos: cada flecha que sale de la API es un punto donde algo puede fallar o tardar, y ahí es donde pusimos el Circuit Breaker, los tiempos límite y las alternativas.

| Origen | Destino | Protocolo | Detalle |
| --- | --- | --- | --- |
| App móvil | API TalkLate | HTTPS/JSON REST `/api/v1` | JWT de acceso de 15 min + token de refresco. El audio viaja en base64 (hasta 10 MB). |
| API TalkLate | Base de datos | HTTP `/sql` con token de sesión | Lectura y escritura; mensajes cifrados AES-256-GCM. |
| API TalkLate | Whisper | HTTP local multipart `/v1/audio/transcriptions` | Transcripción del mensaje hablado con pista de idioma. |
| API TalkLate | Ollama + Qwen | HTTP local `/api/chat` | Alternativo: solo si se configura `TRADUCTOR=auto` o `qwen`. |
| API TalkLate | Claude Sonnet (Vertex) | HTTPS | Traducción principal; tiempo límite de 30 s y sin reintentos del SDK. |
| API TalkLate | Motor de reglas | En proceso | Respaldo parcial: solo traduce modismos conocidos; sin coincidencias responde un error. |
| API TalkLate | ElevenLabs | HTTPS | Voz con la emoción del tono detectado, por región y género. |
| API TalkLate | Azure Speech / OpenAI | HTTPS | Respaldo de la voz si ElevenLabs falla. |
| App móvil | API TalkLate | HTTPS `GET /voz/audio/:id` | Descarga el audio sintetizado (vence en 5 minutos). |
| API TalkLate | Servicio de correo | Puerto `Notificador` | Envío del código de recuperación. |
