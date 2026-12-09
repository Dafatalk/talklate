# Contexto - TalkLate

**Fase 1 - Definición del contexto**

**Estado:** completa (confirmada en la sesión de mentoría del 15/08/2026, ver `seguimiento/records/2026-08-15-mentoria.md`).
**Fuente:** `seguimiento/visión/Visión.xlsx` (plantilla de posicionamiento, estilo Geoffrey Moore).
**Versión para la entrega:** `entrega/fuente/01_vision_y_contexto.md` (mismo contenido, con referencias a los documentos de la entrega).

---

## De dónde partimos

La visión fue el primer artefacto que trabajamos, antes de tener código o requisitos. La
llenamos en la plantilla de posicionamiento de Geoffrey Moore (`Visión.xlsx`) y en la sesión
del 15/08/2026 la leímos en voz alta con el profesor Wider Farid Sanchez Garzon, que la dio por
completa. La declaración no la volvimos a cambiar; lo que sí cambió fue todo lo que construimos
alrededor, y por eso este documento tiene, además de la visión original, una sección de alcance
que aterriza lo que prometemos.

La idea de TalkLate no nació de un día para otro. Le veníamos dando vueltas desde hace
años, pero el proceso formal empezó este semestre, cuando la escogimos como proyecto de grado.
Por eso el primer commit (15/08/2026) ya trae la visión armada: la idea llevaba tiempo madurando
antes de llegar al repositorio.

Mientras redactábamos la necesidad del cliente nos quedó dando vueltas una pregunta: si la
necesidad real era "comunicarse" o si había algo más fino, la diferencia entre comunicarse de
forma formal y comunicarse de forma auténtica. Esa pregunta terminó siendo el centro del
producto, y explica por qué hablamos tanto de modismos y de tono en lo que sigue.

## Declaración de visión

Esta es la declaración tal como quedó en `Visión.xlsx`. La dejamos sin cambios porque es la
que validamos con el profesor, aunque hoy la escribiríamos más corta.

> Para cualquier persona que necesita expresarse verbal o textualmente en un idioma que no
> conoce o domina, incluyendo no solo su mensaje sino también cualquier modismo o jerga cultural
> utilizada sin perder el significado o contexto del mismo, **TalkLate** es una aplicación móvil
> que está diseñada para ofrecer una experiencia de traducción que va más allá de la conversión
> literal de palabras, ya que considera el contexto, las emociones, los matices culturales y las
> intenciones detrás del lenguaje, permitiendo una comunicación más natural y significativa.
> A diferencia de Meta Seamless, DeepL Translator, TimeKettle, Lilt y Kudo AI, nuestro producto
> se distingue por su enfoque en la **conexión profunda**, permitiendo a los usuarios expresarse
> auténticamente en otro idioma, con foco inicial en ciertas regiones y acentos específicos del
> inglés y español, y con una visión evolutiva para soportar con el paso del tiempo otros
> lenguajes con sus respectivos modismos y características, sin perder la espontaneidad ni la
> riqueza de su comunicación original.

En palabras más simples: queremos que una persona de Antioquia pueda hablar con alguien de New
York como hablaría con un amigo, con sus expresiones de siempre, y que al otro lado llegue algo
que suene natural y no una traducción de diccionario.

## Desglose del posicionamiento

La plantilla de Moore obliga a separar la declaración en piezas, y al hacerlo se ven dos cosas.
El "cliente" es muy amplio (cualquier persona que necesite hablar en otro idioma), y lo que nos
diferencia no es traducir, porque eso ya lo hacen DeepL o Meta Seamless, sino la parte cultural.
Para armar la lista fuimos directo a los más grandes. Probamos DeepL y Google Translate:
traducen muy bien, pero no mantienen el acento ni la esencia del mensaje, y no son fáciles de
usar en una situación rápida, por ejemplo en la calle.

| Elemento | Definición |
| --- | --- |
| **Cliente/público objetivo** | Cualquier persona que necesita expresarse verbal o textualmente en un idioma que no conoce o domina. |
| **Necesidad / oportunidad** | Comunicar no solo el mensaje literal, sino también modismos o jerga cultural, sin perder significado ni contexto. |
| **Nombre del producto** | TalkLate |
| **Tipo de producto** | Aplicación móvil |
| **Beneficio principal** | Una traducción que no se queda en lo literal palabra por palabra: tiene en cuenta contexto, emociones, matices culturales e intenciones. |
| **Alternativas existentes** | Meta Seamless, DeepL Translator, TimeKettle, Lilt, Kudo AI (a evaluar también: Semihuman AI). |
| **Diferenciación principal** | Lo que llamamos "conexión profunda": que los usuarios puedan expresarse de forma auténtica en otro idioma. Foco inicial en regiones y acentos específicos del inglés y el español, con la idea de sumar más idiomas con el tiempo sin perder la espontaneidad de quien habla. |

### Qué queremos decir con "conexión profunda"

Reconocemos que el nombre suena grande, así que vale la pena explicarlo. Para nosotros es poder
hablar con una persona o un grupo que usa otro idioma sin quedar limitados a un registro formal,
de manual, que no deja expresarse como uno es. En la práctica significa que la app tiene que
entender la jerga local y las variaciones de cada región, y no solo las palabras. Si alguien dice
que no hay que "dar papaya", lo que debe llegar al otro lado es la idea (no te expongas, no te
descuides) dicha como la diría un neoyorquino, no una frase sobre fruta.

## Objetivos del producto

Estos cuatro objetivos los sacamos del Mapa de Impacto (`requerimientos/mapa_impacto.md`). Los ordenamos igual que
allí, por valor: primero traducir, porque sin eso lo demás no tiene sentido.

1. Traducción contextual en tiempo real, con claridad del contexto y del lenguaje geográficamente.
2. Traducción que preserva tono, estilo, intención y modismos del hablante original, para evitar traducciones planas o literales.
3. Historial y gestión de conversaciones traducidas, reutilizable como recurso de aprendizaje.
4. Un modelo de IA que evoluciona con el tiempo: nuevos idiomas, acentos y capacidades, sin sacrificar calidad ni naturalidad.

## Alcance del MVP

La visión usa palabras como "tiempo real", "acentos" o "emociones" que se prestan para prometer
más de lo que el MVP hace. Esta sección la agregamos para no prometer de más: dice qué significa
cada una hoy.

- **Tiempo real** significa traducción **por turno**: cada mensaje se traduce y se entrega en pocos segundos (3 segundos o menos por mensaje de texto y 5 segundos o menos por mensaje de voz, DRV-01 en `arquitectura/drivers.md`). No es traducción simultánea mientras la persona habla.
- **Regiones:** el MVP cubre un solo par, el español de Antioquia (Colombia) y el inglés de New York (Estados Unidos). Hasta noviembre de 2026 la región de inglés era Miami; la cambiamos a New York el 05/11/2026.
- **Acentos y variaciones regionales:** la región de origen se reconoce por el **vocabulario** (por ejemplo "parce", "chimba" o "dar papaya" en Antioquia) y el motor adapta los modismos a la región de destino. El analizador también reconoce palabras de otras regiones (como "wey" o "che"), pero esas regiones no están en el catálogo del MVP. Reconocer el acento por el **sonido** de la voz queda para después.
- **Emociones y tono:** se estima el tono del mensaje (neutral, amigable, alegre, preocupado, enojado, formal) a partir de las palabras y, en los mensajes hablados, de la voz (volumen, variación y velocidad). La traducción conserva ese tono y la voz de salida lo replica.
- **Voz:** la app graba el mensaje y el servidor lo transcribe con Whisper. La traducción se escucha con una voz de ElevenLabs con emoción y acento regional, con voz de hombre o de mujer según quien habló (ADR-019). Si ElevenLabs no está disponible se usa Azure Speech u OpenAI y, en último caso, la voz del celular.
- **Idiomas:** español e inglés son los únicos cargados hoy. La administración permite agregar otros (por ejemplo francés o portugués) sin tocar código, y esa es la parte evolutiva de la visión, pero no están creados.
- **Motor de IA:** la traducción la hace **Claude Sonnet**, servido por Google Vertex AI y llamado desde el **servidor** de TalkLate (no desde el celular). Al principio la idea era Qwen local con Claude de respaldo (ADR-004); el 12/11/2026 invertimos ese orden (ADR-020). Si Claude falla, un motor de reglas responde solo cuando el mensaje tiene modismos que conoce, y si no, devuelve un error en vez de una traducción palabra por palabra. Qwen local (Ollama) sigue en el código como adaptador alternativo, pero no se usa.

## Objetivo medible

El "Why" SMART está en `requerimientos/mapa_impacto.md`: al cierre de la liberación 3 (08/01/2027), 10 personas de prueba sostienen conversaciones de 10 mensajes o más con alguien que habla otro idioma, con menos del 20 % de traducciones reportadas como malas y 3 segundos o menos por traducción.

Todavía no lo hemos medido con el motor de producción. La única línea base que tenemos (14 de 15
modismos) es del motor de reglas, y no cuenta como evidencia de que la idea funcione.

## Riesgos y preguntas abiertas

Algunos de estos riesgos vienen de agosto, cuando definimos la visión, y otros aparecieron al
construir.

- La necesidad no es solo comunicarse: es comunicarse de forma auténtica y no solo formal. El producto se mide por esa diferencia (tono, emoción y modismos), no por la traducción literal. Si no logramos mostrar esa diferencia, TalkLate es un traductor más.
- La lista de competidores no es exhaustiva y el mercado de traducción con IA cambia rápido (Meta Seamless, DeepL, TimeKettle, Semihuman AI). La diferenciación se sostiene en la adaptación cultural por región.
- El foco inicial en una región de cada idioma implica que el MVP no cubre todos los idiomas ni todas las variantes regionales desde el primer día; la expansión es evolutiva, no un compromiso del lanzamiento.
- El glosario cultural (196 entradas) y el dataset de transcreación Paisa / New York (1500 pares) no han sido validados por hablantes nativos. Mientras eso no pase, la calidad cultural es una hipótesis.
- Con Claude en Vertex y ElevenLabs, el texto de los mensajes sale a terceros (Google Cloud y ElevenLabs) y cada traducción tiene costo. Está declarado en la política de datos, pero cambia lo que habíamos planteado al inicio con Qwen local.

## Stakeholders

- **Equipo de desarrollo:** Julian David Diaz Medina, Diego Alejandro Franco Atehortua.
- **Director del trabajo de grado (mentor):** Wider Farid Sanchez Garzon.
