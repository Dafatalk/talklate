// Contratos que la aplicacion espera de los adaptadores. composicion.js revisa al arrancar
// que cada adaptador tenga los metodos listados aca.

/**
 * @typedef {object} MotorTraduccion
 * @property {string} nombre 'qwen', 'claude' o 'local'
 * @property {() => string} etiqueta lo que se guarda en el mensaje, ej. 'qwen:qwen2.5:7b'
 * @property {() => boolean} disponible
 * @property {(origen: string, destino: string) => boolean} soportaPar
 * @property {(entrada: object) => Promise<{traduccion: string, nota: string|null, aproximada: boolean, tono?: string|null, regionOrigen?: string|null}>} traducir
 */
const MOTOR_TRADUCCION = ['nombre', 'etiqueta', 'disponible', 'soportaPar', 'traducir'];

// Lo implementan persistencia/surreal y persistencia/sqlite.
const REPOSITORIO = {
  usuarios: ['crear', 'porCorreo', 'porId', 'paraSesion', 'existeCorreo', 'actualizarPassword', 'contarAdmins', 'eliminar'],
  tokens: ['crear', 'porHash', 'consumir', 'revocarHash', 'revocarDeUsuario'],
  sesiones: ['agregar', 'tiene', 'limpiarExpiradas'],
  recuperaciones: ['invalidarDeUsuario', 'crear', 'ultimaVigente', 'marcarUsada'],
  catalogo: ['obtener', 'lenguajePorId', 'lenguajePorCodigoActivo', 'existeLenguaje', 'crearLenguaje', 'existeLenguajeNombreOCodigo',
    'existeOtroLenguajeConNombre', 'renombrarLenguaje', 'activarLenguaje', 'addRegionLenguaje', 'setRegionesLenguaje',
    'regionValidaParaLenguaje', 'regionPorId', 'existeRegion', 'crearRegion', 'existeRegionEnPais', 'paisPorNombre',
    'existePaisCodigo', 'crearPais', 'entonacionesActivas', 'canalPorNombre', 'regionIdPorNombrePaisLenguaje'],
  conversaciones: ['crearConfigurada', 'porId', 'delUsuario', 'listarDeUsuario', 'renombrar', 'eliminar', 'lpcDe', 'contarLpc', 'crearLpc'],
  mensajes: ['deConversacion', 'ultimo', 'contar', 'crear'],
  reportes: ['mensajeDestinoPropio', 'existe', 'crear', 'listar', 'porId', 'actualizar'],
  problemas: ['crear', 'listar', 'porId', 'actualizar'],
};

// enviarCodigoRecuperacion(usuarioId, codigo) -> { devolverCodigo }
const NOTIFICADOR = ['enviarCodigoRecuperacion'];

// Cifrado en reposo del texto de los mensajes.
const CIFRADOR = ['cifrar', 'descifrar'];

// transcribir({ audio, tipo, idioma? }) -> { texto }
const TRANSCRIPTOR = ['disponible', 'transcribir'];

// sintetizar({ texto, idioma, pais, tono, ritmo }) -> { audio, tipo, voz }
const SINTETIZADOR = ['nombre', 'disponible', 'sintetizar'];

// Estima el genero por el tono de la voz para elegir la voz de salida.
// detectar({ audio }) -> { genero: 'hombre'|'mujer'|null, f0 }
const DETECTOR_GENERO = ['disponible', 'detectar'];

// hashear(valor, costo?) -> hash, comparar(valor, hash) -> boolean
const HASHEADOR = ['hashear', 'comparar'];

// firmar(datos, duracionSeg) -> token, verificar(token) -> datos (lanza si es invalido o vencio)
const FIRMADOR_TOKENS = ['firmar', 'verificar'];

// Mejor fallar al arrancar que a mitad de una peticion.
function asegurarPuerto(nombre, objeto, metodos) {
  const faltan = metodos.filter((m) => !objeto || (typeof objeto[m] !== 'function' && !(m === 'nombre' && typeof objeto[m] === 'string')));
  if (faltan.length) throw new Error(`El adaptador de ${nombre} no cumple el puerto: falta ${faltan.join(', ')}`);
  return objeto;
}

function asegurarRepositorio(repo) {
  for (const [parte, metodos] of Object.entries(REPOSITORIO)) asegurarPuerto(`repositorio.${parte}`, repo && repo[parte], metodos);
  return repo;
}

module.exports = { MOTOR_TRADUCCION, REPOSITORIO, NOTIFICADOR, CIFRADOR, TRANSCRIPTOR, SINTETIZADOR, DETECTOR_GENERO, HASHEADOR, FIRMADOR_TOKENS, asegurarPuerto, asegurarRepositorio };
