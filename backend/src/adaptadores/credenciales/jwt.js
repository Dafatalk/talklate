// Token de acceso firmado con JWT (HS256).
const jwt = require('jsonwebtoken');

function crearFirmadorJwt({ secreto }) {
  if (!secreto) throw new Error('El firmador de tokens necesita un secreto');
  return {
    firmar: (datos, duracionSeg) => jwt.sign(datos, secreto, { expiresIn: duracionSeg, algorithm: 'HS256' }),
    verificar: (token) => jwt.verify(token, secreto, { algorithms: ['HS256'] }),
  };
}

module.exports = { crearFirmadorJwt };
