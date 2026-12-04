// Token de acceso corto (JWT) y token de refresco largo que cambia en cada uso.
const crypto = require('node:crypto');
const { noAutorizado } = require('../dominio/errores');

const hash = (t) => crypto.createHash('sha256').update(t).digest('hex');
const EXPIRADA = 'La sesion ya ha expirado. Inicia sesion de nuevo.';
const NO_VALIDA = 'La sesion ya ha expirado o no es valida.';

function crearServicioSesiones({ repo, firmador, duracionAccesoSeg = 15 * 60, duracionRefrescoMs = 30 * 24 * 60 * 60 * 1000 }) {
  if (!firmador) throw new Error('El servicio de sesiones necesita un firmador de tokens');

  const firmarAcceso = (usuario) => firmador.firmar({ sub: usuario.id, rol: usuario.rol, jti: crypto.randomUUID() }, duracionAccesoSeg);

  // El de refresco solo se guarda como hash.
  async function emitir(usuario) {
    const refresco = crypto.randomBytes(48).toString('base64url');
    await repo.tokens.crear({ id: crypto.randomUUID(), usuario_id: usuario.id, hash: hash(refresco), expira: Date.now() + duracionRefrescoMs });
    return { token: firmarAcceso(usuario), token_refresco: refresco, expira_en: duracionAccesoSeg };
  }

  // consumir() revoca y lee en un solo paso, asi un mismo token no sirve para dos sesiones.
  async function refrescar(refresco) {
    const fila = typeof refresco === 'string' ? await repo.tokens.consumir(hash(refresco), Date.now()) : null;
    if (!fila) throw noAutorizado(EXPIRADA);
    const usuario = await repo.usuarios.porId(fila.usuario_id);
    if (!usuario) throw noAutorizado(EXPIRADA);
    return { usuario, sesion: await emitir(usuario) };
  }

  async function revocarRefresco(refresco) {
    if (typeof refresco === 'string') await repo.tokens.revocarHash(hash(refresco));
  }

  // Ademas de la firma revisa que no este revocado y que el usuario siga existiendo
  async function verificarAcceso(token) {
    if (!token) throw noAutorizado();
    let datos;
    try {
      datos = firmador.verificar(token);
    } catch {
      throw noAutorizado(NO_VALIDA);
    }
    if (await repo.sesiones.tiene(datos.jti)) throw noAutorizado(NO_VALIDA);
    const usuario = await repo.usuarios.paraSesion(datos.sub);
    if (!usuario) throw noAutorizado(NO_VALIDA);
    return { usuario, sesion: { jti: datos.jti, exp: datos.exp } };
  }

  // Aprovecha para limpiar los revocados que ya vencieron
  async function revocarAcceso(sesion) {
    await repo.sesiones.agregar(sesion.jti, sesion.exp);
    await repo.sesiones.limpiarExpiradas(Math.floor(Date.now() / 1000));
  }

  return { emitir, refrescar, revocarRefresco, verificarAcceso, revocarAcceso };
}

module.exports = { crearServicioSesiones };
