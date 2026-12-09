# Convenciones - Backend Node.js + Express + SurrealDB

**Fase 0 - manual por tecnología (agregado al decidir el stack en F3).**

Este manual lo reescribimos el 23/10, cuando pasamos el backend a arquitectura hexagonal (ADR-013), y lo fuimos
actualizando a medida que entraron la voz, Vertex y los puertos de credenciales. La regla que más nos importa es la de
dependencias: es la que nos deja cambiar un motor de traducción o la base sin tocar los casos de uso, y la revisa el
CI con `npm run arch:check`.

## Estructura (arquitectura hexagonal, ADR-013)
```
backend/
  src/dominio/          reglas puras: validaciones, errores de negocio, analisis de idioma, tono y region, prosodia y voz
  src/aplicacion/       casos de uso: cuentas, sesiones, conversaciones, traduccion, catalogo, reportes, problemas, voz
  src/puertos/          contratos: Repositorio, MotorTraduccion, Transcriptor, Sintetizador, DetectorGenero,
                        Notificador, Cifrador, Hasheador y FirmadorTokens
  src/adaptadores/
    http/               entrada: app Express, rutas por recurso, sesion (Authorization) y limites de uso
    persistencia/       salida: surreal/ (cliente HTTP y repositorio) y sqlite/ (esquema y repositorio, pruebas)
    traduccion/         salida: motores vertex, claude, qwen y reglas, el prompt comun y el glosario cultural
    transcripcion/      salida: Whisper
    sintesis/           salida: ElevenLabs, Azure y OpenAI
    audio/              salida: deteccion del genero por el tono de la voz (ffmpeg)
    credenciales/       salida: bcrypt (Hasheador) y JWT (FirmadorTokens)
    correo/, cifrado/   salida: notificador (consola en desarrollo) y AES-256-GCM
  src/compartido/log.js logs estructurados (todas las capas)
  src/composicion.js    raiz de composicion: elige los adaptadores segun el entorno y arma los casos de uso
  src/server.js         arranque
  db/surreal/           esquema SurrealDB (schema.surql)
  test/                 pruebas con node:test: unitarias/, integracion/ y e2e/
  scripts/              utilidades (medir-traduccion.js, medir-voz.js, verificar-surreal.js, smoke-http.js)
  openapi.yaml          contrato de la API (OpenAPI 3)
```

## Reglas
- Node 22.5 o superior, CommonJS, 2 espacios, comillas simples, punto y coma.
- Identificadores del dominio en español, igual que el modelo de dominio (ADR-009).
- **Regla de dependencias:** `dominio` no importa nada del proyecto; `aplicacion` solo importa `dominio` y `puertos`;
  ningún caso de uso importa Express, la base, una librería externa ni un adaptador. Solo `composicion.js` conoce los
  adaptadores concretos. `npm run arch:check` (dependency-cruiser) lo verifica en el CI.
- Las rutas HTTP solo traducen peticiones y respuestas (códigos, cabeceras, paginación); las reglas de negocio viven
  en los casos de uso y las validaciones en `src/dominio/validaciones.js`.
- Una dependencia externa nueva (servicio, base, motor, librería con efectos) entra como puerto en `src/puertos` y
  adaptador en `src/adaptadores`, y se conecta en `composicion.js`. Si agregas un método al repositorio, agrégalo
  también en `puertos/index.js` y en los dos adaptadores (SurrealDB y SQLite).
- Errores con `ErrorNegocio` (`src/dominio/errores.js`): 400 validación, 401, 403, 404, 409, 422 regla de negocio,
  429, 503 cuando falta un servicio (por ejemplo, la transcripción).
- Solo consultas parametrizadas en SQL (`db.prepare(...).run(?, ?)`) y valores serializados con `lit`/`rid` en
  SurrealDB; nunca concatenar datos del usuario.
- Contenido de mensajes siempre cifrado con el puerto `Cifrador` al guardar y descifrado al leer.
- Logs solo con `src/compartido/log.js`; nunca `console.log` con datos de usuarios.
- Secretos y configuración por variables de entorno (`.env.example`); nunca en el código.

## Pruebas
- `npm test` corre las unitarias y las de integración; `npm run test:todo` suma las de punta a punta de la API.
  `npm run coverage` exige 80 % o más de líneas y funciones.
- Los criterios de aceptación de cada historia se prueban contra la API en `test/integracion/` (`api.test.js` y
  `problemas.test.js`).
- Los casos de uso se prueban con adaptadores falsos que cumplen el puerto (por ejemplo, los motores de traducción
  en `test/unitarias/motores.test.js`). Ninguna prueba llama de verdad a Vertex, ElevenLabs ni Whisper.
