// Hash de contrasenas y codigos de recuperacion con bcrypt.
const bcrypt = require('bcryptjs');

function crearHasheadorBcrypt() {
  return {
    hashear: (valor, costo = 10) => bcrypt.hashSync(String(valor), costo),
    comparar: (valor, hash) => typeof valor === 'string' && typeof hash === 'string' && bcrypt.compareSync(valor, hash),
  };
}

module.exports = { crearHasheadorBcrypt };
