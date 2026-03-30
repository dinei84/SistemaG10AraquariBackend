const express = require('express');
const router = express.Router();
const dataController = require('../controllers/dataController');
const authMiddleware = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const { ROLES } = require('../services/userRoleService');

router.use(authMiddleware);

router.get('/:collection', authorize(ROLES.ADMIN, ROLES.USER, ROLES.VISITOR), dataController.getAllDocuments);
router.get('/:collection/:id', authorize(ROLES.ADMIN, ROLES.USER, ROLES.VISITOR), dataController.getDocument);
router.post('/:collection', authorize(ROLES.ADMIN, ROLES.USER), dataController.createDocument);
router.put('/:collection/:id', authorize(ROLES.ADMIN, ROLES.USER), dataController.updateDocument);
router.delete('/:collection/:id', authorize(ROLES.ADMIN), dataController.deleteDocument);

module.exports = router;
