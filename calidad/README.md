# Calidad - TalkLate

En esta carpeta dejamos como comprobamos que TalkLate funciona y que no tiene huecos de seguridad conocidos. La
armamos el 05/11, cuando ordenamos las pruebas por niveles (ADR-017) y agregamos Trivy al CI (ADR-018); la revision
OWASP la sumamos el 11/11, despues de que el profesor nos pregunto si la habiamos aplicado. Las cifras actuales de
pruebas y cobertura estan en el `README.md` de la raiz.

| Documento | Contenido |
| --- | --- |
| [Piramide de pruebas](piramide_de_pruebas.md) | Los tres niveles de pruebas (unitarias, integracion y punta a punta), que cubre cada uno, como correrlos y como corren en el CI |
| [Seguridad con Trivy](seguridad_trivy.md) | Escaneo de dependencias, secretos y configuraciones; hallazgos corregidos, excepcion aceptada y que hacer cuando falla |
| [OWASP Top 10 para aplicaciones con LLM](owasp_llm_top10.md) | Revision del codigo contra la edicion 2026: que esta cubierto, que esta a medias y que falta |

Archivos relacionados: `.github/workflows/ci.yml` (pruebas), `.github/workflows/seguridad.yml` (Trivy), `trivy.yaml`, `.trivyignore`, `e2e/` (Playwright).

Lo que estas pruebas no cubren: la app la probamos siempre en el celular con Expo Go, pero a mano; no hay pruebas
automaticas corriendo en un celular. Tampoco hay prueba de carga ni una medicion formal de tiempos con el motor de
produccion.
