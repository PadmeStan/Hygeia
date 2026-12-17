const express = require('express');
const router = express.Router();

const UbsAgendamentoController = require('../controllers/ubsAgendamentoController');
const { funcionarioRequired } = require('../middlewares/funcionarioMiddleware');

router.use(funcionarioRequired);

router.get('/',               UbsAgendamentoController.listar);
router.get('/profissionais',  UbsAgendamentoController.profissionais);
router.post('/',              UbsAgendamentoController.criar);
router.patch('/:id',          UbsAgendamentoController.atualizar);

module.exports = router;