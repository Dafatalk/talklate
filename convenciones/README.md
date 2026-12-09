# Convenciones de TalkLate

**Fase 0 - Línea base**

Estas son las reglas con las que trabajamos el código y la documentación de TalkLate. No las escribimos desde cero:
las heredamos del catálogo de SoftVerse, que adaptamos de un proyecto anterior (vetCare), y las fuimos ajustando a
lo que de verdad hacemos. Cuando en F3 decidimos el stack, agregamos un manual para el backend en Node y otro para la
app en Expo. Si una regla de aquí no coincide con lo que hace el código, preferimos decirlo en el documento antes que
dejar una regla que nadie sigue.

## Manuales

| # | Documento | Tema | Tipo |
| --- | --- | --- | --- |
| 1 | [`git-versionamiento.md`](git-versionamiento.md) | Git, GitHub, ramas, commits y pull requests | Transversal |
| 2 | [`seguridad.md`](seguridad.md) | Seguridad y protección de datos | Transversal |
| 3 | [`producto-ux-ia.md`](producto-ux-ia.md) | Artefactos de producto y UX, trazabilidad F1/F2 | Transversal |
| 4 | [`diagramas-como-codigo.md`](diagramas-como-codigo.md) | Diagramas de arquitectura versionables | Transversal |
| 5 | [`patrones-arquitectonicos.md`](patrones-arquitectonicos.md) | Catálogo de patrones arquitectónicos | Transversal |
| 6 | [`api-rest.md`](api-rest.md) | Diseño de APIs REST | Transversal |
| 7 | [`backend-node.md`](backend-node.md) | Node.js + Express + SurrealDB | Por tecnología |
| 8 | [`frontend-expo.md`](frontend-expo.md) | Expo / React Native + NativeWind | Por tecnología |

Los manuales 7 y 8 los agregamos al decidir el stack en F3.

## Reglas que aplican a todo el repositorio

1. **Idioma del código:** los identificadores del **dominio** (entidades, tablas, reglas, funciones de negocio) van en
   **español**, con los mismos nombres del modelo de dominio (lenguaje ubicuo, ADR-009); los términos técnicos y de
   librerías conservan su nombre en inglés. Comentarios, documentación y mensajes de la app en español. La excepción
   es el esquema de SurrealDB, que quedó en inglés (ver `backend/README-surreal.md`).
2. **Codificación:** UTF-8 sin BOM en todos los archivos (los `.xlsx` de seguimiento son binarios y no aplican).
3. **Fin de línea:** LF (Unix), definido en `.editorconfig` y `.gitattributes`.
4. **Indentación:** 2 espacios (JavaScript, TypeScript, JSON, YAML), definida en `.editorconfig`.
5. **Largo de línea:** 120 caracteres como máximo.
6. **Secretos:** nunca en el código ni en archivos del repositorio. Van en variables de entorno, en un `.env` que git
   ignora; `.env.example` solo lista los nombres. Trivy busca secretos en cada pull request.
7. **Logs:** en JSON con `backend/src/compartido/log.js`. Nunca con datos personales, contraseñas ni tokens.
8. **Pruebas:** cobertura mínima de 80 % en el backend (`npm run coverage` falla por debajo). Si un cambio agrega o
   cambia comportamiento, trae sus pruebas.

## Cómo agregar un manual

1. Crear `{tecnologia}.md` con la misma estructura de los que ya existen: estructura de carpetas, nombres,
   dependencias y pruebas.
2. Agregarlo a la tabla de este README.
