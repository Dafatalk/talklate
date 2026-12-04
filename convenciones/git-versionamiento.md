# Convenciones - Git, GitHub y versionamiento

**Fase 0 - Linea base (SoftVerse)**

Este manual lo heredamos del catalogo de SoftVerse y es el que mas nos ha cambiado la forma de trabajar. Al principio
subiamos todo directo a `develop`; desde el issue #1 trabajamos con issue, rama y pull request, y el otro integrante
revisa antes de integrar. Lo que sigue es la regla. Al final dejamos una seccion con lo que hacemos en la practica,
incluidas las partes en que no la seguimos al pie de la letra, para que nadie se lleve una sorpresa al revisar el
historial.

## 1. Ramas

Usamos una version simplificada de GitFlow:

| Rama | Para que |
| --- | --- |
| `main` | Version estable; aqui quedan las liberaciones con su etiqueta |
| `develop` | Integracion del trabajo de cada sprint |
| `feature/{issue}-{descripcion}` | Una funcionalidad, ligada a su issue |
| `fix/{issue}-{descripcion}` | Correccion de un error |
| `release/{version}` | Preparacion de una liberacion (no la hemos necesitado todavia) |
| `hotfix/{issue}-{descripcion}` | Correccion urgente sobre `main` (no la hemos necesitado todavia) |

`{issue}` es el numero del issue de GitHub, por ejemplo `feature/46-voz-elevenlabs`. Asi se puede seguir el camino
completo: issue, rama, commits, pull request y cierre del issue.

## 2. Commits convencionales

Formato: `{tipo}({alcance}): {descripcion} (#{issue})`

La referencia `(#{issue})` va al final cuando el commit resuelve o avanza un issue. GitHub enlaza el commit con el
issue en los dos sentidos.

| Tipo | Uso |
| --- | --- |
| `feat` | Nueva funcionalidad |
| `fix` | Correccion de un error |
| `docs` | Documentacion |
| `style` | Formato (no cambia logica) |
| `refactor` | Reorganizar codigo sin cambiar lo que hace |
| `test` | Agregar o cambiar pruebas |
| `chore` | Mantenimiento (dependencias, scripts) |
| `ci` | Cambios en el CI |
| `perf` | Mejora de rendimiento |

Ejemplos reales del historial:
```
feat(voz): burbuja animada con Whisper y entonacion, y mapa de impacto por valor (#36)
refactor(backend): arquitectura hexagonal (puertos y adaptadores) y analisis de la revision critica (#34)
chore(dev): agregar run-talklate.sh para arranque local (#41)
```

### Palabras que cierran el issue

Si la descripcion del pull request incluye una de estas palabras, GitHub cierra el issue al integrar en la rama por
defecto:

| Palabra | Ejemplo |
| --- | --- |
| `Fixes #N` | `Fixes #42` |
| `Closes #N` | `Closes #42` |
| `Resolves #N` | `Resolves #42` |

Se pueden poner varios: `Closes #42, Closes #43`. Usamos `Closes #N` en los pull request de funcionalidades y
`Fixes #N` en los de errores. Si el trabajo es parcial y el issue no se debe cerrar, solo `#N`.

## 3. Pull requests

Cada pull request explica que hace y por que, dice que issue cierra (`Closes #N`), que requisitos toca (`REQ-XXX-NNN`)
y en que fase estamos. Antes de pedir revision revisamos que:

- las pruebas pasen y, si el cambio agrega comportamiento, traiga sus pruebas;
- la documentacion afectada este al dia (incluida la copia en `entrega/fuente/` si el documento tiene una);
- no haya secretos en el codigo;
- el issue este enlazado.

### Reglas para integrar

- El otro integrante revisa antes de integrar a `develop`.
- El CI tiene que estar en verde: backend (SQLite), backend contra SurrealDB, frontend, prueba web con Playwright y
  Trivy.
- Todo pull request referencia al menos un issue.

## 4. Versiones (SemVer)

```
MAJOR.MINOR.PATCH
```

| Sube | Cuando |
| --- | --- |
| MAJOR | Cambios que rompen compatibilidad |
| MINOR | Funcionalidad nueva compatible |
| PATCH | Correccion de un error |

## 5. Etiquetas y liberaciones

Al cerrar una liberacion se integra a `main` y se etiqueta, por ejemplo:

```bash
git tag -a v1.0.0-rc1 -m "Entrega de noviembre de 2026"
git push origin v1.0.0-rc1
```

## 6. Que no se sube

Lo que esta en `.gitignore` no se sube nunca. Lo principal:

```gitignore
# Secretos
.env
*.pem
*.key
credentials.json

# Build y dependencias
dist/
build/
node_modules/

# Datos locales de SurrealDB y SQLite
.surrealdb/
*.db
backend/data/

# IDE, sistema operativo y logs
.idea/
.vscode/settings.json
.DS_Store
*.log
```

Tambien ignora el entorno virtual de `softverse-mcp/`, las skills de agentes instaladas localmente (`.agents/`,
`.claude/skills/`) y los reportes de Playwright y Trivy.

## 7. Flujo de trabajo, issue primero

Desde F6 todo desarrollo empieza y termina en un issue de GitHub:

1. **Revisar el backlog:** los issues abiertos del sprint actual. Cada historia de usuario (HU0001 a HU0026) es un
   issue.
2. **Escoger el issue** por prioridad.
3. **Crear la rama:** `git checkout -b feature/{issue}-{descripcion-corta} develop`
4. **Desarrollar** con commits que referencian el issue: `feat(alcance): descripcion (#N)`
5. **Abrir el pull request** hacia `develop` con `Closes #N` en la descripcion.
6. **Revision** del otro integrante y CI en verde.
7. **Integrar.** GitHub cierra el issue.
8. **Anotar en `seguimiento/bitacora.md`** que se hizo, que se decidio y que quedo pendiente.

## 8. Lo que hacemos en la practica

Revisando el historial de git, estas son las diferencias entre la regla y lo que de verdad pasa:

- **Antes del issue #1** (el descubrimiento y la prueba de concepto del 14/10) subimos directo a `develop`, sin issue
  ni pull request. Lo reconocemos tambien en `seguimiento/marco_metodologico.md`.
- **No todas las ramas son `feature/`.** Para juntar trabajo de los dos antes de integrarlo usamos ramas
  `integracion/...` (por ejemplo `integracion/vertex-sonnet`, PR #54), para documentacion ramas `docs/...`, y las
  sesiones de Claude Code crean ramas `claude/...`.
- **Squash y merge commit.** La mayoria de los pull request hasta el #41 se integraron con squash (por eso el commit
  termina en `(#N)`); otros, como el #47, #49, #51, #52 y #54, con merge commit. No hemos fijado uno solo.
- **No todos los commits llevan `(#N)`.** Los commits dentro de una rama muchas veces no referencian el issue; la
  referencia queda en el pull request.
- **No hemos usado ramas `release/` ni `hotfix/`.** La entrega de noviembre se integro a `main` y quedo con la
  etiqueta `v1.0.0-rc1`.
- **No hay una plantilla de pull request en el repositorio** (`.github/` solo tiene los workflows); la lista de la
  seccion 3 la seguimos a mano.
