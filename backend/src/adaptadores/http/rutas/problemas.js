const express = require('express');
const { requerirSesion, requerirAdmin, ruta } = require('../sesion');
const { paginar } = require('../../../aplicacion/paginacion');
const { crearLimite, porUsuario } = require('../limites');

module.exports = function rutasProblemas({ problemas, sesiones }) {
  const r = express.Router();
  r.use(['/problemas', '/admin'], requerirSesion(sesiones));

  // Para que no llenen la base de reportes
  const limite = crearLimite({ maximo: Number(process.env.LIMITE_PROBLEMAS_POR_HORA) || 10, ventanaMs: 60 * 60 * 1000, clave: porUsuario, mensaje: 'Enviaste muchos reportes. Intenta de nuevo mas tarde.' });

  r.post('/problemas', limite, ruta(async (req, res) => {
    const p = await problemas.reportar(req.usuario, req.body || {});
    res.status(201).json(p);
  }));

  const admin = express.Router();
  admin.use(requerirAdmin);

  admin.get('/problemas', ruta(async (req, res) => {
    res.json(paginar(await problemas.listar(req.usuario, req.query.estado), req.query));
  }));

  admin.patch('/problemas/:id', ruta(async (req, res) => {
    res.json(await problemas.actualizar(req.usuario, req.params.id, req.body || {}));
  }));

  r.use('/admin', admin);
  return r;
};
