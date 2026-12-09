# Dataset de transcreación Paisa / New York

Aquí están 1500 pares de frases entre el español de Antioquia y el inglés de New York, escritos como los diría
alguien de cada lugar y no como una traducción literal. Los armamos con ayuda de Claude Code (el commit que agregó
la carpeta, del 12/11/2026, lo firma Claude) y todavía **no los ha revisado ningún hablante nativo**, igual que el
glosario cultural del backend. Mientras eso no pase, no los tomamos como evidencia de calidad.

## Qué hay en la carpeta

- `transcreacion_paisa_nyc.jsonl`: 1500 muestras (750 de Paisa a NYC y 750 de NYC a Paisa), en formato de chat con un
  mensaje `system` fijo.
- `fuentes/*.txt`: los pares fuente, uno por línea con el formato `texto_es ||| texto_en`, agrupados por tema
  (fiesta, comida, dinero, trabajo, etc.). Son la fuente de verdad: si hay que corregir un par, se corrige aquí y se
  vuelve a generar el JSONL.
- `construir_dataset.py`: valida las fuentes y genera el JSONL (semilla fija 42, así el orden y la dirección de cada
  par salen iguales en cada corrida).

## Uso

```bash
python3 datasets/construir_dataset.py --lint   # solo valida
python3 datasets/construir_dataset.py          # valida y escribe el JSONL
```

## Reglas que valida el script

La idea de estas reglas es que no se cuelen palabras de otras regiones. Las listas de abajo tienen, por ejemplo,
palabras de México, de España o de Venezuela en el español, y del inglés británico o del sur de Estados Unidos en el
inglés.

- Sin léxico prohibido en español (guey, chido, cabrón, chevere, tío, chaval, vaina, pana, parceiro, etc.).
- Sin léxico prohibido en inglés (hella, innit, bruv, howdy, wassup, dawg, finna, y'all, etc.).
- El inglés no lleva los signos de apertura de pregunta ni de exclamación; el español sí, y bien pareados.
- Sin duplicados en ningún lado del par, y cada columna en el idioma correcto.

## Notas

- En las fuentes hay 26 pares de más; el script toma 1500 después de mezclar.
