# Contexto - TalkLate

**Fase 1 - Definicion del contexto**

**Estado:** completa (confirmada en la sesion de mentoria del 15/08/2026, ver `seguimiento/records/2026-08-15-mentoria.md`).
**Fuente:** `seguimiento/visión/Visión.xlsx` (plantilla de posicionamiento, estilo Geoffrey Moore).
**Version para la entrega:** `entrega/fuente/01_vision_y_contexto.md` (mismo contenido, con referencias a los documentos de la entrega).

---

## De donde partimos

La vision fue el primer artefacto que trabajamos, antes de tener codigo o requisitos. La
llenamos en la plantilla de posicionamiento de Geoffrey Moore (`Visión.xlsx`) y en la sesion
del 15/08/2026 la leimos en voz alta con el profesor Wider Farid Sanchez Garzon, que la dio por
completa. La declaracion no la volvimos a cambiar; lo que si cambio fue todo lo que construimos
alrededor, y por eso este documento tiene, ademas de la vision original, una seccion de alcance
que aterriza lo que prometemos.

La idea de TalkLate no nacio de un dia para otro. Le veniamos dando vueltas desde hace
anos, pero el proceso formal empezo este semestre, cuando la escogimos como proyecto de grado.
Por eso el primer commit (15/08/2026) ya trae la vision armada: la idea llevaba tiempo madurando
antes de llegar al repositorio.

Mientras redactabamos la necesidad del cliente nos quedo dando vueltas una pregunta: si la
necesidad real era "comunicarse" o si habia algo mas fino, la diferencia entre comunicarse de
forma formal y comunicarse de forma autentica. Esa pregunta termino siendo el centro del
producto, y explica por que hablamos tanto de modismos y de tono en lo que sigue.

## Declaracion de vision

Esta es la declaracion tal como quedo en `Visión.xlsx`. La dejamos sin cambios porque es la
que validamos con el profesor, aunque hoy la escribiriamos mas corta.

> Para cualquier persona que necesita expresarse verbal o textualmente en un idioma que no
> conoce o domina, incluyendo no solo su mensaje sino tambien cualquier modismo o jerga cultural
> utilizada sin perder el significado o contexto del mismo, **TalkLate** es una aplicacion movil
> que esta disenada para ofrecer una experiencia de traduccion que va mas alla de la conversion
> literal de palabras, ya que considera el contexto, las emociones, los matices culturales y las
> intenciones detras del lenguaje, permitiendo una comunicacion mas natural y significativa.
> A diferencia de Meta Seamless, DeepL Translator, TimeKettle, Lilt y Kudo AI, nuestro producto
> se distingue por su enfoque en la **conexion profunda**, permitiendo a los usuarios expresarse
> autenticamente en otro idioma, con foco inicial en ciertas regiones y acentos especificos del
> ingles y espanol, y con una vision evolutiva para soportar con el paso del tiempo otros
> lenguajes con sus respectivos modismos y caracteristicas, sin perder la espontaneidad ni la
> riqueza de su comunicacion original.

En palabras mas simples: queremos que una persona de Antioquia pueda hablar con alguien de New
York como hablaria con un amigo, con sus expresiones de siempre, y que al otro lado llegue algo
que suene natural y no una traduccion de diccionario.

## Desglose del posicionamiento

La plantilla de Moore obliga a separar la declaracion en piezas, y al hacerlo se ven dos cosas.
El "cliente" es muy amplio (cualquier persona que necesite hablar en otro idioma), y lo que nos
diferencia no es traducir, porque eso ya lo hacen DeepL o Meta Seamless, sino la parte cultural.
Para armar la lista fuimos directo a los mas grandes. Probamos DeepL y Google Translate:
traducen muy bien, pero no mantienen el acento ni la esencia del mensaje, y no son faciles de
usar en una situacion rapida, por ejemplo en la calle.

| Elemento | Definicion |
| --- | --- |
| **Cliente/publico objetivo** | Cualquier persona que necesita expresarse verbal o textualmente en un idioma que no conoce o domina. |
| **Necesidad / oportunidad** | Comunicar no solo el mensaje literal, sino tambien modismos o jerga cultural, sin perder significado ni contexto. |
| **Nombre del producto** | TalkLate |
| **Tipo de producto** | Aplicacion movil |
| **Beneficio principal** | Una traduccion que no se queda en lo literal palabra por palabra: tiene en cuenta contexto, emociones, matices culturales e intenciones. |
| **Alternativas existentes** | Meta Seamless, DeepL Translator, TimeKettle, Lilt, Kudo AI (a evaluar tambien: Semihuman AI). |
| **Diferenciacion principal** | Lo que llamamos "conexion profunda": que los usuarios puedan expresarse de forma autentica en otro idioma. Foco inicial en regiones y acentos especificos del ingles y el espanol, con la idea de sumar mas idiomas con el tiempo sin perder la espontaneidad de quien habla. |

### Que queremos decir con "conexion profunda"

Reconocemos que el nombre suena grande, asi que vale la pena explicarlo. Para nosotros es poder
hablar con una persona o un grupo que usa otro idioma sin quedar limitados a un registro formal,
de manual, que no deja expresarse como uno es. En la practica significa que la app tiene que
entender la jerga local y las variaciones de cada region, y no solo las palabras. Si alguien dice
que no hay que "dar papaya", lo que debe llegar al otro lado es la idea (no te expongas, no te
descuides) dicha como la diria un neoyorquino, no una frase sobre fruta.

## Objetivos del producto

Estos cuatro objetivos los sacamos del Mapa de Impacto (`requerimientos/mapa_impacto.md`). Los ordenamos igual que
alli, por valor: primero traducir, porque sin eso lo demas no tiene sentido.

1. Traduccion contextual en tiempo real, con claridad del contexto y del lenguaje geograficamente.
2. Traduccion que preserva tono, estilo, intencion y modismos del hablante original, para evitar traducciones planas o literales.
3. Historial y gestion de conversaciones traducidas, reutilizable como recurso de aprendizaje.
4. Un modelo de IA que evoluciona con el tiempo: nuevos idiomas, acentos y capacidades, sin sacrificar calidad ni naturalidad.

## Alcance del MVP

La vision usa palabras como "tiempo real", "acentos" o "emociones" que se prestan para prometer
mas de lo que el MVP hace. Esta seccion la agregamos para no prometer de mas: dice que significa
cada una hoy.

- **Tiempo real** significa traduccion **por turno**: cada mensaje se traduce y se entrega en pocos segundos (3 segundos o menos por mensaje de texto y 5 segundos o menos por mensaje de voz, DRV-01 en `arquitectura/drivers.md`). No es traduccion simultanea mientras la persona habla.
- **Regiones:** el MVP cubre un solo par, el espanol de Antioquia (Colombia) y el ingles de New York (Estados Unidos). Hasta noviembre de 2026 la region de ingles era Miami; la cambiamos a New York el 05/11/2026.
- **Acentos y variaciones regionales:** la region de origen se reconoce por el **vocabulario** (por ejemplo "parce", "chimba" o "dar papaya" en Antioquia) y el motor adapta los modismos a la region de destino. El analizador tambien reconoce palabras de otras regiones (como "wey" o "che"), pero esas regiones no estan en el catalogo del MVP. Reconocer el acento por el **sonido** de la voz queda para despues.
- **Emociones y tono:** se estima el tono del mensaje (neutral, amigable, alegre, preocupado, enojado, formal) a partir de las palabras y, en los mensajes hablados, de la voz (volumen, variacion y velocidad). La traduccion conserva ese tono y la voz de salida lo replica.
- **Voz:** la app graba el mensaje y el servidor lo transcribe con Whisper. La traduccion se escucha con una voz de ElevenLabs con emocion y acento regional, con voz de hombre o de mujer segun quien hablo (ADR-019). Si ElevenLabs no esta disponible se usa Azure Speech u OpenAI y, en ultimo caso, la voz del celular.
- **Idiomas:** espanol e ingles son los unicos cargados hoy. La administracion permite agregar otros (por ejemplo frances o portugues) sin tocar codigo, y esa es la parte evolutiva de la vision, pero no estan creados.
- **Motor de IA:** la traduccion la hace **Claude Sonnet**, servido por Google Vertex AI y llamado desde el **servidor** de TalkLate (no desde el celular). Al principio la idea era Qwen local con Claude de respaldo (ADR-004); el 12/11/2026 invertimos ese orden (ADR-020). Si Claude falla, un motor de reglas responde solo cuando el mensaje tiene modismos que conoce, y si no, devuelve un error en vez de una traduccion palabra por palabra. Qwen local (Ollama) sigue en el codigo como adaptador alternativo, pero no se usa.

## Objetivo medible

El "Why" SMART esta en `requerimientos/mapa_impacto.md`: al cierre de la liberacion 3 (08/01/2027), 10 personas de prueba sostienen conversaciones de 10 mensajes o mas con alguien que habla otro idioma, con menos del 20 % de traducciones reportadas como malas y 3 segundos o menos por traduccion.

Todavia no lo hemos medido con el motor de produccion. La unica linea base que tenemos (14 de 15
modismos) es del motor de reglas, y no cuenta como evidencia de que la idea funcione.

## Riesgos y preguntas abiertas

Algunos de estos riesgos vienen de agosto, cuando definimos la vision, y otros aparecieron al
construir.

- La necesidad no es solo comunicarse: es comunicarse de forma autentica y no solo formal. El producto se mide por esa diferencia (tono, emocion y modismos), no por la traduccion literal. Si no logramos mostrar esa diferencia, TalkLate es un traductor mas.
- La lista de competidores no es exhaustiva y el mercado de traduccion con IA cambia rapido (Meta Seamless, DeepL, TimeKettle, Semihuman AI). La diferenciacion se sostiene en la adaptacion cultural por region.
- El foco inicial en una region de cada idioma implica que el MVP no cubre todos los idiomas ni todas las variantes regionales desde el primer dia; la expansion es evolutiva, no un compromiso del lanzamiento.
- El glosario cultural (196 entradas) y el dataset de transcreacion Paisa / New York (1500 pares) no han sido validados por hablantes nativos. Mientras eso no pase, la calidad cultural es una hipotesis.
- Con Claude en Vertex y ElevenLabs, el texto de los mensajes sale a terceros (Google Cloud y ElevenLabs) y cada traduccion tiene costo. Esta declarado en la politica de datos, pero cambia lo que habiamos planteado al inicio con Qwen local.

## Stakeholders

- **Equipo de desarrollo:** Julian David Diaz Medina, Diego Alejandro Franco Atehortua.
- **Director del trabajo de grado (mentor):** Wider Farid Sanchez Garzon.
