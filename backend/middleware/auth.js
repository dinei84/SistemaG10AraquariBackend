const admin = require('../config/firebase-admin');
const { getUserRole } = require('../services/userRoleService');

/**
 * Middleware para verificar se o usuario esta autenticado
 * Verifica o token JWT do Firebase no cabecalho Authorization
 */
const authMiddleware = async (req, res, next) => {
  try {
    // Verifica se o Firebase Admin esta inicializado
    if (!admin.isInitialized) {
      console.warn('Firebase Admin nao inicializado. Permitindo acesso sem autenticacao.');
      const role = await getUserRole('dev-user');

      req.user = {
        uid: 'dev-user',
        email: 'dev@example.com',
        name: 'Desenvolvedor',
        role
      };

      return next();
    }

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Nao autorizado: token nao fornecido' });
    }

    const token = authHeader.split('Bearer ')[1];

    try {
      const decodedToken = await admin.auth().verifyIdToken(token);
      const role = await getUserRole(decodedToken.uid, decodedToken.role);

      req.user = {
        ...decodedToken,
        role
      };

      return next();
    } catch (error) {
      console.error('Erro ao verificar token:', error);
      return res.status(401).json({ message: 'Nao autorizado: token invalido' });
    }
  } catch (error) {
    console.error('Erro no middleware de autenticacao:', error);
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
};

module.exports = authMiddleware;
