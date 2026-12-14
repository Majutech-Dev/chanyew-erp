'use strict';
// Sign-in support: password hashing (Node's scrypt – no dependencies) and the standard user set.
//   weiwen            Super Admin, all branches (main admin)
//   superadmin        Super Admin that can switch to any user – Majutech's testing account
//   sgadmin / kladmin / bkkadmin   Branch admin: own branch, with the branch's money figures on the dashboard
//   sg1–6, kl1–6, bkk1–6          Branch users: own branch, no money summaries
// Each account has an initial password: INITIAL_PASSWORDS in .env (username=password, comma-separated; kept out of
// git) or else the default password. "Reset password" goes back to it; the app reminds users still on it.
const crypto = require('crypto');

const DEFAULT_PASSWORD = 'password';
const BRANCH_LOGINS = [['SG', 'sg'], ['MY', 'kl'], ['TH', 'bkk']];
const USERS_PER_BRANCH = 6;

function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  return `scrypt$${salt.toString('hex')}$${crypto.scryptSync(String(pw), salt, 32).toString('hex')}`;
}
function verifyPassword(pw, stored) {
  const [kind, salt, hash] = String(stored || '').split('$');
  if (kind !== 'scrypt' || !salt || !hash) return false;
  const a = crypto.scryptSync(String(pw), Buffer.from(salt, 'hex'), 32), b = Buffer.from(hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
// hashing takes ~50 ms; each initial password is hashed once per process and shared by the accounts that use it
const hashCache = new Map();
const cachedHash = pw => { if (!hashCache.has(pw)) hashCache.set(pw, hashPassword(pw)); return hashCache.get(pw); };

function initialPasswords() {
  const map = {};
  for (const pair of String(process.env.INITIAL_PASSWORDS || '').split(',')) {
    const i = pair.indexOf('=');
    if (i > 0) map[pair.slice(0, i).trim().toLowerCase()] = pair.slice(i + 1).trim();
  }
  return map;
}
const initialPasswordOf = username => initialPasswords()[username] || DEFAULT_PASSWORD;

// back to the account's initial password; pwDefault = "still on the initial password" (the app reminds them)
function setDefaultPassword(u) {
  u.passwordHash = cachedHash(initialPasswordOf(u.username)); u.pwDefault = true; u.pwAt = new Date().toISOString();
}

function standardUsers() {
  const users = [{ id: 'U1', username: 'weiwen', name: 'Chan Wei Wen', role: 'super', branchId: '', title: 'Main admin (all branches)', status: 'Active' }];
  let n = 2;
  for (const [branchId, prefix] of BRANCH_LOGINS) {
    for (let i = 1; i <= USERS_PER_BRANCH; i++) {
      users.push({ id: `U${n++}`, username: `${prefix}${i}`, name: `${prefix.toUpperCase()} User ${i}`, role: 'ops', branchId, title: '', status: 'Active' });
    }
  }
  for (const [branchId, prefix] of BRANCH_LOGINS) {
    users.push({ id: `U${n++}`, username: `${prefix}admin`, name: `${prefix.toUpperCase()} Branch Admin`, role: 'manager', branchId, title: 'Branch admin', status: 'Active' });
  }
  users.push({ id: `U${n++}`, username: 'superadmin', name: 'Super Admin (testing)', role: 'super', branchId: '', title: 'Majutech testing – can switch user', status: 'Active', canSwitch: true });
  for (const u of users) { setDefaultPassword(u); u.history = []; }
  return users;
}

// Brings older data up to the standard user set; returns a list of what changed (empty: nothing).
// - data from before sign-in (demo users without usernames): users replaced; records keep the names in their history
// - accounts added since (e.g. branch admins): added, unless that id or username already exists
// - an account still on the default password that now has its own initial password in .env: moved to it
function migrateUsers(db) {
  const done = [], now = new Date().toISOString();
  if (!db.users.some(u => u.username)) {
    db.users = standardUsers();
    done.push(`Demo users replaced by ${db.users.length} user accounts`);
  } else {
    const added = standardUsers().filter(s => !db.users.some(u => u.id === s.id || u.username === s.username));
    db.users.push(...added);
    if (added.length) done.push(`Accounts added: ${added.map(u => u.username).join(', ')}`);
    const own = initialPasswords();
    const moved = db.users.filter(u => u.pwDefault && own[u.username] && !verifyPassword(own[u.username], u.passwordHash));
    moved.forEach(setDefaultPassword);
    if (moved.length) done.push(`Initial password set from .env: ${moved.map(u => u.username).join(', ')}`);
  }
  for (const d of done) db.audit.push({ at: now, by: 'System', action: 'User accounts updated', ref: 'users', detail: d });
  return done;
}

// what the browser may know about a user – never the password hash
const publicUser = u => { const { passwordHash, ...rest } = u; return rest; };

module.exports = { DEFAULT_PASSWORD, hashPassword, verifyPassword, setDefaultPassword, standardUsers, migrateUsers, publicUser };
