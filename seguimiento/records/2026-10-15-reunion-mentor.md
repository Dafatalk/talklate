# Seguimiento TalkLate - reunión con el mentor

**Fecha:** 15 de octubre de 2026 (confirmar la fecha exacta).
**Participantes:** Wider Farid Sánchez Garzón (mentor), Julian David Diaz Medina, Diego Alejandro Franco Atehortua.
**Fuente:** transcripción de la reunión (generada por computador; puede tener errores). Este resumen la destila.

## Planificación: duración de los sprints
- Los jurados no van a preguntar por qué una historia es compleja, sino por qué se planeó tan poco tiempo. Tres semanas de construcción no son creíbles para un trabajo de grado.
- Referencia para un trabajo de grado de unos 6 meses: cerca de 1 mes de análisis y diseño, 3 a 3,5 meses de construcción y 1 mes de cierre (manual de usuario y todo lo que hay que entregar).
- En vez de sprints de 30 horas, usar sprints de un mes de unas 120 horas (o dividir en más sprints, por ejemplo cinco).
- Es fácil justificar un primer sprint largo con pocas historias: es el sprint en que el equipo se conoce y define cómo trabajar, y en el que se hace completa la base que usan las demás historias, para no rehacer trabajo. Hay que mantener coherencia con lo que se dice.
- Las historias se siguen ordenando por valor, de mayor a menor, sin importar si una depende de otra.

## Sustentación
- Los jurados buscan probar al estudiante como ingeniero en el mundo real: hay que mostrar que se siguió un enfoque sistemático y metodológico para construir el producto.
- Las preguntas de planificación son metodológicas; no se responden por el lado técnico ("llegue con un backend"). Se responde con el valor: primero traducir el mensaje y después las conversaciones, porque así se genera el valor.
- Si preguntan por qué una historia tomó tanto tiempo: se hizo así para no rehacer trabajo y dejar una buena base para lo demás.

## Código y arquitectura
- Revisar seguridad, estructura en capas, separación de responsabilidades, trazabilidad y manejo de secretos, y justificar cada decisión con un ADR.
- Primero terminar el desarrollo; después el diseño y la documentación definitiva, para hacer cada cosa una sola vez y no perder tiempo.

## Uso de IA
- Se puede decir que el equipo se apoyó en IA, pero que el producto tiene mucho análisis propio y que todo pasó por revisión humana. Hay que ser muy cuidadosos con esa revisión.
- Mejor no mencionar en la sustentación que la IA generó el arquetipo o el andamiaje (scaffolding) inicial.
- Existen herramientas que miden qué tan "humano" es un texto; tenerlo en cuenta en la redacción del documento.
- El equipo explicó su framework de trabajo: un servidor MCP en Python que organiza el desarrollo por fases y no deja avanzar sin cumplir los criterios mínimos de la fase anterior; las decisiones las toma el equipo. El mentor sugirió enriquecerlo con MCP especializados, por ejemplo uno de análisis y otro de diseño.
- El mentor volvió a recomendar Archify para los diagramas.

## Tareas acordadas
1. Rehacer la planificación: sprints de un mes, historias por valor de mayor a menor sin mirar dependencias, y el cronograma de 6 meses (análisis y diseño, construcción y cierre).
2. Tener el stack tecnológico documentado, con las alternativas evaluadas.
3. Revisar el código en seguridad, capas, separación de responsabilidades, trazabilidad y secretos, y documentarlo en ADR.
