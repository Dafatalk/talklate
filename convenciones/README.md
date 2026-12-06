# Convenciones de TalkLate

**Fase 0 - Linea base**

Estas son las reglas con las que trabajamos el codigo y la documentacion de TalkLate. No las escribimos desde cero:
las heredamos del catalogo de SoftVerse, que adaptamos de un proyecto anterior (vetCare), y las fuimos ajustando a
lo que de verdad hacemos. Cuando en F3 decidimos el stack, agregamos un manual para el backend en Node y otro para la
app en Expo. Si una regla de aqui no coincide con lo que hace el codigo, preferimos decirlo en el documento antes que
dejar una regla que nadie sigue.

## Manuales

| # | Documento | Tema | Tipo |
| --- | --- | --- | --- |
| 1 | [`git-versionamiento.md`](git-versionamiento.md) | Git, GitHub, ramas, commits y pull requests | Transversal |
| 2 | [`seguridad.md`](seguridad.md) | Seguridad y proteccion de datos | Transversal |
| 3 | [`producto-ux-ia.md`](producto-ux-ia.md) | Artefactos de producto y UX, trazabilidad F1/F2 | Transversal |
| 4 | [`diagramas-como-codigo.md`](diagramas-como-codigo.md) | Diagramas de arquitectura versionables | Transversal |
| 5 | [`patrones-arquitectonicos.md`](patrones-arquitectonicos.md) | Catalogo de patrones arquitectonicos | Transversal |
| 6 | [`api-rest.md`](api-rest.md) | Diseno de APIs REST | Transversal |
| 7 | [`backend-node.md`](backend-node.md) | Node.js + Express + SurrealDB | Por tecnologia |
| 8 | [`frontend-expo.md`](frontend-expo.md) | Expo / React Native + NativeWind | Por tecnologia |

Los manuales 7 y 8 los agregamos al decidir el stack en F3.

## Reglas que aplican a todo el repositorio

1. **Idioma del codigo:** los identificadores del **dominio** (entidades, tablas, reglas, funciones de negocio) van en
   **espanol**, con los mismos nombres del modelo de dominio (lenguaje ubicuo, ADR-009); los terminos tecnicos y de
   librerias conservan su nombre en ingles. Comentarios, documentacion y mensajes de la app en espanol. La excepcion
   es el esquema de SurrealDB, que quedo en ingles (ver `backend/README-surreal.md`).
2. **Codificacion:** UTF-8 sin BOM en todos los archivos (los `.xlsx` de seguimiento son binarios y no aplican).
3. **Fin de linea:** LF (Unix), definido en `.editorconfig` y `.gitattributes`.
4. **Indentacion:** 2 espacios (JavaScript, TypeScript, JSON, YAML), definida en `.editorconfig`.
5. **Largo de linea:** 120 caracteres como maximo.
6. **Secretos:** nunca en el codigo ni en archivos del repositorio. Van en variables de entorno, en un `.env` que git
   ignora; `.env.example` solo lista los nombres. Trivy busca secretos en cada pull request.
7. **Logs:** en JSON con `backend/src/compartido/log.js`. Nunca con datos personales, contrasenas ni tokens.
8. **Pruebas:** cobertura minima de 80 % en el backend (`npm run coverage` falla por debajo). Si un cambio agrega o
   cambia comportamiento, trae sus pruebas.

## Como agregar un manual

1. Crear `{tecnologia}.md` con la misma estructura de los que ya existen: estructura de carpetas, nombres,
   dependencias y pruebas.
2. Agregarlo a la tabla de este README.
