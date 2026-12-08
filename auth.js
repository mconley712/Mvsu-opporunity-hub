const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

module.exports = db => {
  const router = express.Router();
  router.use(session({ secret: crypto.randomBytes(32).toString('hex'), resave: false,
    saveUninitialized: false, cookie: { httpOnly: true, sameSite: 'lax', maxAge: 3600000 } }));
  const q = async (sql, p) => (await db.execute(sql, p))[0];
  const safe = fn => (req, res, next) => fn(req, res, next).catch(e => {
    console.error(e);
    res.status(400).json({ error: e.code === 'ER_DUP_ENTRY' ? 'That email already has an account.' : 'Request failed.' });
  });
  const signIn = (req, res, user) => req.session.regenerate(() => {
    const { PasswordHash, ...publicUser } = user;
    req.session.user = publicUser;
    res.json(publicUser);
  });

  router.post('/api/register', safe(async (req, res) => {
    const { first, last, email, password, major, level } = req.body;
    if (!first || !last || !/^\S+@mvsu\.edu$/i.test(email) || String(password).length < 8)
      return res.status(400).json({ error: 'Enter your name, an @mvsu.edu email and 8+ password characters.' });
    // New accounts are always students
    await q(`INSERT INTO users (FirstName,LastName,Email,UserType,Major,Classification,PasswordHash)
      VALUES (?,?,?,'Student',?,?,?)`, [first, last, email, major, level, await bcrypt.hash(password, 10)]);
    const [user] = await q('SELECT * FROM users WHERE Email=?', [email]);
    signIn(req, res, user);
  }));
  router.post('/api/login', safe(async (req, res) => {
    const [user] = await q('SELECT * FROM users WHERE Email=?', [req.body.email || '']);
    if (!user?.PasswordHash || !await bcrypt.compare(String(req.body.password), user.PasswordHash))
      return res.status(401).json({ error: 'Wrong email or password.' });
    signIn(req, res, user);
  }));

  // Everything below requires a login
  router.use('/api', (req, res, next) =>
    req.session.user ? next() : res.status(401).json({ error: 'Please log in.' }));
  router.get('/api/me', (req, res) => res.json(req.session.user));
  router.post('/api/logout', (req, res) => req.session.destroy(() => res.json({ ok: true })));

  const deny = res => res.status(403).json({ error: 'You do not have permission.' });
  const admin = (req, res, next) => req.session.user.UserType === 'Admin' ? next() : deny(res);
  const owns = safe(async (req, res, next) => {
    const rows = await q('SELECT 1 FROM applications WHERE ApplicationID=? AND UserID=?',
      [req.params.id, req.session.user.UserID]);
    rows.length ? next() : deny(res);
  });
  router.post('/api/opportunities', admin);
  router.put('/api/opportunities/:id', admin);
  router.get('/api/applications/:userId', (req, res, next) =>
    req.params.userId == req.session.user.UserID ? next() : deny(res));
  router.post('/api/applications', (req, res, next) => {
    req.body.userId = req.session.user.UserID;  // never trust the browser's ID
    next();
  });
  router.put('/api/applications/:id', owns);
  router.delete('/api/applications/:id', owns);
  router.post('/api/applications/:id/documents', owns);
  return router;
};
