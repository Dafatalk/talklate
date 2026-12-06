// Prueba los motores en orden y usa el primero que responda. Un motor que falla se salta por
// un rato para no esperar su timeout en cada mensaje.
const { detectarTono, detectarRegionOrigen } = require('../dominio/analisis');
const { combinarTono } = require('../dominio/prosodia');
const { MOTOR_TRADUCCION, asegurarPuerto } = require('../puertos');

function crearServicioTraduccion({ motores, log, esperaTrasFalloMs = 60 * 1000, ahora = Date.now }) {
  if (!Array.isArray(motores) || !motores.length) throw new Error('El servicio de traduccion necesita al menos un motor');
  motores.forEach((m) => asegurarPuerto('motor de traduccion', m, MOTOR_TRADUCCION));
  const caidos = new Map(); // nombre del motor -> hasta cuando no se intenta

  const activos = () => motores.filter((m) => m.disponible());
  const cadena = () => activos().map((m) => m.nombre);

  const soportaPar = (origen, destino) => origen !== destino && activos().some((m) => m.soportaPar(origen, destino));

  // entrada: { texto, origen, destino, regionDestino?, tonos, prosodia? }. prosodia solo viene en mensajes de voz.
  async function traducir(entrada) {
    const tonoLocal = combinarTono(detectarTono(entrada.texto), entrada.prosodia);
    const regionLocal = detectarRegionOrigen(entrada.texto);
    const conRegion = { ...entrada, regionOrigen: regionLocal ? regionLocal.region : null };
    const par = `${entrada.origen.codigo}>${entrada.destino.codigo}`;
    const errores = [];

    for (const motor of activos()) {
      if (!motor.soportaPar(entrada.origen.codigo, entrada.destino.codigo)) continue;
      if ((caidos.get(motor.nombre) || 0) > ahora()) continue;
      try {
        const r = await motor.traducir(conRegion);
        caidos.delete(motor.nombre);
        return {
          traduccion: r.traduccion,
          nota: r.nota || null,
          aproximada: !!r.aproximada,
          tono: r.tono || tonoLocal,
          genero: r.genero || null, // lo deduce el modelo; sirve para elegir la voz
          regionOrigen: r.regionOrigen || conRegion.regionOrigen,
          motor: motor.etiqueta(),
        };
      } catch (e) {
        caidos.set(motor.nombre, ahora() + esperaTrasFalloMs);
        errores.push(`${motor.nombre}: ${e.message}`);
        log.advertencia('motor_no_respondio', { motor: motor.nombre, detalle: e.message });
      }
    }
    throw new Error(`Ningun motor pudo traducir ${par}. ${errores.join(' | ')}`);
  }

  return { traducir, soportaPar, cadena, modo: () => cadena()[0], reiniciarEstado: () => caidos.clear() };
}

module.exports = { crearServicioTraduccion };
