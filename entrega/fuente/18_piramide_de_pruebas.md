# 18. Pirámide de pruebas - TalkLate

**Versión:** 1.0 (05/11/2026)

Hasta finales de octubre las pruebas del backend vivían en cuatro archivos donde se mezclaban reglas del dominio, adaptadores e integración. Pasaban, pero no se veía qué nivel cubría qué ni cuánto tardaba cada uno, y no teníamos ninguna prueba que abriera la app real en un navegador. Por eso el 05/11/2026 decidimos ordenarlas como una pirámide (ADR-017): muchas pruebas unitarias rápidas en la base, menos pruebas de integración en el medio y pocas pruebas de punta a punta arriba.

Para hacerlo separamos los archivos por nivel, dejamos un script de npm para cada uno y un paso por nivel en el CI de GitHub. Usamos `node:test` porque ya viene con Node 22 y no agrega dependencias, y Playwright para la app web porque emula un celular sin tener que montar emuladores en el CI. Hoy todas las pruebas corren solas en cada pull request y, si una falla, no se puede hacer merge.

![Pirámide de pruebas de TalkLate](diagramas/img/piramide.png)

## 1. Resumen

| Nivel | Qué prueba | Pruebas | Tiempo | Dónde están | Cómo se corre |
| --- | --- | --- | --- | --- | --- |
| Punta de la pirámide: punta a punta (E2E) | La app completa como la usa una persona: servidor real como proceso aparte y app web en un navegador | 4 (2 de la API y 2 de la app web) | ~1 min | `backend/test/e2e/`, `e2e/pruebas/` | `npm run test:e2e` (backend) y `npm test` (carpeta `e2e/`) |
| Medio: integración | La API HTTP completa con una base de datos real (SQLite en memoria y SurrealDB en CI) | 29 (18 de la API corren contra SQLite y SurrealDB; 11 de problemas, contra SQLite) | ~3 s | `backend/test/integracion/` | `npm run test:integracion` y `npm run test:surreal` |
| Base: unitarias | Reglas del dominio, casos de uso y adaptadores, con dobles de prueba (sin red ni base) | 78 (73 del backend y 5 del frontend) | < 2 s | `backend/test/unitarias/`, `frontend/test/` | `npm run test:unitarias` (backend) y `npm test` (frontend) |

Cobertura del backend (unitarias + integración): **96.5 % de líneas, 94.5 % de funciones y 84.6 % de ramas**. El mínimo exigido es 80 % (convención del proyecto) y el CI falla si baja.

## 2. Por qué una pirámide

- **Las unitarias son la base porque son rápidas y precisas.** Prueban una regla a la vez (por ejemplo, "una persona de 12 años no puede registrarse") sin servidor ni base de datos. Cuando fallan, dicen exactamente qué regla se rompió.
- **Las de integración prueban que las piezas encajan.** La API recibe HTTP, valida, guarda en la base, cifra y responde con los códigos de la convención REST. Son más lentas y por eso hay menos.
- **Las de punta a punta prueban el recorrido real.** Son las más costosas y frágiles, así que solo cubren los flujos de más valor: registrarse, conversar por texto y por voz, escuchar la traducción, reportar y borrar la cuenta.
- La arquitectura hexagonal (ADR-013) es lo que hace barata la base: como el núcleo solo depende de puertos, cada caso de uso se prueba con adaptadores falsos.

## 3. Base: pruebas unitarias

| Archivo | Qué cubre | Pruebas |
| --- | --- | --- |
| `backend/test/unitarias/dominio.test.js` | Reglas de negocio puras: correo, contraseña, edad mínima, nombres, contenido del mensaje; detección de idioma, tono y región; prosodia de la voz; expresión de la voz por tono; errores de negocio | 14 |
| `backend/test/unitarias/aplicacion.test.js` | Casos de uso con dobles: Circuit Breaker de traducción (con reloj falso), cadena de voz, vencimiento y límite de audios, paginación, problemas reportados | 12 |
| `backend/test/unitarias/motores.test.js` | Adaptadores de IA con `fetch` falso: Claude (API y Vertex), Qwen, motor de reglas, Whisper, Azure, OpenAI y ElevenLabs; composición de la cadena de motores | 19 |
| `backend/test/unitarias/seguridad.test.js` | Cifrado AES-256-GCM, límites de uso, logs sin datos personales, formato de error, notificador, hash de contraseñas (bcrypt), tokens JWT, validación de la salida del modelo, límite de uso al reportar problemas y administrador sin contraseña por defecto en producción | 10 |
| `backend/test/unitarias/glosario.test.js` | Glosario cultural: búsqueda de modismos paisa y neoyorquinos (sin tildes ni falsos positivos), límite de entradas y que el prompt los incluya | 8 |
| `backend/test/unitarias/genero-voz.test.js` | Género por el pitch de la voz: banda de decisión, estimación de la frecuencia, detector deshabilitado y ffmpeg inexistente | 6 |
| `backend/test/unitarias/surreal-cliente.test.js` | Cliente de SurrealDB con `fetch` falso: sesión, reintento con token vencido, literales seguros contra inyección | 4 |
| `frontend/test/reglas.test.ts` | Reglas de la app: etiqueta de la configuración, idioma de entrega, resumen del volumen de la voz | 5 |

## 4. Medio: pruebas de integración

`backend/test/integracion/api.test.js` levanta la API en memoria (Express + composición real) y la recorre por HTTP con 18 casos (`problemas.test.js` agrega 11 casos del reporte de problemas): health y OpenAPI, CORS, registro con consentimiento y edad, login y rotación del token de refresco, recuperación de contraseña, catálogo, creación de conversaciones con sus reglas, mensajes por texto y por voz (con transcriptor y sintetizador falsos), historial, aislamiento entre usuarios, reportes, administración de idiomas, cierre de sesión y borrado de la cuenta.

La misma suite corre dos veces en el CI: contra SQLite (`backend`) y contra un SurrealDB 3.x real (`backend-surreal`). Así se prueba que los dos adaptadores del puerto `Repositorio` se comportan igual.

## 5. Punta: pruebas de punta a punta

| Prueba | Qué hace |
| --- | --- |
| `backend/test/e2e/recorrido-usuario.test.js` | Arranca `node src/server.js` como proceso aparte con SQLite en un archivo temporal. Reemplaza Whisper y el motor de voz (API compatible con OpenAI) por servidores HTTP falsos que hablan su mismo protocolo. Recorre registro, conversación, mensaje escrito, mensaje hablado, voz natural con vector de emoción, historial, reporte y borrado de la cuenta. También comprueba que sin sesión no se puede usar la API. |
| `e2e/pruebas/traducir.spec.js` (Playwright) | Abre la app web exportada en Chromium con vista de celular (Pixel 7). Inicia sesión, crea una conversación a Inglés / New York, ve la burbuja de voz, pasa al chat, escribe "Hay que ponerse las pilas con el trabajo" y comprueba la traducción adaptada "We need to get cracking on the work". También comprueba que una contraseña incorrecta no deja entrar. |

Playwright levanta solo el backend y un servidor estático para la web (`e2e/playwright.config.js`). Guarda capturas y trazas de las pruebas que fallan, y el CI sube el reporte como artefacto.

## 6. Cómo correr todo en local

Para levantar la app completa (backend + Expo, y con `--full` también Whisper) basta `./run-talklate.sh` en la raíz del repositorio. Para las pruebas:

```bash
# Backend: base y medio (rapidas)
cd backend
npm run test:unitarias
npm run test:integracion
npm run coverage          # unitarias + integracion con cobertura minima de 80 %
npm run test:e2e          # punta: servidor real como proceso
npm run test:todo         # los tres niveles juntos
npm run arch:check        # reglas de dependencia de la arquitectura hexagonal

# Frontend: unitarias y tipos
cd ../frontend
npm test
npm run typecheck

# Punta: app web en el navegador
npx expo export --platform web
cd ../e2e
npm install
npx playwright install chromium
npm test
```

## 7. En el CI (`.github/workflows/ci.yml`)

| Job | Pasos |
| --- | --- |
| `backend` | unitarias, integración con cobertura, punta a punta de la API, reglas de dependencia (`arch:check`) |
| `backend-surreal` | integración contra SurrealDB 3.x real y verificación del esquema |
| `frontend` | unitarias y chequeo de tipos de TypeScript |
| `e2e-web` | exporta la web y corre Playwright (solo si `backend` y `frontend` pasaron) |

## 8. Reglas del equipo

- Todo cambio de una regla de negocio llega con su prueba unitaria.
- Un endpoint nuevo llega con su caso en la prueba de integración.
- Las pruebas de punta a punta se reservan para los recorridos de más valor; no se duplican ahí casos que ya cubre la base.
- Nunca se desactiva una prueba para que el CI pase: se arregla la causa.

## 9. Lo que encontramos y lo que no alcanzamos

Armar la pirámide no fue solo mover archivos. En el camino aparecieron problemas reales que de otra forma no habríamos visto:

- **Dependencias mal ubicadas.** El chequeo de arquitectura (`npm run arch:check`) marcó dos librerías usadas directamente en la capa de aplicación: bcryptjs en `cuentas.js` y jsonwebtoken en `sesiones.js`. Las pasamos detrás de los puertos `Hasheador` y `FirmadorTokens` y desde el 05/11/2026 ese chequeo corre limpio en cada pull request.
- **El CI no instalaba.** `npm ci` fallaba en el CI porque al `package-lock.json` del backend le faltaba dependency-cruiser. Regeneramos el archivo.
- **Diferencia entre las dos bases.** El género inferido de la voz se guardaba bien en SQLite, pero el campo no estaba declarado en el esquema de SurrealDB, que es estricto (schemafull). Lo corregimos en el commit `83f9487` (05/11/2026). Este tipo de diferencia es justo la razón por la que la integración corre contra las dos bases. Lo atrapó una prueba automática.
- **La punta se rompe con la interfaz.** La prueba de Playwright falló dos veces por cambios de pantalla y no por errores de la app: primero con los selectores desplegables de Nueva conversación y la región New York (commit `fd41fa7`, 05/11/2026), y después con la pantalla de inicio nueva, donde ahora hay que entrar con el botón + (commit `9784ab2`, 12/11/2026). Confirmó lo que esperábamos: la punta es la parte más frágil y por eso tiene pocas pruebas.
- **Las cifras se desactualizan rápido.** En la revisión del 11/11/2026 los documentos decían 51 pruebas unitarias cuando ya eran 68, y la imagen de la pirámide siguió con las cifras viejas (51, 18 y 96.6 %) hasta que la corregimos el 19/11/2026.

Lo que no alcanzamos a cubrir:

- **Ninguna prueba automática llama a los servicios reales de IA.** La prueba web de Playwright levanta el backend con el motor de reglas, y la de punta a punta de la API reemplaza Whisper y el motor de voz por servidores falsos. La calidad de la traducción con el motor de producción (Claude en Vertex) no la mide la pirámide; ver LLM07 en `20_owasp_llm_top10.md`.
- **No hay pruebas de inyección de prompt** (LLM01 en el mismo documento).
- **No probamos la app nativa en un celular de forma automática.** Descartamos Detox y Maestro porque exigen emuladores en el CI (ADR-017), así que el celular lo probamos a mano con Expo Go durante todo el desarrollo.
- **Los tiempos de respuesta solo los medimos a mano.** Después del 12/11/2026 hicimos varias pruebas de tiempo a mano con el motor de producción, pero no hay una prueba de carga automatizada ni un registro formal de esas mediciones.
- En el frontend solo hay 5 pruebas unitarias de reglas y no medimos su cobertura; el recorrido de la app lo cubre la prueba de Playwright.
