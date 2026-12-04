# Que validar en la proxima reunion con Farid

Lista que armamos el 14/10/2026, despues de corregir la revision (`revision_para_sustentacion.md`,
issue #1). La ordenamos de lo que mas nos bloqueaba a lo que menos. Al final agregamos lo que
salio despues.

## 1. Mapa de impacto

- [ ] El objetivo (Why) SMART: 10 personas de prueba, conversaciones de 10 mensajes o mas, menos
  del 20 % de traducciones reportadas y 3 segundos o menos por traduccion, al 08/01/2027.
- [ ] El indicador SMART de cada impacto (columna H del Excel).
- [ ] Los impactos 2 y 3 diferenciados (empezar rapido y mantener el contexto), el impacto del
  Administrador escrito como beneficio y el del Interlocutor como "sin instalar la app ni crear
  cuenta".
- [ ] Las 6 epicas, y que el impacto 2 apunte a dos epicas (Gestion de conversaciones y
  Administracion de idiomas y regiones) por la historia "Consultar los idiomas disponibles".
- [ ] Que la IA ya no sea actor, porque es parte del sistema.

## 2. Historias y planificacion

- [ ] "Traducir mi mensaje" como historia (HU0003).
- [ ] La historia nueva HU0026 "Eliminar mi cuenta" (Ley 1581, derecho al olvido).
- [x] Prioridad por valor sin excepciones por dependencia, como nos indico el profesor: "Cerrar
  sesion" queda en el sprint 2.
- [ ] Las tallas (XS 4 h a XXL 48 h), los sprints de un mes de 120 horas, los 3 sprints del
  19/10/2026 al 08/01/2027 y el plan de liberaciones.
- [ ] Los criterios de aceptacion y la definicion de hecho en cada issue de GitHub.

## 3. Metodologia

- [ ] La prueba de concepto del 14/10 (antes del sprint 1) como spike autorizado por el, y el
  flujo de issue, rama y PR desde ahi (`marco_metodologico.md`).
- [ ] La declaracion del uso de IA en el marco metodologico.
- [ ] El acta de la reunion presencial (`records/2026-10-14-reunion-presencial.md`): confirmar
  fecha y contenido.

## 4. Modelo de dominio y arquitectura

- [ ] ADR-008: Lenguaje y Region muchos a muchos, y las tablas de soporte (reporte, sesiones y
  recuperacion).
- [ ] Las combinaciones unicas de `arquitectura/modelo_datos.md`. El profesor las reviso el
  02/12/2026 y nos pidio ajustarlas; el ajuste esta en curso.
- [ ] ADR-009: identificadores del dominio en espanol (cambia la regla 1 de las convenciones).
- [ ] El motor de traduccion: en octubre teniamos Qwen local primero, Claude Sonnet de respaldo y
  reglas al final (Circuit Breaker). Desde el 12/11 Claude en Vertex es el principal (ADR-020) y
  Qwen sigue disponible detras del mismo puerto.
- [ ] Los drivers: medir antes de la sustentacion (`npm run medir`).
- [ ] Los diagramas C4 de contexto y contenedores.
- [ ] ADR-013: arquitectura hexagonal dentro del monolito modular.
- [x] SurrealDB o PostgreSQL: nos quedamos con SurrealDB (decision del 23/10/2026, razones en
  ADR-012).
- [ ] ADR-012: SurrealDB como fuente de verdad en lugar de SQLite, con esquema en ingles e
  instancia en SurrealDB Cloud; SQLite queda solo para pruebas.

## 5. Alcance

- [ ] "Tiempo real" quiere decir por turno, y en el MVP el acento se reconoce por el vocabulario y
  no por el sonido.
- [ ] Fuera del MVP: compartir o exportar, editar el perfil, personalizar la voz y reentrenar el
  modelo.

## Tareas nuestras antes de la reunion

- [ ] Probar la app en Expo Go con el celular.
- [ ] Correr `npm run medir` y guardar el resultado en `arquitectura/medicion_traduccion.md`.
- [ ] Revisar el PR del issue #1 y hacer merge a `develop` (revision cruzada).
- [ ] Julian: actualizar el MER y el Excel del modelo enriquecido con ADR-008.
