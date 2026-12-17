const express = require('express');
const router = express.Router();

const FuncionarioAuthController = require('../controllers/funcionarioAuthController');
const { funcionarioRequired } = require('../middlewares/funcionarioMiddleware');

router.post('/login',  FuncionarioAuthController.login);
router.post('/logout', FuncionarioAuthController.logout);
router.get('/me',      funcionarioRequired, FuncionarioAuthController.me);

module.exports = router;