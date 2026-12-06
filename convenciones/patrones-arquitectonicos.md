# Patrones arquitectonicos - catalogo de referencia

**Fase 0 - Linea base (SoftVerse)**

Este catalogo viene de SoftVerse y lo usamos como lista de opciones cuando tomamos las decisiones de arquitectura en
F3. Cada patron dice cuando conviene, cuando no y que se gana y se pierde. No los aplicamos todos: escogimos los que
resolvian un problema concreto de TalkLate y cada eleccion quedo en un ADR de `arquitectura/decisiones.md`. Al final
del documento esta la lista de cuales usamos y cuales no.

## 1. Patrones de Descomposicion

### 1.1 Database per Service

| Aspecto | Detalle |
| --- | --- |
| **Cuando usar** | Microservicios que requieren despliegue y escalado independiente |
| **Cuando NO usar** | Aplicaciones monoliticas o con transacciones distribuidas frecuentes |
| **Trade-off** | Autonomia por complejidad en consultas cross-service |

### 1.2 Strangler Fig

| Aspecto | Detalle |
| --- | --- |
| **Cuando usar** | Migracion gradual de monolito a microservicios |
| **Cuando NO usar** | Proyectos greenfield sin sistema legado (como TalkLate hoy) |
| **Trade-off** | Reduce riesgo de migracion big-bang pero mantiene dos sistemas en paralelo |

## 2. Patrones de Comunicacion

### 2.1 API Gateway

| Aspecto | Detalle |
| --- | --- |
| **Cuando usar** | Multiples clientes (movil, futuro web) consumen multiples servicios backend |
| **Cuando NO usar** | Un solo cliente con un solo backend |
| **Trade-off** | Simplifica clientes pero introduce un single point of failure |

### 2.2 Backend for Frontend (BFF)

| Aspecto | Detalle |
| --- | --- |
| **Cuando usar** | Clientes con necesidades de datos muy diferentes |
| **Cuando NO usar** | Un solo tipo de cliente (aplica hoy: solo app movil) |
| **Trade-off** | Optimiza cada cliente pero multiplica servicios a mantener |

### 2.3 Request-Reply (REST sincrono)

| Aspecto | Detalle |
| --- | --- |
| **Cuando usar** | Traduccion de mensaje bajo demanda con respuesta inmediata esperada por el usuario |
| **Cuando NO usar** | Procesamiento en background sin necesidad de respuesta inmediata |
| **Trade-off** | Simplicidad pero acoplamiento temporal; para traduccion en tiempo real puede requerir streaming/WebSocket en vez de REST puro |

## 3. Patrones de Datos

### 3.1 CQRS (Command Query Responsibility Segregation)

| Aspecto | Detalle |
| --- | --- |
| **Cuando usar** | Modelos de lectura y escritura con requisitos muy diferentes (ej. historial de conversaciones con busqueda vs. escritura de mensajes en tiempo real) |
| **Cuando NO usar** | CRUD simple donde leer y escribir usan el mismo modelo |
| **Trade-off** | Optimiza lectura y escritura por separado pero duplica modelos |

### 3.2 Event Sourcing

| Aspecto | Detalle |
| --- | --- |
| **Cuando usar** | Auditoria completa, reconstruccion de conversaciones historicas |
| **Cuando NO usar** | Si no hay requisito de trazabilidad estricta |
| **Trade-off** | Trazabilidad total pero complejidad en queries y storage creciente |

## 4. Patrones de Infraestructura

### 4.1 Circuit Breaker

| Aspecto | Detalle |
| --- | --- |
| **Cuando usar** | Llamadas al motor de traduccion/IA (posible servicio externo) que pueden fallar o degradarse |
| **Cuando NO usar** | Operaciones locales sin dependencias remotas |
| **Trade-off** | Protege contra fallas en cascada pero requiere definir fallbacks (ej. traduccion literal como degradacion aceptable) |

### 4.2 Retry + Exponential Backoff

| Aspecto | Detalle |
| --- | --- |
| **Cuando usar** | Fallos transitorios al llamar al motor de traduccion o a la BD |
| **Cuando NO usar** | Errores de validacion o de reglas de negocio |
| **Trade-off** | Recuperacion automatica pero puede amplificar carga si no se limita |

## 5. Patrones de Seguridad

### 5.1 Token-Based Authentication (JWT)

| Aspecto | Detalle |
| --- | --- |
| **Cuando usar** | APIs stateless consumidas por la app movil |
| **Cuando NO usar** | Sesiones con estado en monolitos clasicos |
| **Trade-off** | Stateless y escalable pero tokens no revocables sin infraestructura adicional |

## 6. Patrones de Observabilidad

### 6.1 Structured Logging

| Aspecto | Detalle |
| --- | --- |
| **Cuando usar** | Siempre (regla transversal obligatoria) |
| **Cuando NO usar** | Nunca: siempre usar logs estructurados |
| **Trade-off** | Facilita busqueda y alertas pero requiere disciplina en el equipo |

## Matriz de Decision Rapida

| Escenario | Patrones Recomendados |
| --- | --- |
| MVP inicial, un solo cliente movil | Request-Reply + JWT |
| Integracion con motor de traduccion externo | Circuit Breaker + Retry + Exponential Backoff |
| Historial de conversaciones con busqueda | CQRS (opcional, evaluar segun volumen real) |
| Escalado futuro a mas idiomas/regiones | API Gateway + BFF (si aparecen mas tipos de cliente) |

## Cuales usamos en TalkLate

| Patron | En TalkLate | Donde |
| --- | --- | --- |
| Request-Reply (REST sincrono) | Si | API `/api/v1` (ADR-011) |
| Circuit Breaker | Si. Si un motor de traduccion falla, se salta 60 s y se usa el siguiente. El respaldo no es una traduccion literal: el motor de reglas solo traduce modismos conocidos y si no encuentra ninguno responde un error | `backend/src/aplicacion/traduccion.js` (ADR-004, ADR-020) |
| Token-Based Authentication (JWT) | Si, con token de refresco rotativo; cerrar sesion revoca los tokens, asi que el problema de "tokens no revocables" lo resolvimos guardando las sesiones revocadas | `aplicacion/sesiones.js` (ADR-006) |
| Structured Logging | Si | `backend/src/compartido/log.js` (ADR-010) |
| Retry + Exponential Backoff | No. A Vertex lo llamamos con tiempo limite de 30 s y sin reintentos del SDK: si falla, el Circuit Breaker pasa al siguiente motor en vez de insistir | `adaptadores/traduccion/vertex.js` |
| API Gateway, BFF | No. Hay un solo cliente (la app) y un solo backend | - |
| CQRS, Event Sourcing | No. El volumen no lo justifica | - |
| Database per Service, Strangler Fig | No. Es un monolito modular con arquitectura hexagonal, no microservicios (ADR-002, ADR-013) | - |

Ademas de los de este catalogo usamos Repository y puertos y adaptadores (arquitectura hexagonal), que estan en
ADR-012 y ADR-013.
