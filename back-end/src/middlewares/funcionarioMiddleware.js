function funcionarioRequired(req, res, next) {
  if (!req.session || !req.session.funcionario) {
    return res.status(401).json({
      erro: 'Não autorizado. Faça login.'
    });
  }

  next();
}

module.exports = { funcionarioRequired };