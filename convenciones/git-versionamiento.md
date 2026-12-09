# Convenciones - Git, GitHub y versionamiento

**Fase 0 - Línea base (SoftVerse)**

Este manual lo heredamos del catálogo de SoftVerse y es el que más nos ha cambiado la forma de trabajar. Al principio
subíamos todo directo a `develop`; desde el issue #1 trabajamos con issue, rama y pull request, y el otro integrante
revisa antes de integrar. Lo que sigue es la regla. Al final dejamos una sección con lo que hacemos en la práctica,
incluidas las partes en que no la seguimos al pie de la letra, para que nadie se lleve una sorpresa al revisar el
historial.

## 1. Ramas

Usamos una versión simplificada de GitFlow:

| Rama | Para qué |
| --- | --- |
| `main` | Versión estable; aquí quedan las liberaciones con su etiqueta |
| `develop` | Integración del trabajo de cada sprint |
| `feature/{issue}-{descripcion}` | Una funcionalidad, ligada a su issue |
| `fix/{issue}-{descripcion}` | Corrección de un error |
| `release/{version}` | Preparación de una liberación (no la hemos necesitado todavía) |
| `hotfix/{issue}-{descripcion}` | Corrección urgente sobre `main` (no la hemos necesitado todavía) |

`{issue}` es el número del issue de GitHub, por ejemplo `feature/46-voz-elevenlabs`. Así se puede seguir el camino
completo: issue, rama, commits, pull request y cierre del issue.

## 2. Commits convencionales

Formato: `{tipo}({alcance}): {descripcion} (#{issue})`

La referencia `(#{issue})` va al final cuando el commit resuelve o avanza un issue. GitHub enlaza el commit con el
issue en los dos sentidos.

| Tipo | Uso |
| --- | --- |
| `feat` | Nueva funcionalidad |
| `fix` | Corrección de un error |
| `docs` | Documentación |
| `style` | Formato (no cambia lógica) |
| `refactor` | Reorganizar código sin cambiar lo que hace |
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

Si la descripción del pull request incluye una de estas palabras, GitHub cierra el issue al integrar en la rama por
defecto:

| Palabra | Ejemplo |
| --- | --- |
| `Fixes #N` | `Fixes #42` |
| `Closes #N` | `Closes #42` |
| `Resolves #N` | `Resolves #42` |

Se pueden poner varios: `Closes #42, Closes #43`. Usamos `Closes #N` en los pull request de funcionalidades y
`Fixes #N` en los de errores. Si el trabajo es parcial y el issue no se debe cerrar, solo `#N`.

## 3. Pull requests

Cada pull request explica qué hace y por qué, dice qué issue cierra (`Closes #N`), qué requisitos toca (`REQ-XXX-NNN`)
y en qué fase estamos. Antes de pedir revisión revisamos que:

- las pruebas pasen y, si el cambio agrega comportamiento, traiga sus pruebas;
- la documentación afectada esté al día (incluida la copia en `entrega/fuente/` si el documento tiene una);
- no haya secretos en el código;
- el issue esté enlazado.

### Reglas para integrar

- El otro integrante revisa antes de integrar a `develop`.
- El CI tiene que estar en verde: backend (SQLite), backend contra SurrealDB, frontend, prueba web con Playwright y
  Trivy.
- Todo pull request referencia al menos un issue.

## 4. Versiones (SemVer)

```
MAJOR.MINOR.PATCH
```

| Sube | Cuándo |
| --- | --- |
| MAJOR | Cambios que rompen compatibilidad |
| MINOR | Funcionalidad nueva compatible |
| PATCH | Corrección de un error |

## 5. Etiquetas y liberaciones

Al cerrar una liberación se integra a `main` y se etiqueta, por ejemplo:

```bash
git tag -a v1.0.0-rc1 -m "Entrega de noviembre de 2026"
git push origin v1.0.0-rc1
```

## 6. Qué no se sube

Lo que está en `.gitignore` no se sube nunca. Lo principal:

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

También ignora el entorno virtual de `softverse-mcp/`, las skills de agentes instaladas localmente (`.agents/`,
`.claude/skills/`) y los reportes de Playwright y Trivy.

## 7. Flujo de trabajo, issue primero

Desde F6 todo desarrollo empieza y termina en un issue de GitHub:

1. **Revisar el backlog:** los issues abiertos del sprint actual. Cada historia de usuario (HU0001 a HU0026) es un
   issue.
2. **Escoger el issue** por prioridad.
3. **Crear la rama:** `git checkout -b feature/{issue}-{descripcion-corta} develop`
4. **Desarrollar** con commits que referencian el issue: `feat(alcance): descripcion (#N)`
5. **Abrir el pull request** hacia `develop` con `Closes #N` en la descripción.
6. **Revisión** del otro integrante y CI en verde.
7. **Integrar.** GitHub cierra el issue.
8. **Anotar en `seguimiento/bitacora.md`** qué se hizo, qué se decidió y qué quedó pendiente.

## 8. Lo que hacemos en la práctica

Revisando el historial de git, estas son las diferencias entre la regla y lo que de verdad pasa:

- **Antes del issue #1** (el descubrimiento y la prueba de concepto del 14/10) subimos directo a `develop`, sin issue
  ni pull request. Lo reconocemos también en `seguimiento/marco_metodologico.md`.
- **No todas las ramas son `feature/`.** Para juntar trabajo de los dos antes de integrarlo usamos ramas
  `integracion/...` (por ejemplo `integracion/vertex-sonnet`, PR #54), para documentación ramas `docs/...`, y las
  sesiones de Claude Code crean ramas `claude/...`.
- **Squash y merge commit.** La mayoría de los pull request hasta el #41 se integraron con squash (por eso el commit
  termina en `(#N)`); otros, como el #47, #49, #51, #52 y #54, con merge commit. No hemos fijado uno solo.
- **No todos los commits llevan `(#N)`.** Los commits dentro de una rama muchas veces no referencian el issue; la
  referencia queda en el pull request.
- **No hemos usado ramas `release/` ni `hotfix/`.** La entrega de noviembre se integró a `main` y quedó con la
  etiqueta `v1.0.0-rc1`.
- **No hay una plantilla de pull request en el repositorio** (`.github/` solo tiene los workflows); la lista de la
  sección 3 la seguimos a mano.
