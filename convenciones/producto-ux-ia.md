# Producto y UX: artefactos de alineacion

**Fase 0 - Convencion transversal (SoftVerse)**

Esta convencion aplica a las fases F1 (contexto), F2 (requerimientos) y F4/F5 (componentes de interfaz). Sirve para
distinguir los documentos que nos ayudan a ponernos de acuerdo sobre el producto de los que son un compromiso
tecnico. En TalkLate eso importo desde el principio: el mapa de impacto lo armamos en vivo con el profesor el 15/08 y
cambio varias veces despues, asi que no podia tratarse como un contrato cerrado.

## Que es un artefacto de alineacion

| Tipo | Uso | Validez |
| --- | --- | --- |
| Mapa de Impacto (`requerimientos/mapa_impacto.md`) | Conecta los objetivos del negocio con los actores, sus impactos y los entregables | Referencia viva; se actualiza mientras el descubrimiento avanza |
| Customer Journey Map (dentro de `componentes/especificacion_vistas_ui.md`) | Describe la experiencia del usuario etapa por etapa | Insumo para disenar la interfaz, no un contrato de implementacion |
| Wireframe o maqueta (herramienta externa) | Iterar con el mentor | Puede volverse referencia una vez validado |

Los requerimientos que si son compromiso estan en `requerimientos/req.md` y en la matriz de sensibilidad de datos.

## Trazabilidad opcional (F2)

- La convencion sugiere identificadores `UX-001`, `UX-002`, etc., enlazados a etapas del Customer Journey Map o a
  pantallas, y mencionados bajo cada `REQ-XXX-NNN` cuando aplique. En TalkLate no los usamos: la relacion entre cada
  etapa del journey, su pantalla y sus historias de usuario la dejamos en una tabla de
  `componentes/especificacion_vistas_ui.md`.

## Idioma

- Documentacion de producto en **espanol**, salvo identificadores tecnicos en ingles (igual que la regla general de
  F0).
- Mensajes de la app en espanol. Como TalkLate trata de respetar los matices culturales, intentamos que la propia
  interfaz tambien suene natural y no a traduccion.
