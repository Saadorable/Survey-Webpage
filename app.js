const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const fs = require('fs');

// Simple in-memory store for survey submissions, with JSON-file persistence
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'responses.json');
let submissions = [];

// Load persisted submissions if available
try {
  if (fs.existsSync(DATA_FILE)) {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    submissions = JSON.parse(raw) || [];
    console.log(`Loaded ${submissions.length} persisted submission(s)`);
  }
} catch (err) {
  console.error('Warning: failed to read persisted responses:', err.message);
}

// Hardcoded credentials for starter app
const CREDENTIALS = { username: 'admin', password: 'password' };

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    secret: 'replace-this-with-a-secure-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 }
  })
);

function requireAuth(req, res, next) {
  if (req.session && req.session.authenticated) return next();
  return res.redirect('/login');
}

app.get('/', (req, res) => {
  res.redirect('/login');
});

app.get('/login', (req, res) => {
  res.render('login', { error: null });
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === CREDENTIALS.username && password === CREDENTIALS.password) {
    req.session.authenticated = true;
    return res.redirect('/survey');
  }
  res.status(401).render('login', { error: 'Invalid username or password' });
});

app.get('/survey', requireAuth, (req, res) => {
  // Universities and disciplines for this survey
  const universities = [
    'Northview University',
    'Riverbend Medical College',
    'Summit School of Management',
    'Hillside College of Arts',
    'Lakeshore Institute of Sciences'
  ];

  const disciplines = [
    'Engineering',
    'Medicine',
    'Management',
    'Arts',
    'Sciences'
  ];

  // 15+ questions focused on evaluating a student portal
  const questions = [
    { id: 'q1', text: 'How easy is it to log in and access your account?' },
    { id: 'q2', text: 'How reliable is the portal (uptime, few/ no errors)?' },
    { id: 'q3', text: 'How clear and up-to-date is course registration information?' },
    { id: 'q4', text: 'How easy is it to add/drop courses via the portal?' },
    { id: 'q5', text: 'How quickly can you find your grades and transcripts?' },
    { id: 'q6', text: 'How useful are announcements and notifications?' },
    { id: 'q7', text: 'How well does the portal display timetables and schedules?' },
    { id: 'q8', text: 'How would you rate the mobile/tablet experience of the portal?' },
    { id: 'q9', text: 'How fast does the portal load and respond to actions?' },
    { id: 'q10', text: 'How well integrated is the portal with other campus services (library, LMS, finance)?' },
    { id: 'q11', text: 'How clear is the navigation (menus, links, search)?' },
    { id: 'q12', text: 'How adequate are help resources and documentation within the portal?' },
    { id: 'q13', text: 'How responsive is technical support when portal issues are reported?' },
    { id: 'q14', text: 'How secure do you feel your personal data is on the portal?' },
    { id: 'q15', text: 'How well does the portal support personalization (profile, preferences)?' },
    { id: 'q16', text: 'Overall, how satisfied are you with the student portal?' }
  ];

  res.render('survey', { questions, universities, disciplines });
});

app.post('/survey', requireAuth, (req, res) => {
  const entry = {
    timestamp: new Date().toISOString(),
    responses: req.body
  };
  submissions.push(entry);

  // Ensure data directory exists and persist the updated submissions array
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(submissions, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to persist submission:', err.message);
  }
  res.redirect('/thankyou');
});

app.get('/thankyou', requireAuth, (req, res) => {
  res.render('thankyou');
});

app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

// Simple admin route to view submissions (protected)
app.get('/responses', requireAuth, (req, res) => {
  res.render('responses', { submissions });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
