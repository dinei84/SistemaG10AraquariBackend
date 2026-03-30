const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const { ROLES } = require('../services/userRoleService');

// Todas as rotas de usuário requerem autenticação
router.use(authMiddleware);

// Rota para obter dados do usuário atual
router.get('/me', authorize(ROLES.ADMIN, ROLES.USER, ROLES.VISITOR), userController.getCurrentUser);

// Rota para atualizar dados do usuário
router.put('/me', authorize(ROLES.ADMIN, ROLES.USER), userController.updateUser);

// Rotas administrativas de perfis de acesso
router.get('/', authorize(ROLES.ADMIN), userController.listUsers);
router.patch('/:uid/role', authorize(ROLES.ADMIN), userController.updateUserRole);

module.exports = router;
