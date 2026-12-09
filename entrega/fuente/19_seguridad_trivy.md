# 19. Seguridad con Trivy - TalkLate

**Versión:** 1.1 (12/11/2026)

Las pruebas nos dicen si la app hace lo que debe, pero no nos avisan si alguno de los cientos de paquetes de npm de los que dependemos tiene una vulnerabilidad conocida o si alguien dejó una clave escrita en el código. Como TalkLate guarda datos personales (Ley 1581), el 05/11/2026 agregamos Trivy al CI (ADR-018). Lo preferimos sobre `npm audit` porque además busca secretos y configuraciones inseguras y permite excepciones con fecha de vencimiento, y sobre Dependabot o Snyk porque corre igual en nuestro computador y en el CI, sin depender de un servicio externo.

Hoy TalkLate escanea su código con Trivy en cada pull request, en cada push a `develop` y `main`, y cada lunes. El escaneo busca dependencias con vulnerabilidades conocidas, secretos escritos en el código y configuraciones inseguras. Si encuentra algo de severidad alta o crítica, el CI falla y no se puede hacer merge.

## 1. Resultado actual

| Qué se escanea | Hallazgos HIGH / CRITICAL antes | Después | Cómo se resolvió |
| --- | --- | --- | --- |
| Dependencias del backend (`backend/package-lock.json`) | 1 HIGH (`body-parser` 1.20.8) | 0 | Actualización de `express` a 4.22.3, que trae `body-parser` 1.20.9 |
| Dependencias del frontend (`frontend/package-lock.json`), de producción | 1 CRITICAL y 28 HIGH | 0 (1 excepción documentada) | `overrides` de npm hacia versiones parchadas, sin cambiar de versión mayor (ver tabla 2) |
| Dependencias de desarrollo del frontend (eslint, TypeScript y sus herramientas) | 22 HIGH | 0 | `overrides` de npm hacia versiones parchadas de la misma versión mayor |
| Dependencias de las pruebas (`e2e/package-lock.json`) | 0 | 0 | - |
| Secretos en el código (claves, tokens, contraseñas) | 0 | 0 | Las credenciales viven en `.env`, que no se sube al repositorio |
| Configuraciones inseguras (IaC) | 0 | 0 | El proyecto no tiene Dockerfile ni infraestructura como código todavía; el escaneo queda activo para cuando la haya |

## 2. Dependencias corregidas en el frontend

Todas son dependencias indirectas de las herramientas de Expo y React Native. Se fuerzan con `overrides` en `frontend/package.json` a la versión parchada más cercana, sin saltar de versión mayor, para no romper nada. Después del cambio pasan las pruebas, el chequeo de tipos y la exportación web.

| Paquete | Versión antes | Versión ahora | Severidad más alta | Riesgo |
| --- | --- | --- | --- | --- |
| `shell-quote` (react-devtools) | 1.8.3 | 1.12.0 | CRITICAL | Ejecución de comandos por texto sin escapar |
| `@xmldom/xmldom` (herramientas de Expo) | 0.8.10 | 0.8.15 | HIGH | Inyección y denegación de servicio con XML manipulado |
| `node-forge` (firma de código de Expo) | 1.4.0 | 1.4.3 | HIGH | Falsificación de firmas y denegación de servicio en TLS |
| `js-yaml` | 4.1.0 | 4.3.2 | HIGH | Denegación de servicio con YAML manipulado |
| `browserslist` | 4.26.2 | 4.29.5 | HIGH | Contaminación de prototipos y denegación de servicio |
| `picomatch` 2.x | 2.3.1 | 2.3.2 | HIGH | Denegación de servicio por expresiones regulares |
| `ws` 7.x (react-devtools) | 7.5.10 | 7.5.13 | HIGH | Denegación de servicio por agotamiento de memoria |
| `minimatch` 3.x y 9.x (desarrollo) | 3.1.2 / 9.0.5 | 3.1.4 / 9.0.7 | HIGH | Denegación de servicio por patrones de búsqueda |
| `brace-expansion` 1.x y 2.x (desarrollo) | 1.1.11 / 2.0.1 | 1.1.20 / 2.1.6 | HIGH | Denegación de servicio por expansión de llaves |
| `glob` 10.x (desarrollo) | 10.4.5 | 10.5.0 | HIGH | Inyección de comandos en su línea de comandos |
| `flatted` (desarrollo) | 3.3.3 | 3.4.2 | HIGH | Contaminación de prototipos al leer datos |

## 3. Excepción aceptada

| Hallazgo | Por qué no se corrige hoy | Riesgo real | Vence |
| --- | --- | --- | --- |
| CVE-2026-118664 en `decode-uri-component` 0.2.2 (llega por `expo-router`, que usa `query-string` 7) | La única versión parchada (0.5.1) es un módulo ESM que `query-string` 7 no puede cargar; forzarla rompe la navegación de la app | Bajo: es una denegación de servicio en el navegador o el celular de quien abre un enlace manipulado a la propia app; no expone el servidor ni datos | 28/02/2027 |

La excepción está en `.trivyignore` con fecha de vencimiento: ese día Trivy vuelve a fallar y el equipo revisa si `expo-router` ya trae una versión compatible.

## 4. Cómo funciona

| Archivo | Para que sirve |
| --- | --- |
| `trivy.yaml` | Configuración: escáneres (`vuln`, `secret`, `misconfig`), también dependencias de desarrollo, severidades que bloquean (HIGH y CRITICAL), carpetas excluidas (`node_modules`, la web exportada y el template de UI original, que no se despliega) |
| `.trivyignore` | Excepciones justificadas, cada una con razón y fecha de vencimiento |
| `.github/workflows/seguridad.yml` | Instala Trivy, genera el reporte completo (todas las severidades) como artefacto y corre el escaneo que bloquea |

**Instalación segura de Trivy en el CI.** El workflow descarga el binario oficial de Trivy v0.69.3 y verifica su checksum SHA-256 antes de usarlo. No se usan las acciones `aquasecurity/trivy-action` ni `setup-trivy`: en marzo de 2026 sus etiquetas fueron comprometidas en un ataque a la cadena de suministro, y una herramienta de seguridad comprometida es justo lo que no se puede permitir. Fijar versión y checksum evita ese riesgo.

**Por qué cada lunes.** Cada semana se publican vulnerabilidades nuevas sobre paquetes que no cambiaron. El escaneo programado avisa aunque nadie haya tocado el código.

## 5. Cómo correrlo en local

```bash
# Instalar (Linux; en Mac: brew install trivy)
curl -sSfL -o trivy.tgz https://github.com/aquasecurity/trivy/releases/download/v0.69.3/trivy_0.69.3_Linux-64bit.tar.gz
echo "1816b632dfe529869c740c0913e36bd1629cb7688bd5634f4a858c1d57c88b75  trivy.tgz" | sha256sum -c -
tar xzf trivy.tgz trivy

# Desde la raiz del repositorio
./trivy fs --config trivy.yaml .                                     # el mismo escaneo que bloquea en CI
./trivy fs --config trivy.yaml --severity LOW,MEDIUM,HIGH,CRITICAL --exit-code 0 .   # reporte completo
```

## 6. Qué hacer cuando Trivy falla

1. Leer el reporte: paquete, versión instalada y versión con el parche.
2. Si es una dependencia directa, actualizarla (`npm update <paquete>` o subir la versión en `package.json`).
3. Si es indirecta, agregar un `override` en `package.json` hacia la versión parchada de la misma versión mayor y correr las pruebas.
4. Si no hay parche compatible, documentar la excepción en `.trivyignore` con la razón, el riesgo real y una fecha de vencimiento de no más de 4 meses.
5. Un secreto encontrado nunca se ignora: se revoca la clave, se cambia y se saca del historial.

## 7. Relación con la arquitectura

- Responde a DRV-03 (privacidad de los datos) y a la convención de seguridad del proyecto: dependencias sin vulnerabilidades conocidas y ningún secreto en el código.
- Complementa los controles que ya prueba la pirámide: cifrado AES-256-GCM, logs sin datos personales, límites de uso, JWT corto con refresco rotativo (ver `18_piramide_de_pruebas.md`).
- Decisión registrada en ADR-018 (`11_decisiones_de_arquitectura_ADR.md`).

## 8. Historial de escaneos

| Fecha | Qué cambió | Resultado | Notas |
| --- | --- | --- | --- |
| 05/11/2026 | Primer escaneo completo, con dependencias de desarrollo | 1 HIGH en el backend y 1 CRITICAL y 50 HIGH en el frontend; todos corregidos | Ver las secciones 1 y 2 |
| 12/11/2026 | Se integra el pull request 53 (traducción con Claude en Google Vertex AI, pantalla de inicio nueva, reporte de problemas y mejoras de voz). Dependencia nueva en el backend: `@anthropic-ai/vertex-sdk`, con sus dependencias de autenticación de Google | **0 vulnerabilidades HIGH o CRITICAL, 0 secretos y 0 configuraciones inseguras** en `backend`, `frontend` y `e2e`, con la base de vulnerabilidades descargada el mismo día | La excepción de `decode-uri-component` sigue vigente hasta el 28/02/2027 |

**Observaciones del reescaneo del 12/11/2026:**
- La traducción con Vertex se autentica con las credenciales de Google (ADC), no con una clave escrita en el código ni en el repositorio; el escáner de secretos no encontró ninguna.
- El script de arranque `run-talklate.sh` trae por defecto el identificador del proyecto de Google Cloud. Un identificador de proyecto no es un secreto, pero es mejor leerlo del entorno que dejarlo escrito.
- Trivy se mantiene fijado en la versión 0.69.3 con su checksum. Ya existe una versión más nueva; actualizarla implica cambiar la versión y el checksum en `seguridad.yml` y es una tarea pendiente.
- El escaneo cubre dependencias, secretos y configuraciones. **No** revisa riesgos propios del uso de modelos de lenguaje (para eso, ver `owasp_llm_top10.md`).

## 9. Lo que encontramos y lo que no alcanzamos

El primer escaneo completo, el 05/11/2026, salió en rojo. En el backend había 1 vulnerabilidad alta en `body-parser`, que se resolvió subiendo `express`. En el frontend aparecieron 1 crítica y 50 altas, y la crítica era `shell-quote` dentro de react-devtools, que permite ejecutar comandos con texto sin escapar. Casi todo eran dependencias indirectas de Expo y React Native que nosotros no elegimos, así que no bastaba con actualizar un paquete: las forzamos con `overrides` a la versión parchada más cercana sin saltar de versión mayor, y después corrimos las pruebas, el chequeo de tipos y la exportación web para comprobar que nada se rompiera.

Con `decode-uri-component` no pudimos. La única versión parchada es un módulo ESM y, al forzarla, la navegación de la app dejaba de funcionar. Preferimos dejar una excepción con fecha de vencimiento (28/02/2027) y con el riesgo explicado, en vez de romper la app o esconder el hallazgo.

Al montar el workflow también tomamos una decisión por algo que pasó fuera del proyecto: no usamos `aquasecurity/trivy-action` ni `setup-trivy` porque sus etiquetas fueron comprometidas en marzo de 2026. Descargamos el binario oficial y verificamos su checksum.

El reescaneo del 12/11/2026, después de integrar el pull request 53 de Julian (Claude en Vertex, pantalla de inicio nueva y reporte de problemas), salió limpio: 0 vulnerabilidades altas o críticas, 0 secretos y 0 configuraciones inseguras.

Lo que no alcanzamos:

- **Actualizar Trivy.** Seguimos en la versión 0.69.3 aunque ya hay una más nueva; cambiarla implica actualizar la versión y el checksum en `seguridad.yml`.
- **Sacar el identificador del proyecto de Google Cloud de `run-talklate.sh`.** No es un secreto, pero debería leerse del entorno.
- **Generar un SBOM** (lista de componentes) con `trivy sbom` en el CI. Quedó como brecha en la revisión OWASP (LLM04).
- **El escaneo de configuraciones no tiene nada que revisar todavía.** No hay Dockerfile ni infraestructura como código porque el despliegue sigue pendiente. Todo se va a desplegar en Google Cloud (GCP); cuando existan esos archivos, Trivy los va a revisar.
- **Trivy no ve los riesgos de usar un modelo de lenguaje.** Para eso hicimos la revisión OWASP LLM Top 10.
