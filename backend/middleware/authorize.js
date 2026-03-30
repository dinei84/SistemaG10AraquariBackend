const { normalizeRole } = require('../services/userRoleService');

function authorize(...allowedRoles) {
  const normalizedAllowedRoles = allowedRoles.map(normalizeRole);

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Nao autorizado: usuario nao autenticado' });
    }

    const userRole = normalizeRole(req.user.role);

    if (!normalizedAllowedRoles.includes(userRole)) {
      return res.status(403).json({
        message: 'Acesso negado para este perfil',
        requiredRoles: normalizedAllowedRoles,
        currentRole: userRole
      });
    }

    return next();
  };
}

module.exports = authorize;
