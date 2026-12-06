// Todavia no hay servicio de correo. En modo "consola" el codigo se devuelve en la respuesta
// para poder probar; no se escribe en el log.
const { ErrorNegocio } = require('../../dominio/errores');
const log = require('../../compartido/log');

function crearNotificadorConsola({ modo = 'consola', produccion = false } = {}) {
  return {
    async enviarCodigoRecuperacion(usuarioId) {
      if (String(modo).toLowerCase() === 'consola' && !produccion) {
        log.info('codigo_recuperacion_generado', { usuario_id: usuarioId, modo: 'consola' });
        return { devolverCodigo: true };
      }
      // Usuario-RN-7
      log.error('codigo_recuperacion_sin_servicio', { usuario_id: usuarioId });
      throw new ErrorNegocio(502, 'Ocurrio un error al enviar el codigo. Por favor intenta nuevamente mas tarde.');
    },
  };
}

module.exports = { crearNotificadorConsola };
