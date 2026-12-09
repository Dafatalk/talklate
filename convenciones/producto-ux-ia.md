# Producto y UX: artefactos de alineación

**Fase 0 - Convención transversal (SoftVerse)**

Esta convención aplica a las fases F1 (contexto), F2 (requerimientos) y F4/F5 (componentes de interfaz). Sirve para
distinguir los documentos que nos ayudan a ponernos de acuerdo sobre el producto de los que son un compromiso
técnico. En TalkLate eso importó desde el principio: el mapa de impacto lo armamos en vivo con el profesor el 15/08 y
cambió varias veces después, así que no podía tratarse como un contrato cerrado.

## Qué es un artefacto de alineación

| Tipo | Uso | Validez |
| --- | --- | --- |
| Mapa de Impacto (`requerimientos/mapa_impacto.md`) | Conecta los objetivos del negocio con los actores, sus impactos y los entregables | Referencia viva; se actualiza mientras el descubrimiento avanza |
| Customer Journey Map (dentro de `componentes/especificacion_vistas_ui.md`) | Describe la experiencia del usuario etapa por etapa | Insumo para diseñar la interfaz, no un contrato de implementación |
| Wireframe o maqueta (herramienta externa) | Iterar con el mentor | Puede volverse referencia una vez validado |

Los requerimientos que sí son compromiso están en `requerimientos/req.md` y en la matriz de sensibilidad de datos.

## Trazabilidad opcional (F2)

- La convención sugiere identificadores `UX-001`, `UX-002`, etc., enlazados a etapas del Customer Journey Map o a
  pantallas, y mencionados bajo cada `REQ-XXX-NNN` cuando aplique. En TalkLate no los usamos: la relación entre cada
  etapa del journey, su pantalla y sus historias de usuario la dejamos en una tabla de
  `componentes/especificacion_vistas_ui.md`.

## Idioma

- Documentación de producto en **español**, salvo identificadores técnicos en inglés (igual que la regla general de
  F0).
- Mensajes de la app en español. Como TalkLate trata de respetar los matices culturales, intentamos que la propia
  interfaz también suene natural y no a traducción.
