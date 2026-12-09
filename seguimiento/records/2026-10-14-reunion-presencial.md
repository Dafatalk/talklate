# Seguimiento TalkLate - reunión presencial con el mentor

**Fecha:** semana del 14 de octubre de 2026 (confirmar la fecha exacta).
**Participantes:** Wider Farid Sánchez Garzón (mentor), Julian David Diaz Medina, Diego Alejandro Franco Atehortua.
**Fuente:** transcripción de la reunión (generada por computador; puede tener errores). Este resumen la destila.

## Épicas del Mapa de Impacto
- Las épicas agrupan funcionalmente o por módulos cómo está estructurado el sistema; no se escribe "Módulo de" en el nombre.
- Configuración de idiomas origen-destino queda absorbida por la conversación; la gestión de conversaciones incluye el historial.
- Administración (catálogo) de idiomas y regiones se separa, a nivel de administrador.
- "Consultar idiomas disponibles" pertenece más a idiomas, aunque se use desde la conversación. Hay que asociar cada historia a la épica donde tiene más peso.
- Un impacto se puede abrir en varios entregables y un entregable puede aparecer en varios impactos; la historia dice a qué impacto aporta en su "Para".
- El Interlocutor sí es actor: no opera la app, recibe el mensaje por el canal y responde.
- Los reportes son dinámicos: no hacen parte del modelo de dominio inicial (no tienen estructura fija).

## Priorización, tallas y sprints
- Priorizar las historias por **valor**, no por dependencia. Trampa de la sustentación: "por qué primero registrar usuario?". La respuesta esperada: el valor del producto está en el traductor.
- Tallar con tallas de ropa (XS a XXL) y asignar horas por talla, para una persona.
- Sprint de duración fija: una semana. 4 horas al día por persona, 2 personas, 5 días = 40 horas; se usa el 75 % = 30 horas.
- Llenar sprints de mayor a menor valor hasta cerca de 30 horas, acomodando una historia pequeña de más abajo si sobra espacio. Con eso sale el número de sprints y luego el plan de liberaciones.

## Marco metodológico y sustentación
- Debe haber coherencia entre los artefactos entregados y lo descrito en el Marco metodológico; si no, los jurados preguntan por ahí.
- Cuidado con el uso de IA en el documento de grado: se puede usar como apoyo, pero se revisa con herramientas de detección.
- La sustentación dura máximo media hora (normalmente 15 minutos); los jurados revisan los artefactos antes.

## Arquitectura
- Se puede **empezar a construir** (definir el stack y desarrollar) y después justificar con ADR y drivers. Las alternativas deben ser reales: "muéstreme cuáles evaluaron".
- Un driver ejemplo: traducir un mensaje en un tiempo máximo; el ADR explica cómo se garantiza.
- El mentor recomendó una herramienta de apoyo para documentación (skill Archify, para diagramas).

## Tareas acordadas
1. Priorizar por valor, tallar, asignar horas y sprints, y armar el plan de liberaciones.
2. Definir el stack y empezar a desarrollar; documentar ADR y drivers.
3. Cargar datos de prueba.
