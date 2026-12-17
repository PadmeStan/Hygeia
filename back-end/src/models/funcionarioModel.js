const db = require('../config/db');

class FuncionarioModel {

  // Busca o login e já traz o nome da UBS cadastrada no sistema
  static async findByMatricula(matricula) {
    const [rows] = await db.execute(
      `SELECT f.id, f.matricula, f.senha, f.ativo, f.ubs_id,
              u.nome AS ubs_nome
       FROM funcionarios f
       INNER JOIN ubs u ON u.id = f.ubs_id
       WHERE f.matricula = ?`,
      [matricula]
    );
    return rows[0] || null;
  }
}

module.exports = FuncionarioModel;