# Diagramas de arquitectura como código

**Fase 0 - Convención transversal (SoftVerse)**

La idea de esta convención es que los diagramas vivan en el repositorio y se puedan editar y versionar como el
código, en vez de quedar como imágenes sueltas que nadie actualiza. La convención original solo hablaba de draw.io y
sugería evaluar una librería en Python para generar diagramas. El 22/10 lo revisamos y decidimos quedarnos con draw.io
para los diagramas editables y Mermaid dentro de los documentos; después sumamos Archify para las vistas interactivas.
Esto es lo que usamos hoy.

## Dónde están

| Ruta | Contenido |
| --- | --- |
| `arquitectura/diagramas/` | Diagramas editables (`.drawio`) |
| Documentos `.md` de `arquitectura/` y `entrega/fuente/` | Diagramas en Mermaid escritos dentro del texto (por ejemplo, el C4 de `arquitectura/c4.md`) |
| `.archify/` | Fuentes de las vistas interactivas hechas con Archify |
| `entrega/diagramas/` | Copia de los `.drawio` y las vistas HTML de Archify que van en la entrega |

## Diagramas draw.io

Los `.drawio` (XML de mxGraph) se abren con [draw.io](https://app.diagrams.net/), la extensión **Draw.io
Integration** de VS Code o draw.io Desktop.

| Archivo | Fase | Contenido |
| --- | --- | --- |
| `modelo_dominio.drawio` | F3 | Entidades del dominio (Usuario, Conversación, Lenguaje, MensajeOriginal, MensajeDestino, Canal, Entonación, Región, País) y sus relaciones |
| `c4_contexto.drawio` | F4 | C4 nivel 1: TalkLate, sus usuarios y los sistemas externos |
| `c4_contenedores.drawio` | F4 | C4 nivel 2: app, API y base de datos |
| `despliegue.drawio` | F4 | Vista de despliegue |
| `secuencia_traduccion.drawio` | F4 | Secuencia de la traducción de un mensaje |

**Regla:** el `.drawio` es la fuente editable. No versionamos un PNG exportado como copia permanente del mismo
diagrama; si se necesita una imagen, se exporta desde el `.drawio`.

## Diagramas en Mermaid

Los C4 y los componentes de la API están escritos en Mermaid dentro de los propios documentos, así el diagrama
cambia en el mismo commit que el texto. Para la entrega, `entrega/fuente/herramientas/render.js` los convierte en
imágenes.

## Vistas interactivas con Archify

Archify genera páginas HTML interactivas a partir del código del repositorio. Con él hicimos la vista general de la
arquitectura (con el flujo de voz), la vista hexagonal del backend, la secuencia de un mensaje de voz y el modelo de
datos. La skill no se versiona (pesa 17 MB); se reinstala con `npx skills add tt-a1i/archify` y `skills-lock.json`
fija la versión.

## Versionado

- Siempre se versionan los `.drawio` y las fuentes de Archify.
- Las imágenes exportadas son opcionales y se pueden regenerar; no son la fuente de verdad.
