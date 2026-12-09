# Calidad - TalkLate

En esta carpeta dejamos cómo comprobamos que TalkLate funciona y que no tiene huecos de seguridad conocidos. La
armamos el 05/11, cuando ordenamos las pruebas por niveles (ADR-017) y agregamos Trivy al CI (ADR-018); la revisión
OWASP la sumamos el 11/11, después de que el profesor nos preguntó si la habíamos aplicado. Las cifras actuales de
pruebas y cobertura están en el `README.md` de la raíz.

| Documento | Contenido |
| --- | --- |
| [Pirámide de pruebas](piramide_de_pruebas.md) | Los tres niveles de pruebas (unitarias, integración y punta a punta), qué cubre cada uno, cómo correrlos y cómo corren en el CI |
| [Seguridad con Trivy](seguridad_trivy.md) | Escaneo de dependencias, secretos y configuraciones; hallazgos corregidos, excepción aceptada y qué hacer cuando falla |
| [OWASP Top 10 para aplicaciones con LLM](owasp_llm_top10.md) | Revisión del código contra la edición 2026: qué está cubierto, qué está a medias y qué falta |

Archivos relacionados: `.github/workflows/ci.yml` (pruebas), `.github/workflows/seguridad.yml` (Trivy), `trivy.yaml`, `.trivyignore`, `e2e/` (Playwright).

Lo que estas pruebas no cubren: la app la probamos siempre en el celular con Expo Go, pero a mano; no hay pruebas
automáticas corriendo en un celular. Tampoco hay prueba de carga ni una medición formal de tiempos con el motor de
producción.
