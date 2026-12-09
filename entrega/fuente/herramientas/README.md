# Herramientas para generar los documentos de la entrega

Escribimos los documentos en Markdown porque es lo que podemos versionar y revisar en git, pero la entrega tiene que
ir en Word y PDF. Estos tres scripts hacen esa conversión. Los Word y PDF de `entrega/` salen de los textos de
`entrega/fuente/`, así que cada vez que cambiamos un texto hay que regenerarlos; si no, el Word queda diciendo otra
cosa. Desde esta carpeta:

1. Diagramas a imagen: `curl -o mermaid.min.js https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js` y luego `node render.js` (necesita `playwright-core` y Chromium; la ruta de Chromium va en la variable `CHROME`).
2. Word: `npm install docx@9 marked@12` y luego `node gen.js`. Escribe `entrega/documentos/*.docx` y `entrega/TalkLate_Documento_Completo.docx`.
3. Índice y PDF: `python3 actualizar.py ../../documentos/*.docx ../../TalkLate_Documento_Completo.docx` (necesita LibreOffice con Writer). Llena el índice con los números de página y guarda el `.pdf` al lado de cada `.docx`.
