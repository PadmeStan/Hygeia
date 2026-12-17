const db = require('../config/db');

function gerarCodigo() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

class ConsultaModel {

  // ======================= PACIENTE =======================

  // Lista UBS que atendem uma especialidade
  static async ubsPorEspecialidade(especialidadeId) {
    const [rows] = await db.execute(
      `SELECT u.id, u.nome, u.endereco, u.funcionamento, u.latitude, u.longitude
       FROM ubs u
       INNER JOIN ubs_especialidades ue ON ue.ubs_id = u.id
       WHERE ue.especialidade_id = ?
       ORDER BY u.nome`,
      [especialidadeId]
    );
    return rows;
  }

  // Horários disponíveis de uma UBS/especialidade em uma data
  static async horariosDisponiveis(ubsId, especialidadeId, data) {
    const horariosPadrao = ['07:00','08:00','09:00','10:00','11:00','13:00','14:00','15:00','16:00'];

    const [ocupados] = await db.execute(
      `SELECT hora FROM consultas
       WHERE ubs_id = ? AND especialidade_id = ? AND data = ? AND status != 'cancelada'`,
      [ubsId, especialidadeId, data]
    );

    const horasOcupadas = ocupados.map(r => String(r.hora).substring(0, 5));
    return horariosPadrao.filter(h => !horasOcupadas.includes(h));
  }

  // Cria um agendamento feito pelo paciente (entra como "em_processo")
  static async criar({ usuarioId, membroId, ubsId, especialidadeId, data, hora }) {
    const [conflito] = await db.execute(
      `SELECT id FROM consultas
       WHERE ubs_id = ? AND especialidade_id = ? AND data = ? AND hora = ? AND status != 'cancelada'`,
      [ubsId, especialidadeId, data, hora]
    );

    if (conflito.length > 0) {
      throw new Error('HORARIO_INDISPONIVEL');
    }

    const [result] = await db.execute(
      `INSERT INTO consultas (usuario_id, membro_id, ubs_id, especialidade_id, data, hora, status, codigo)
       VALUES (?, ?, ?, ?, ?, ?, 'em_processo', ?)`,
      [usuarioId, membroId || null, ubsId, especialidadeId, data, hora, gerarCodigo()]
    );

    return result.insertId;
  }

  // Lista consultas do usuário
  static async porUsuario(usuarioId) {
    const [rows] = await db.execute(
      `SELECT c.id, c.data, c.hora, c.status,
              u.nome AS ubs_nome,
              e.nome AS especialidade_nome,
              m.nome AS membro_nome
       FROM consultas c
       INNER JOIN ubs u            ON u.id = c.ubs_id
       INNER JOIN especialidades e ON e.id = c.especialidade_id
       LEFT  JOIN membros_familia m ON m.id = c.membro_id
       WHERE c.usuario_id = ?
       ORDER BY c.data DESC, c.hora DESC`,
      [usuarioId]
    );
    return rows;
  }

  // Paciente cancela:
  //  - "em_processo"           -> cancela direto
  //  - "agendada"/"confirmada" -> vira "pedido_cancelamento" (a UBS decide)
  // Retorna o novo status, ou null se não for possível cancelar.
  static async cancelar(id, usuarioId) {
    const [rows] = await db.execute(
      'SELECT status FROM consultas WHERE id = ? AND usuario_id = ?',
      [id, usuarioId]
    );
    if (!rows.length) return null;

    let novo = null;
    if (rows[0].status === 'em_processo') novo = 'cancelada';
        else if (rows[0].status === 'agendada') novo = 'pedido_cancelamento';
    if (!novo) return null;

    await db.execute(
      'UPDATE consultas SET status = ? WHERE id = ? AND usuario_id = ?',
      [novo, id, usuarioId]
    );
    return novo;
  }

  // ========================== UBS ==========================

  // Todas as consultas da UBS. Datas já formatadas pelo MySQL (sem problema de fuso).
  // na_semana = 1 quando a consulta cai na semana atual (segunda a domingo).
  static async porUbs(ubsId) {
    const [rows] = await db.execute(
      `SELECT c.id, c.status, c.codigo, c.especialidade_id, c.profissional_id,
              DATE_FORMAT(c.data, '%Y-%m-%d')      AS data_iso,
              DATE_FORMAT(c.data, '%d/%m/%Y')      AS data_br,
              TIME_FORMAT(c.hora, '%H:%i')         AS hora_hm,
              DATE_FORMAT(c.criado_em, '%d/%m/%Y') AS criado_br,
              (YEARWEEK(c.data, 1) = YEARWEEK(CURDATE(), 1)) AS na_semana,
              e.nome  AS especialidade_nome,
              p.nome  AS profissional_nome,
              COALESCE(m.nome, us.nome) AS paciente_nome,
              COALESCE(m.cpf,  us.cpf)  AS paciente_cpf
       FROM consultas c
       INNER JOIN especialidades e  ON e.id  = c.especialidade_id
       INNER JOIN usuarios us       ON us.id = c.usuario_id
       LEFT  JOIN membros_familia m ON m.id  = c.membro_id
       LEFT  JOIN profissionais p   ON p.id  = c.profissional_id
       WHERE c.ubs_id = ?
       ORDER BY c.data, c.hora`,
      [ubsId]
    );
    return rows;
  }

  static async profissionaisDaUbs(ubsId) {
    const [rows] = await db.execute(
      `SELECT p.id, p.nome, p.especialidade_id, e.nome AS especialidade_nome
       FROM profissionais p
       INNER JOIN especialidades e ON e.id = p.especialidade_id
       WHERE p.ubs_id = ? AND p.ativo = 1
       ORDER BY p.nome`,
      [ubsId]
    );
    return rows;
  }

  // Atualiza status e/ou profissional (profissionalId: undefined = não mexe, null = remove)
  static async atualizarPelaUbs(id, ubsId, { status, profissionalId }) {
    const sets = [];
    const params = [];

    if (status !== undefined) {
      sets.push('status = ?');
      params.push(status);
    }

    if (profissionalId !== undefined) {
      if (profissionalId !== null) {
        const [p] = await db.execute(
          'SELECT id FROM profissionais WHERE id = ? AND ubs_id = ? AND ativo = 1',
          [profissionalId, ubsId]
        );
        if (!p.length) throw new Error('PROFISSIONAL_INVALIDO');
      }
      sets.push('profissional_id = ?');
      params.push(profissionalId);
    }

    if (!sets.length) return 0;

    const [r] = await db.execute(
      `UPDATE consultas SET ${sets.join(', ')} WHERE id = ? AND ubs_id = ?`,
      [...params, id, ubsId]
    );
    return r.affectedRows;
  }

  // "Novo agendamento" feito pela recepção: localiza o paciente pelo CPF
  // (titular ou membro da família) e grava como "confirmada".
  static async criarPelaUbs({ ubsId, cpf, profissionalId, data, hora }) {
    const [prof] = await db.execute(
      'SELECT especialidade_id FROM profissionais WHERE id = ? AND ubs_id = ? AND ativo = 1',
      [profissionalId, ubsId]
    );
    if (!prof.length) throw new Error('PROFISSIONAL_INVALIDO');
    const especialidadeId = prof[0].especialidade_id;

    const cpfLimpo = String(cpf || '').replace(/\D/g, '');
    let usuarioId = null;
    let membroId = null;
    let pacienteNome = null;

    const [u] = await db.execute('SELECT id, nome FROM usuarios WHERE cpf = ?', [cpfLimpo]);
    if (u.length) {
      usuarioId = u[0].id;
      pacienteNome = u[0].nome;
    } else {
      const [m] = await db.execute(
        'SELECT id, usuario_id, nome FROM membros_familia WHERE cpf = ?',
        [cpfLimpo]
      );
      if (!m.length) throw new Error('PACIENTE_NAO_ENCONTRADO');
      usuarioId = m[0].usuario_id;
      membroId = m[0].id;
      pacienteNome = m[0].nome;
    }

    const [conflito] = await db.execute(
      `SELECT id FROM consultas
       WHERE ubs_id = ? AND especialidade_id = ? AND data = ? AND hora = ? AND status != 'cancelada'`,
      [ubsId, especialidadeId, data, hora]
    );
    if (conflito.length) throw new Error('HORARIO_INDISPONIVEL');

    const codigo = gerarCodigo();

    const [result] = await db.execute(
      `INSERT INTO consultas
         (usuario_id, membro_id, ubs_id, especialidade_id, profissional_id, data, hora, status, codigo)
              VALUES (?, ?, ?, ?, ?, ?, ?, 'agendada', ?)`,
      [usuarioId, membroId, ubsId, especialidadeId, profissionalId, data, hora, codigo]
    );

    return { id: result.insertId, codigo, pacienteNome };
  }
}

module.exports = ConsultaModel;