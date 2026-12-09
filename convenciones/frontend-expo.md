# Convenciones - App móvil Expo (React Native) + NativeWind

**Fase 0 - manual por tecnología (agregado al decidir el stack en F3).**

La app parte del template Luna (ADR-007), así que buena parte de estas reglas son las del template: si ya existe un
componente que sirve, lo usamos en vez de crear otro. Lo que agregamos nosotros es sobre todo donde va la lógica
propia de TalkLate y cómo la probamos. El detalle de qué archivos vienen del template y cuáles escribimos está en
`frontend/README.md`.

## Estructura
```
frontend/
  app/                      rutas de expo-router (pantallas); app/(drawer) es el traductor
  app/contexts/             sesion (AuthContext), historial (ConversacionesContext), tema y menu lateral
  components/               componentes del template Luna (Header, Button, Chip, Input, ThemedText...)
  components/talklate/      componentes propios de TalkLate (ChatView, MessageBubble, TranslatorInput, BurbujaVoz...)
  lib/api.ts                cliente del API /api/v1 (renueva la sesion con el token de refresco)
  lib/grabacion.ts          grabacion de la voz con expo-audio y medicion del volumen
  lib/voz.ts                escuchar la traduccion: voz del servidor y, de respaldo, expo-speech
  lib/reglas.ts             reglas sin dependencias de React Native (se prueban con node)
  test/                     pruebas de lib/reglas.ts
```

## Reglas
- Usar los componentes existentes antes de crear nuevos: `ThemedText` para texto, `Button`, `Chip`, `Input`,
  `Header`, `ThemeScroller`.
- Estilos con `className` (Tailwind) y siempre con variante clara y oscura (`bg-light-primary dark:bg-dark-primary`).
- TypeScript estricto; `npm run typecheck` sin errores.
- La lógica que no depende de la interfaz va en `lib/` para poder probarla.
- Mensajes de la app en español y cortos; los errores del servidor se muestran tal cual (ya vienen en español).
- La URL del API se resuelve sola (`apiBase()`); para otra dirección usar `EXPO_PUBLIC_API_URL`.
- Las dependencias se instalan con `npm install --legacy-peer-deps`.

## Pruebas
- `npm test` (reglas), `npm run typecheck` y `npm run export:web` (comprueba que la app compila).
- Los cambios en pantallas los probamos siempre en el celular con Expo Go. Esa prueba es manual;
  la única prueba automática de la interfaz es la de Playwright sobre la versión web (`e2e/`).
