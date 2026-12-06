# Dataset de transcreacion Paisa / New York

Aqui estan 1500 pares de frases entre el espanol de Antioquia y el ingles de New York, escritos como los diria
alguien de cada lugar y no como una traduccion literal. Los armamos con ayuda de Claude Code (el commit que agrego
la carpeta, del 12/11/2026, lo firma Claude) y todavia **no los ha revisado ningun hablante nativo**, igual que el
glosario cultural del backend. Mientras eso no pase, no los tomamos como evidencia de calidad.

## Que hay en la carpeta

- `transcreacion_paisa_nyc.jsonl`: 1500 muestras (750 de Paisa a NYC y 750 de NYC a Paisa), en formato de chat con un
  mensaje `system` fijo.
- `fuentes/*.txt`: los pares fuente, uno por linea con el formato `texto_es ||| texto_en`, agrupados por tema
  (fiesta, comida, dinero, trabajo, etc.). Son la fuente de verdad: si hay que corregir un par, se corrige aqui y se
  vuelve a generar el JSONL.
- `construir_dataset.py`: valida las fuentes y genera el JSONL (semilla fija 42, asi el orden y la direccion de cada
  par salen iguales en cada corrida).

## Uso

```bash
python3 datasets/construir_dataset.py --lint   # solo valida
python3 datasets/construir_dataset.py          # valida y escribe el JSONL
```

## Reglas que valida el script

La idea de estas reglas es que no se cuelen palabras de otras regiones. Las listas de abajo tienen, por ejemplo,
palabras de Mexico, de Espana o de Venezuela en el espanol, y del ingles britanico o del sur de Estados Unidos en el
ingles.

- Sin lexico prohibido en espanol (guey, chido, cabron, chevere, tio, chaval, vaina, pana, parceiro, etc.).
- Sin lexico prohibido en ingles (hella, innit, bruv, howdy, wassup, dawg, finna, y'all, etc.).
- El ingles no lleva los signos de apertura de pregunta ni de exclamacion; el espanol si, y bien pareados.
- Sin duplicados en ningun lado del par, y cada columna en el idioma correcto.

## Notas

- En las fuentes hay 26 pares de mas; el script toma 1500 despues de mezclar.
