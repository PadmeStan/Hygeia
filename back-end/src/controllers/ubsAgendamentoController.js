const ConsultaModel = require('../models/consultaModel');

// "pedido_cancelamento" NÃO está aqui de propósito: só o paciente gera esse status.
const STATUS_VALIDOS = ['em_processo', 'agendada', 'cancelada'];

const ubsId = (req) => req.session.funcionario.ubsId;

class UbsAgendamentoController {

  // GET /api/ubs/agendamentos
  static async listar(req, res) {
    try {
      const consultas = await ConsultaModel.porUbs(ubsId(req));
      return res.status(200).json(consultas);
    } catch (err) {
      console.error('[ubs/agendamentos/listar]', err);
      return res.status(500).json({ erro: 'Erro ao buscar agendamentos.' });
    }
  }

  // GET /api/ubs/agendamentos/profissionais
  static async profissionais(req, res) {
    try {
      const lista = await ConsultaModel.profissionaisDaUbs(ubsId(req));
      return res.status(200).json(lista);
    } catch (err) {
      console.error('[ubs/agendamentos/profissionais]', err);
      return res.status(500).json({ erro: 'Erro ao buscar profissionais.' });
    }
  }

  // POST /api/ubs/agendamentos  { cpf, profissional_id, data (AAAA-MM-DD), hora (HH:MM) }
  static async criar(req, res) {
    try {
      const { cpf, profissional_id, data, hora } = req.body || {};

      if (!cpf || !profissional_id || !/^\d{4}-\d{2}-\d{2}$/.test(data || '') || !/^\d{2}:\d{2}$/.test(hora || '')) {
        return res.status(400).json({ erro: 'Preencha CPF, profissional, data e horário.' });
      }

      const novo = await ConsultaModel.criarPelaUbs({
        ubsId: ubsId(req),
        cpf,
        profissionalId: Number(profissional_id),
        data,
        hora,
      });

      return res.status(201).json({ sucesso: true, ...novo });

    } catch (err) {
      if (err.message === 'PACIENTE_NAO_ENCONTRADO') {
        return res.status(404).json({ erro: 'Nenhum paciente cadastrado com esse CPF.' });
      }
      if (err.message === 'PROFISSIONAL_INVALIDO') {
        return res.status(400).json({ erro: 'Profissional inválido para esta UBS.' });
      }
      if (err.message === 'HORARIO_INDISPONIVEL') {
        return res.status(409).json({ erro: 'Já existe consulta dessa especialidade nesse horário.' });
      }
      console.error('[ubs/agendamentos/criar]', err);
      return res.status(500).json({ erro: 'Erro ao criar agendamento.' });
    }
  }

  // PATCH /api/ubs/agendamentos/:id  { status?, profissional_id? }
  static async atualizar(req, res) {
    try {
      const id = Number(req.params.id);
      const { status, profissional_id } = req.body || {};

      if (!Number.isInteger(id)) {
        return res.status(400).json({ erro: 'ID inválido.' });
      }

      if (status !== undefined && !STATUS_VALIDOS.includes(status)) {
        return res.status(400).json({ erro: 'Status inválido.' });
      }

      const afetados = await ConsultaModel.atualizarPelaUbs(id, ubsId(req), {
        status,
        profissionalId: profissional_id === undefined
          ? undefined
          : (profissional_id ? Number(profissional_id) : null),
      });

      if (!afetados) {
        return res.status(404).json({ erro: 'Consulta não encontrada.' });
      }

      return res.status(200).json({ sucesso: true });

    } catch (err) {
      if (err.message === 'PROFISSIONAL_INVALIDO') {
        return res.status(400).json({ erro: 'Profissional inválido para esta UBS.' });
      }
      console.error('[ubs/agendamentos/atualizar]', err);
      return res.status(500).json({ erro: 'Erro ao atualizar consulta.' });
    }
  }
}

module.exports = UbsAgendamentoController;