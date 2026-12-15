const MembroModel = require('../models/membroModel');

const apenasDigitos = (v) => (v ? String(v).replace(/\D/g, '') : '') || null;

// Valida formato e duplicidade. Retorna { status, erro } ou null se estiver tudo certo.
async function validarDocumentos({ cpf, sus, ignorarId = null }) {
  if (cpf && cpf.length !== 11) return { status: 400, erro: 'CPF deve ter 11 dígitos.' };
  if (sus && sus.length !== 15) return { status: 400, erro: 'Cartão do SUS deve ter 15 dígitos.' };

  const campos = await MembroModel.findDuplicados({ cpf, sus, ignorarId });
  if (campos.length) {
    return {
      status: 409,
      erro: `${campos.join(' e ')} já cadastrado${campos.length > 1 ? 's' : ''} no sistema.`,
    };
  }
  return null;
}

class MembroController {

  static async listar(req, res) {
    try {
      const usuarioId = req.session.usuario.id;
      const membros = await MembroModel.findByUsuario(usuarioId);
      const formatados = membros.map(m => ({
        ...m,
        data_nascimento: m.data_nascimento
          ? new Date(m.data_nascimento).toLocaleDateString('pt-BR', { timeZone: 'UTC' })
          : null,
        cpf: m.cpf ? m.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : null,
        sus: m.sus ? m.sus.replace(/(\d{3})(\d{4})(\d{4})(\d{4})/, '$1 $2 $3 $4') : null,
      }));
      return res.status(200).json(formatados);
    } catch (err) {
      console.error('[membros/listar]', err);
      return res.status(500).json({ erro: 'Erro ao buscar membros.' });
    }
  }

    static async criar(req, res) {
    try {
      const usuarioId = req.session.usuario.id;
      const { nome, data_nascimento, genero, tipo } = req.body;
      if (!nome) return res.status(400).json({ erro: 'O nome e obrigatorio.' });

      const cpf = apenasDigitos(req.body.cpf);
      const sus = apenasDigitos(req.body.sus);

      const problema = await validarDocumentos({ cpf, sus });
      if (problema) return res.status(problema.status).json({ erro: problema.erro });

      const id = await MembroModel.create({ usuarioId, nome, data_nascimento, genero, cpf, sus, tipo });
      return res.status(201).json({ sucesso: true, id });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ erro: 'CPF ou Cartão do SUS já cadastrado no sistema.' });
      }
      console.error('[membros/criar]', err);
      return res.status(500).json({ erro: 'Erro ao adicionar membro.' });
    }
  }

  static async atualizar(req, res) {
    try {
      const usuarioId = req.session.usuario.id;
      const { id } = req.params;
      const { nome, data_nascimento, genero } = req.body;
      if (!nome) return res.status(400).json({ erro: 'O nome e obrigatorio.' });

      const cpf = apenasDigitos(req.body.cpf);
      const sus = apenasDigitos(req.body.sus);

      const problema = await validarDocumentos({ cpf, sus, ignorarId: id });
      if (problema) return res.status(problema.status).json({ erro: problema.erro });

      const afetados = await MembroModel.update(id, usuarioId, { nome, data_nascimento, genero, cpf, sus });
      if (!afetados) return res.status(404).json({ erro: 'Membro nao encontrado.' });
      return res.status(200).json({ sucesso: true });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ erro: 'CPF ou Cartão do SUS já cadastrado no sistema.' });
      }
      console.error('[membros/atualizar]', err);
      return res.status(500).json({ erro: 'Erro ao atualizar membro.' });
    }
  }

  static async excluir(req, res) {
    try {
      const usuarioId = req.session.usuario.id;
      const { id } = req.params;
      const afetados = await MembroModel.delete(id, usuarioId);
      if (!afetados) return res.status(404).json({ erro: 'Membro nao encontrado.' });
      return res.status(200).json({ sucesso: true });
    } catch (err) {
      console.error('[membros/excluir]', err);
      return res.status(500).json({ erro: 'Erro ao excluir membro.' });
    }
  }
}

module.exports = MembroController;
