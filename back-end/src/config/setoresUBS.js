// Página para onde todos os funcionários vão depois do login.
// Para separar por setor depois, troque PAGINA_DESTINO pelo arquivo desejado em cada linha.
const PAGINA_DESTINO = '/html/agendamentos.html';

const SETORES = {
  // Setores individuais
  REC: { nome: 'Recepção',     paginaDestino: PAGINA_DESTINO, tipo: 'setor' },
  TRI: { nome: 'Triagem',      paginaDestino: PAGINA_DESTINO, tipo: 'setor' },
  ENF: { nome: 'Enfermagem',   paginaDestino: PAGINA_DESTINO, tipo: 'setor' },
  VAC: { nome: 'Vacinação',    paginaDestino: PAGINA_DESTINO, tipo: 'setor' },
  CUR: { nome: 'Curativos',    paginaDestino: PAGINA_DESTINO, tipo: 'setor' },
  MED: { nome: 'Medicamentos', paginaDestino: PAGINA_DESTINO, tipo: 'setor' },

  // Especialistas
  CLI: { nome: 'Clínico Geral',  paginaDestino: PAGINA_DESTINO, tipo: 'especialista' },
  DEN: { nome: 'Dentista',       paginaDestino: PAGINA_DESTINO, tipo: 'especialista' },
  NUT: { nome: 'Nutricionista',  paginaDestino: PAGINA_DESTINO, tipo: 'especialista' },
  ORT: { nome: 'Ortopedista',    paginaDestino: PAGINA_DESTINO, tipo: 'especialista' },
  GIN: { nome: 'Ginecologista',  paginaDestino: PAGINA_DESTINO, tipo: 'especialista' },
  OBS: { nome: 'Obstetra',       paginaDestino: PAGINA_DESTINO, tipo: 'especialista' },
  DER: { nome: 'Dermatologista', paginaDestino: PAGINA_DESTINO, tipo: 'especialista' },
  PED: { nome: 'Pediatra',       paginaDestino: PAGINA_DESTINO, tipo: 'especialista' },
  GER: { nome: 'Geriatra',       paginaDestino: PAGINA_DESTINO, tipo: 'especialista' },
  URO: { nome: 'Urologista',     paginaDestino: PAGINA_DESTINO, tipo: 'especialista' },
  PNE: { nome: 'Pneumologista',  paginaDestino: PAGINA_DESTINO, tipo: 'especialista' },
  OTO: { nome: 'Otorrino',       paginaDestino: PAGINA_DESTINO, tipo: 'especialista' },
  PSC: { nome: 'Psicólogo',      paginaDestino: PAGINA_DESTINO, tipo: 'especialista' },
  PSQ: { nome: 'Psiquiatra',     paginaDestino: PAGINA_DESTINO, tipo: 'especialista' },
};

module.exports = { SETORES };