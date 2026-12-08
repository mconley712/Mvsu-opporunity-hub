const express = require('express');
const mysql = require('mysql2/promise');
const multer = require('multer');
const fs = require('fs');

fs.mkdirSync('uploads', { recursive: true });
const db = mysql.createPool({ host: '127.0.0.1', user: 'root', password: 'hubpass',
  database: 'opportunity_hub', dateStrings: true, allowPublicKeyRetrieval: true });
const upload = multer({ dest: 'uploads/', limits: { fileSize: 5e6 },
  fileFilter: (req, f, cb) => cb(null, /\.(pdf|docx?)$/i.test(f.originalname)) });
const app = express();
app.use(express.json(), express.static('public'));
app.use(require('./auth')(db));

// Run a query with ? placeholders (blocks SQL injection)
const q = async (sql, p = []) => (await db.execute(sql, p))[0];
const route = fn => (req, res) => fn(req, res).catch(e => {
  console.error(e);
  res.status(400).json({ error: e.code === 'ER_DUP_ENTRY' ? 'You already added this one.' : 'Request failed. Check your entries.' });
});

app.get('/api/categories', route(async (req, res) => res.json(await q('SELECT * FROM categories'))));

app.get('/api/opportunities', route(async (req, res) => {
  const { major = '', level = '' } = req.query;
  res.json(await q(`SELECT o.*, c.CategoryName, o.DeadlineDate >= CURDATE() AS IsOpen,
      (SELECT COUNT(*) FROM applications a WHERE a.OpportunityID=o.OpportunityID) AS Applicants
    FROM opportunities o JOIN categories c USING (CategoryID)
    WHERE (?='' OR o.EligibleMajor IS NULL OR o.EligibleMajor=?)
      AND (?='' OR o.EligibleClassification IS NULL OR o.EligibleClassification=?)
    ORDER BY o.DeadlineDate`, [major, major, level, level]));
}));

// Admin: post an opportunity, change a deadline
app.post('/api/opportunities', route(async (req, res) => {
  const b = req.body;
  await q(`INSERT INTO opportunities (CategoryID,Title,AwardAmount,DeadlineDate,EligibilityRules,EligibleMajor,EligibleClassification,Description,Link)
    VALUES (?,?,?,?,?,?,?,?,?)`, [b.category, b.title.trim() || null, b.amount || null, b.deadline || null,
    b.rules || null, b.major || null, b.level || null, b.description || null,
    /^https:\/\//.test(b.link) ? b.link : null]);
  res.json({ ok: true });
}));
app.put('/api/opportunities/:id', route(async (req, res) => {
  await q('UPDATE opportunities SET DeadlineDate=? WHERE OpportunityID=?', [req.body.deadline, req.params.id]);
  res.json({ ok: true });
}));

app.get('/api/applications/:userId', route(async (req, res) => res.json(await q(
  `SELECT a.*, o.Title, o.DeadlineDate,
     (SELECT GROUP_CONCAT(DocumentType SEPARATOR ', ') FROM documents d WHERE d.ApplicationID=a.ApplicationID) AS Docs
   FROM applications a JOIN opportunities o USING (OpportunityID) WHERE a.UserID=?`, [req.params.userId]))));

app.post('/api/applications', route(async (req, res) => {
  const r = await q(`INSERT INTO applications (UserID,OpportunityID)
    SELECT ?, OpportunityID FROM opportunities WHERE OpportunityID=? AND DeadlineDate>=CURDATE()`,
    [req.body.userId, req.body.opportunityId]);
  if (!r.affectedRows) return res.status(400).json({ error: 'This opportunity is closed.' });
  res.json({ ok: true });
}));
app.put('/api/applications/:id', route(async (req, res) => {
  const { status } = req.body;
  await q(`UPDATE applications SET Status=?,
    SubmissionDate=IF(?='In Progress', NULL, COALESCE(SubmissionDate, CURDATE())) WHERE ApplicationID=?`,
    [status, status, req.params.id]);
  res.json({ ok: true });
}));
app.delete('/api/applications/:id', route(async (req, res) => {
  await q('DELETE FROM applications WHERE ApplicationID=?', [req.params.id]);
  res.json({ ok: true });
}));
app.post('/api/applications/:id/documents', upload.single('file'), route(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Choose a PDF or Word file.' });
  await q('INSERT INTO documents (ApplicationID,DocumentType,FilePath) VALUES (?,?,?)',
    [req.params.id, req.body.type, req.file.path]);
  res.json({ ok: true });
}));

app.listen(3000, () => console.log('Hub running on port 3000'));
