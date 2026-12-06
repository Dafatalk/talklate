// Busca en glosario.json los modismos que aparecen en el mensaje para que prompt.js se los pase
// al modelo como pista. Si el archivo no esta, se traduce igual sin pistas.
// Las entradas tienen native_validated: false hasta que las revise un hablante nativo.
const fs = require('node:fs');
const path = require('node:path');

let GLOSARIO = [];
try {
  GLOSARIO = JSON.parse(fs.readFileSync(path.join(__dirname, 'glosario.json'), 'utf8'));
} catch {
  GLOSARIO = [];
}

function localeDe(codigo) {
  if (codigo === 'es') return 'es-CO';
  if (codigo === 'en') return 'en-US';
  return null;
}

// \p{M} son las marcas combinantes que quedan sueltas despues de NFD.
function normalizar(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

// Un termino puede traer variantes separadas por "/" (ej. "parce / parcero") y aclaraciones entre
// parentesis que no son parte de la palabra buscada. Se descartan variantes de menos de 2 letras.
function variantesDe(term) {
  return String(term)
    .split('/')
    .map((v) => v.replace(/\(.*?\)/g, '').trim())
    .filter((v) => v.length >= 2);
}

function escaparRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Primero las expresiones mas largas, que son mas especificas, y con tope para no inflar el prompt.
function buscarTerminos(texto, localeOrigen, { limite = 15 } = {}) {
  if (!localeOrigen || !texto) return [];
  const t = normalizar(texto);
  const encontrados = [];
  for (const e of GLOSARIO) {
    if (e.locale !== localeOrigen) continue;
    const coincidencia = variantesDe(e.term).find((v) => {
      const n = escaparRegex(normalizar(v));
      // (s|es)? cubre plurales (pola -> polas) pero no conjugaciones (camellar -> camellando).
      return new RegExp(`(^|[^\\p{L}])${n}(s|es)?([^\\p{L}]|$)`, 'u').test(t);
    });
    if (coincidencia) encontrados.push({ ...e, coincidencia });
  }
  encontrados.sort((a, b) => b.coincidencia.length - a.coincidencia.length);
  return encontrados.slice(0, limite);
}

module.exports = { buscarTerminos, localeDe, GLOSARIO };
