# 15. Plan de liberaciones - TalkLate

**Version:** 1.0 (29/10/2026)

Cada sprint dura un mes (4 semanas, 120 horas) y termina con una liberacion. El primer sprint empieza el **lunes 19 de octubre de 2026** y la construccion termina el **8 de enero de 2027**. Historias, tallas y horas en `14_planificacion_de_sprints.md`.

Las liberaciones salen directamente de los sprints: cada mes cerramos un sprint y entregamos algo que el usuario pueda usar. Las nombramos por lo que la persona recibe y no por lo tecnico, porque asi es mas facil revisar si cumplimos el indicador del mapa de impacto. La primera liberacion es la de traduccion porque ahi esta el valor del producto; si solo alcanzaramos a entregar esa, igual habria algo que mostrar.

En la tabla, la ultima columna dice que impactos del mapa revisamos al cerrar cada liberacion. Las historias van en el mismo orden de prioridad de la planificacion de sprints.

| Liberacion | Sprint | Fechas | Nombre | Historias | Horas | Indicadores que se revisan |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 | 19 de octubre al 13 de noviembre de 2026 | Traduccion funcional | HU0003, HU0002, HU0001, HU0004, HU0005, HU0006 | 120 | Impactos 1 y 2 (traduccion cultural, voz) |
| 2 | 2 | 16 de noviembre al 11 de diciembre de 2026 | Conversaciones completas | HU0007, HU0008, HU0009, HU0010, HU0019, HU0020, HU0023, HU0011, HU0012, HU0013, HU0014, HU0018 | 120 | Impactos 3, 4, 5 y 6 (conversaciones, interlocutor, historial) |
| 3 | 3 | 14 de diciembre de 2026 al 8 de enero de 2027 | Cuentas, calidad y administracion | HU0015, HU0016, HU0021, HU0017, HU0022, HU0024, HU0025, HU0026 | 120 | Impactos 7, 8, 9 y 10 y el objetivo general |

## Que recibe el usuario en cada liberacion

- **Liberacion 1 - Traduccion funcional:** El usuario puede escribir o hablar un mensaje, recibirlo traducido con el tono y los modismos adaptados, escucharlo y obtenerlo por el mismo canal. Es el valor central del producto.
- **Liberacion 2 - Conversaciones completas:** El usuario organiza sus conversaciones (reconocer idioma, crear, hilo continuo, historial, renombrar y eliminar), la otra persona participa y se puede cerrar sesion.
- **Liberacion 3 - Cuentas, calidad y administracion:** Registro con consentimiento de datos, inicio de sesion, recuperacion de contrasena, eliminar la cuenta, reportar y revisar malas traducciones, y agregar, activar o desactivar idiomas y regiones.

Al cierre de cada liberacion se publica una version con etiqueta (`v0.1.0`, `v0.2.0`, `v1.0.0`, segun la convencion de versionamiento del proyecto) y se miden sus indicadores SMART (ver `02_mapa_de_impacto.md`).

## Nota

El orden sale de la prioridad por valor, no de las dependencias. El plan es metodologico: las horas reales de cada mes pueden variar. Despues de la construccion viene un mes de cierre (11/01 al 05/02/2027): pruebas con usuarios, manual de usuario y documento final.

## Estado de avance (19/11/2026)

- **Liberacion 1 (traduccion funcional):** cumplida.
- La funcionalidad de las liberaciones 2 y 3 ya esta construida: las 26 historias tienen su funcionalidad en la API y en la app.
- **Ajuste del plan:** el tiempo restante de las liberaciones 2 y 3 se dedica a lo que falta para cumplir los indicadores SMART: medir calidad y tiempo con el motor de produccion (DRV-01 y DRV-02), validar el glosario cultural con hablantes nativos, agregar el aviso de privacidad en la app y hacer las pruebas con personas de prueba.

## Lo que cambio en el camino y lo que aprendimos

- **Fechas.** Estas fechas son las del plan rehecho el 20 de octubre, despues de que el profe nos pidiera sprints de un mes. Antes la liberacion 3 caia el 6 de noviembre de 2026; con el cambio paso al 8 de enero de 2027.
- **Se construyo antes de lo planeado.** Por la prueba de concepto, la funcionalidad de las liberaciones 2 y 3 quedo lista antes de su fecha. Aprendimos que tener el codigo no es lo mismo que cumplir la liberacion: falta demostrar los indicadores con personas reales y con el motor de produccion.
- **Versiones.** El plan dice `v0.1.0`, `v0.2.0` y `v1.0.0`, pero en la practica creamos la rama `main` el 19 de noviembre y la entrega de noviembre quedo con la etiqueta `v1.0.0-rc1`. Solo vamos a dejar esa etiqueta, porque es la version que entregamos para la presentacion.
- **Pruebas en celular.** Desde el principio probamos la app en el celular con Expo Go, en todo momento, asi que la voz tambien la probamos en un celular real.
- **Pruebas con usuarios.** Hicimos pruebas con estudiantes de idiomas de la universidad. Les gusto mucho y el feedback fue positivo: nos dijeron que la app serviria en varios paises para que personas que no son tecnicas logren traducciones mas exactas.
