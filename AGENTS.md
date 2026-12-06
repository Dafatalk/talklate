# SoftVerse Framework: reglas y orquestacion

## Orquestador del proyecto (SoftVerse v1.0.0)

Organizamos el desarrollo de TalkLate con **SoftVerse**, un framework propio que adaptamos de un
proyecto anterior (vetCare). Divide el trabajo en fases F0 a F10 con dependencias, y no deja dar
por terminada una fase sin cumplir los criterios minimos de la anterior. Las decisiones las toma
el equipo; el framework solo lleva la cuenta. El estado se guarda en
[`.softverse/estado_fases.json`](.softverse/estado_fases.json).

Este archivo lo leen los asistentes de IA que usamos (Claude Code y similares) al abrir el
proyecto, por eso esta escrito como instrucciones.

---

## Servidor SoftVerse MCP

El servidor esta registrado en [`.mcp.json`](.mcp.json) y se conecta al abrir este proyecto con
un asistente compatible con MCP (Claude Code, Cursor, etc.). Expone dos tools:

- `softverse_get_status()`: devuelve el estado actual de todas las fases F0 a F10.
- `softverse_advance_phase(phase_id)`: marca una fase como completada y desbloquea las fases
  que dependen de ella.

Ojo: el `command` de `.mcp.json` apunta a un entorno virtual de Python en la maquina de un
integrante. En otra maquina hay que crear el entorno en `softverse-mcp/` y ajustar esa ruta.

Para ejecutarlo a mano (depuracion):

```bash
cd softverse-mcp
python3 -m src.mcp_server
```

Usa el protocolo **stdio (JSON-RPC 2.0)**.

---

## Sobre TalkLate

TalkLate es una aplicacion movil de **traduccion por turnos con conciencia de matices
culturales**: tiene en cuenta contexto, emociones, jerga e intencion, y no solo la traduccion
literal. El MVP cubre el espanol de Antioquia y el ingles de New York. Ver
[`contexto.md`](contexto.md) para la vision completa y el alcance.

### Stack y estructura

El stack se decidio en F3 y cambio despues en dos puntos (voz y motor de traduccion). La fuente
de verdad es `arquitectura/decisiones.md` (20 ADR) junto con `arquitectura/tech_stack.md`. Si
este resumen no coincide con esos archivos, mandan ellos.

| Carpeta | Contenido |
| --- | --- |
| `backend/` | API REST `/api/v1` en Node.js 22 + Express + SurrealDB (SQLite solo en pruebas), en arquitectura hexagonal (ADR-013). Traduccion con Claude Sonnet en Google Vertex AI como motor principal (ADR-020) y motor de reglas como respaldo parcial; Qwen local (Ollama) sigue disponible como motor alternativo detras del mismo puerto (ADR-004 ajustado por ADR-020). Voz: Whisper para transcribir y ElevenLabs para sintetizar (ADR-014, ADR-019) |
| `frontend/` | App movil Expo (React Native) adaptada del template de UI **Luna** (`componentes/template/native-luna`) |
| `requerimientos/` | Mapa de impacto, historias, criterios de aceptacion, requerimientos, matriz de sensibilidad, sprints y liberaciones |
| `arquitectura/` | Modelo de datos, drivers, ADR, stack y diagramas C4 |
| `calidad/` | Piramide de pruebas, Trivy y revision OWASP LLM Top 10 |
| `seguimiento/` | Actas con el mentor, bitacora, marco metodologico, Excel fuente y estado de artefactos |
| `entrega/` | Documentos para entregar (Word y PDF) generados desde `entrega/fuente/` |

Reglas de stack: `convenciones/backend-node.md` y `convenciones/frontend-expo.md`. Flujo de
trabajo: issue primero, rama `feature/{issue}-...`, commits convencionales y PR a `develop`
(`convenciones/git-versionamiento.md`).

Al empezar una sesion, lee `seguimiento/bitacora.md`; al terminar, agrega una entrada arriba con
avances, decisiones y pendientes.

---

## Fases de la metodologia SoftVerse

- **F0:** Linea base y convenciones (`convenciones/`)
- **F1:** Definicion del contexto (`contexto.md`)
- **F2:** Requerimientos funcionales y no funcionales (`requerimientos/mapa_impacto.md`, `requerimientos/req.md`)
- **F3:** Arquitectura de software y base de datos (`arquitectura/tech_stack.md` y `arquitectura/modelo_datos.md`)
- **F4/F5:** Diagramacion y especificacion de componentes UI (`componentes/especificacion_vistas_ui.md`)
- **F6-F10:** Desarrollo, scaffolding, integracion y despliegue

Consulta el estado real de cada fase con `softverse_get_status()` en vez de suponerlo por la
estructura de carpetas. El archivo `.softverse/estado_fases.json` es la fuente de verdad.
