const admin = require('../config/firebase-admin');

const ROLES = Object.freeze({
  ADMIN: 'adm',
  USER: 'usuario',
  VISITOR: 'visitante'
});

const DEFAULT_ROLE = ROLES.VISITOR;

const inMemoryRoles = {
  'dev-user': ROLES.ADMIN
};

function isValidRole(role) {
  return typeof role === 'string' && Object.values(ROLES).includes(role.trim().toLowerCase());
}

function normalizeRole(role) {
  if (!isValidRole(role)) {
    return DEFAULT_ROLE;
  }

  const normalized = role.trim().toLowerCase();
  return normalized;
}

async function getFirestoreUserRole(uid) {
  if (!admin.isInitialized) {
    return inMemoryRoles[uid] || DEFAULT_ROLE;
  }

  try {
    const userDoc = await admin.firestore().collection('users').doc(uid).get();

    if (!userDoc.exists) {
      return null;
    }

    return normalizeRole(userDoc.data().role);
  } catch (error) {
    console.warn(`Nao foi possivel ler role do Firestore para ${uid}:`, error.message);
    return null;
  }
}

async function getUserRole(uid, tokenRole) {
  if (isValidRole(tokenRole)) {
    return normalizeRole(tokenRole);
  }

  const firestoreRole = await getFirestoreUserRole(uid);
  return firestoreRole || DEFAULT_ROLE;
}

async function setUserRole(uid, role, updatedBy) {
  const normalizedRole = normalizeRole(role);

  if (!admin.isInitialized) {
    inMemoryRoles[uid] = normalizedRole;
    return {
      uid,
      role: normalizedRole,
      source: 'memory',
      updatedBy: updatedBy || 'system'
    };
  }

  const userRecord = await admin.auth().getUser(uid);
  const existingClaims = userRecord.customClaims || {};

  await admin.auth().setCustomUserClaims(uid, {
    ...existingClaims,
    role: normalizedRole
  });

  await admin.firestore().collection('users').doc(uid).set({
    role: normalizedRole,
    updatedAt: new Date().toISOString(),
    updatedBy: updatedBy || null
  }, { merge: true });

  return {
    uid,
    email: userRecord.email || null,
    role: normalizedRole,
    source: 'firebase',
    updatedBy: updatedBy || null
  };
}

async function listUsersWithRoles() {
  if (!admin.isInitialized) {
    return Object.entries(inMemoryRoles).map(([uid, role]) => ({
      uid,
      email: uid === 'dev-user' ? 'dev@example.com' : null,
      role
    }));
  }

  const result = await admin.auth().listUsers(1000);
  const users = await Promise.all(result.users.map(async (userRecord) => ({
    uid: userRecord.uid,
    email: userRecord.email || null,
    displayName: userRecord.displayName || null,
    role: await getUserRole(
      userRecord.uid,
      userRecord.customClaims && userRecord.customClaims.role
    )
  })));

  return users;
}

module.exports = {
  ROLES,
  DEFAULT_ROLE,
  isValidRole,
  normalizeRole,
  getUserRole,
  setUserRole,
  listUsersWithRoles
};
