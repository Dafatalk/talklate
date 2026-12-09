# Patrones arquitectónicos - catálogo de referencia

**Fase 0 - Línea base (SoftVerse)**

Este catálogo viene de SoftVerse y lo usamos como lista de opciones cuando tomamos las decisiones de arquitectura en
F3. Cada patrón dice cuándo conviene, cuándo no y qué se gana y se pierde. No los aplicamos todos: escogimos los que
resolvían un problema concreto de TalkLate y cada elección quedó en un ADR de `arquitectura/decisiones.md`. Al final
del documento está la lista de cuáles usamos y cuáles no.

## 1. Patrones de Descomposición

### 1.1 Database per Service

| Aspecto | Detalle |
| --- | --- |
| **Cuándo usar** | Microservicios que requieren despliegue y escalado independiente |
| **Cuándo NO usar** | Aplicaciones monolíticas o con transacciones distribuidas frecuentes |
| **Trade-off** | Autonomía por complejidad en consultas cross-service |

### 1.2 Strangler Fig

| Aspecto | Detalle |
| --- | --- |
| **Cuándo usar** | Migración gradual de monolito a microservicios |
| **Cuándo NO usar** | Proyectos greenfield sin sistema legado (como TalkLate hoy) |
| **Trade-off** | Reduce riesgo de migración big-bang pero mantiene dos sistemas en paralelo |

## 2. Patrones de Comunicación

### 2.1 API Gateway

| Aspecto | Detalle |
| --- | --- |
| **Cuándo usar** | Múltiples clientes (móvil, futuro web) consumen múltiples servicios backend |
| **Cuándo NO usar** | Un solo cliente con un solo backend |
| **Trade-off** | Simplifica clientes pero introduce un single point of failure |

### 2.2 Backend for Frontend (BFF)

| Aspecto | Detalle |
| --- | --- |
| **Cuándo usar** | Clientes con necesidades de datos muy diferentes |
| **Cuándo NO usar** | Un solo tipo de cliente (aplica hoy: solo app móvil) |
| **Trade-off** | Optimiza cada cliente pero multiplica servicios a mantener |

### 2.3 Request-Reply (REST síncrono)

| Aspecto | Detalle |
| --- | --- |
| **Cuándo usar** | Traducción de mensaje bajo demanda con respuesta inmediata esperada por el usuario |
| **Cuándo NO usar** | Procesamiento en background sin necesidad de respuesta inmediata |
| **Trade-off** | Simplicidad pero acoplamiento temporal; para traducción en tiempo real puede requerir streaming/WebSocket en vez de REST puro |

## 3. Patrones de Datos

### 3.1 CQRS (Command Query Responsibility Segregation)

| Aspecto | Detalle |
| --- | --- |
| **Cuándo usar** | Modelos de lectura y escritura con requisitos muy diferentes (ej. historial de conversaciones con búsqueda vs. escritura de mensajes en tiempo real) |
| **Cuándo NO usar** | CRUD simple donde leer y escribir usan el mismo modelo |
| **Trade-off** | Optimiza lectura y escritura por separado pero duplica modelos |

### 3.2 Event Sourcing

| Aspecto | Detalle |
| --- | --- |
| **Cuándo usar** | Auditoría completa, reconstrucción de conversaciones históricas |
| **Cuándo NO usar** | Si no hay requisito de trazabilidad estricta |
| **Trade-off** | Trazabilidad total pero complejidad en queries y storage creciente |

## 4. Patrones de Infraestructura

### 4.1 Circuit Breaker

| Aspecto | Detalle |
| --- | --- |
| **Cuándo usar** | Llamadas al motor de traducción/IA (posible servicio externo) que pueden fallar o degradarse |
| **Cuándo NO usar** | Operaciones locales sin dependencias remotas |
| **Trade-off** | Protege contra fallas en cascada pero requiere definir fallbacks (ej. traducción literal como degradación aceptable) |

### 4.2 Retry + Exponential Backoff

| Aspecto | Detalle |
| --- | --- |
| **Cuándo usar** | Fallos transitorios al llamar al motor de traducción o a la BD |
| **Cuándo NO usar** | Errores de validación o de reglas de negocio |
| **Trade-off** | Recuperación automática pero puede amplificar carga si no se limita |

## 5. Patrones de Seguridad

### 5.1 Token-Based Authentication (JWT)

| Aspecto | Detalle |
| --- | --- |
| **Cuándo usar** | APIs stateless consumidas por la app móvil |
| **Cuándo NO usar** | Sesiones con estado en monolitos clásicos |
| **Trade-off** | Stateless y escalable pero tokens no revocables sin infraestructura adicional |

## 6. Patrones de Observabilidad

### 6.1 Structured Logging

| Aspecto | Detalle |
| --- | --- |
| **Cuándo usar** | Siempre (regla transversal obligatoria) |
| **Cuándo NO usar** | Nunca: siempre usar logs estructurados |
| **Trade-off** | Facilita búsqueda y alertas pero requiere disciplina en el equipo |

## Matriz de Decisión Rápida

| Escenario | Patrones Recomendados |
| --- | --- |
| MVP inicial, un solo cliente móvil | Request-Reply + JWT |
| Integración con motor de traducción externo | Circuit Breaker + Retry + Exponential Backoff |
| Historial de conversaciones con búsqueda | CQRS (opcional, evaluar según volumen real) |
| Escalado futuro a más idiomas/regiones | API Gateway + BFF (si aparecen más tipos de cliente) |

## Cuáles usamos en TalkLate

| Patrón | En TalkLate | Dónde |
| --- | --- | --- |
| Request-Reply (REST síncrono) | Sí | API `/api/v1` (ADR-011) |
| Circuit Breaker | Sí. Si un motor de traducción falla, se salta 60 s y se usa el siguiente. El respaldo no es una traducción literal: el motor de reglas solo traduce modismos conocidos y si no encuentra ninguno responde un error | `backend/src/aplicacion/traduccion.js` (ADR-004, ADR-020) |
| Token-Based Authentication (JWT) | Sí, con token de refresco rotativo; cerrar sesión revoca los tokens, así que el problema de "tokens no revocables" lo resolvimos guardando las sesiones revocadas | `aplicacion/sesiones.js` (ADR-006) |
| Structured Logging | Sí | `backend/src/compartido/log.js` (ADR-010) |
| Retry + Exponential Backoff | No. A Vertex lo llamamos con tiempo límite de 30 s y sin reintentos del SDK: si falla, el Circuit Breaker pasa al siguiente motor en vez de insistir | `adaptadores/traduccion/vertex.js` |
| API Gateway, BFF | No. Hay un solo cliente (la app) y un solo backend | - |
| CQRS, Event Sourcing | No. El volumen no lo justifica | - |
| Database per Service, Strangler Fig | No. Es un monolito modular con arquitectura hexagonal, no microservicios (ADR-002, ADR-013) | - |

Además de los de este catálogo usamos Repository y puertos y adaptadores (arquitectura hexagonal), que están en
ADR-012 y ADR-013.
