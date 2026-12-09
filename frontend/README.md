# TalkLate - App móvil (Expo / React Native)

Esta es la app de TalkLate. No la diseñamos desde cero: partimos del template de UI **Luna**
(`componentes/template/native-luna`), un chatbot hecho en Expo que compramos para tener una interfaz consistente sin
diseñar cada pantalla (ADR-007). Le quitamos las vistas del chatbot y pusimos las de TalkLate, pero conservamos su
sistema de componentes y su tema claro y oscuro con NativeWind.

## Qué viene del template y qué hicimos nosotros

Conviene tenerlo claro porque buena parte de las utilidades de la app no son nuestras:

- **Igual que en Luna:** `components/Avatar`, `Button`, `Chip`, `DrawerButton`, `Header`, `ThemeScroller`,
  `ThemeToggle`, `ThemedText`, `components/forms/Switch`, todo `utils/` (`BackHandlerManager`, `date`, `useShadow`),
  `lib/utils.ts`, los contextos de tema y del menú lateral (`ThemeContext`, `ThemeColors`, `DrawerContext`), y la
  configuración de estilos (`global.css`, `tailwind.config.js`).
- **De Luna, con cambios nuestros:** `AnimatedView`, `CustomDrawerContent`, `Icon`, `forms/DatePicker`,
  `forms/Input` y `app/hooks/useThemedNavigation`.
- **Escrito para TalkLate:** las pantallas de `app/`, todo `components/talklate/` (ChatView, MessageBubble,
  TranslatorInput, BurbujaVoz, NuevaConversacion, entre otros), `Flag`, `Glass`, `forms/SelectField`, los contextos
  de sesión e historial (`AuthContext`, `ConversacionesContext`), `useDebounce` y la carpeta `lib/` salvo `utils.ts`
  (`api.ts`, `grabacion.ts`, `voz.ts`, `reglas.ts`, `buscar.ts`).

## Pantallas

| Ruta | Para qué sirve | HU |
| --- | --- | --- |
| `screens/welcome` | Bienvenida | - |
| `screens/signup` | Registro (nombre, apellido, correo, fecha de nacimiento, contraseña y aceptación de la política de datos) | Registrarme |
| `screens/politica-datos` | Política de tratamiento de datos (Ley 1581 de 2012) | Registrarme |
| `screens/login` | Iniciar sesión | Iniciar sesión |
| `screens/forgot-password` | Código de recuperación y nueva contraseña | Recuperar mi contraseña |
| `(drawer)/index` | Sin `id`: nueva conversación (idioma y región destino). Con `id`: traductor | Crear / configurar conversación, ingresar, traducir, escuchar, recibir por el mismo canal, interlocutor, reportar |
| `screens/historial` | Buscar, abrir, renombrar y eliminar conversaciones | Historial |
| `screens/profile` | Datos del usuario, tema, cerrar sesión y eliminar la cuenta | Cerrar sesión, Eliminar mi cuenta |
| `screens/admin-idiomas` | Activar idiomas y agregar idiomas y regiones (solo administrador) | Administrar idiomas y regiones |
| `screens/admin-reportes` | Revisar reportes de mala traducción (solo administrador) | Revisar reportes |

## Cómo correrla

La forma en que la probamos nosotros es en el celular, con Expo Go. Lo más fácil es usar `./run-talklate.sh` desde
la raíz del repositorio: levanta el backend y Expo en la red local y muestra el QR. A mano sería así:

```bash
# 1. Backend (en otra terminal): ver ../backend/README.md
cd ../backend && npm install && npm start

# 2. App
cd frontend
npm install --legacy-peer-deps
npm start          # Expo: escanea el QR con Expo Go (celular y computador en la misma red wifi)
npm run web        # navegador, util para revisar pantallas rapido
```

La app encuentra el backend sola: en web usa `http://<host>:3000/api`; en Expo Go usa la IP del computador
que corre Expo. Si necesitas otra dirección: `EXPO_PUBLIC_API_URL=http://192.168.1.10:3000/api/v1 npm start`.

La sesión usa un token de acceso corto y un token de refresco: la app renueva el acceso sola, sin volver a pedir
la contraseña. Para probar la versión web desde otra dirección que no sea `localhost:8081`, agrega esa dirección a
`CORS_ORIGENES` en el backend.

El usuario administrador se crea al arrancar el backend con el correo y la contraseña de las variables de entorno
`ADMIN_CORREO` y `ADMIN_PASSWORD` (ver `backend/README.md`).

## La otra persona (Interlocutor)

No instala la app ni crea cuenta. El usuario toca **Otra persona** y le pasa el celular: la otra persona habla o
escribe en su idioma y su respuesta se traduce al idioma del usuario.

## Voz

- **Hablar:** la app graba con `expo-audio` (`lib/grabacion.ts`), mide el volumen mientras graba y manda el audio
  al backend, que lo transcribe con Whisper (ADR-014). La pantalla del traductor abre en la burbuja animada: se toca,
  se habla y al quedar 1.5 s en silencio la grabación se envía sola.
- **Escuchar la traducción:** `lib/voz.ts` pide primero la voz natural del servidor (ElevenLabs, con la emoción del
  mensaje, ADR-019). Si el servidor no tiene voz configurada, usa la voz del celular (`expo-speech`) y ajusta el tono
  y la velocidad según la entonación.

## Verificación

```bash
npm test              # reglas de la app (validaciones del registro, idioma de entrega)
npm run typecheck     # TypeScript
npm run export:web    # compila la app para web (sirve para comprobar que todo empaqueta)
```

Estas pruebas cubren la lógica de `lib/reglas.ts`, no las pantallas. Las pantallas las probamos a mano en el celular
con Expo Go, y la prueba de Playwright de `e2e/` recorre la versión web.

## Problemas típicos

- **`npm install` falla por dependencias en conflicto:** hay que instalar con `--legacy-peer-deps`, como en los
  comandos de arriba (así lo hace también `run-talklate.sh`).
- **Expo Go no abre la app o se queda cargando:** el celular y el computador tienen que estar en la misma red wifi.
  Si el QR no aparece, `run-talklate.sh` avisa que no pudo detectar la IP; Expo imprime su propio QR más abajo.
- **La app abre pero no carga nada o no deja iniciar sesión:** el backend no está corriendo o el celular no lo alcanza.
  Revisa que responda `http://<ip-del-computador>:3000/health` desde el navegador del celular, o fija la dirección con
  `EXPO_PUBLIC_API_URL`.
- **En el navegador sale un error de CORS:** la dirección desde donde se abre la app no está en `CORS_ORIGENES`.
- **El botón de hablar responde que la transcripción no está configurada:** el backend no tiene Whisper
  (`TRANSCRIPCION_URL`). Se puede escribir mientras tanto.
- **La traducción suena robótica:** el backend no tiene ElevenLabs configurado y la app está usando la voz del celular.
