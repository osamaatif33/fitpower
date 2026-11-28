require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');
const { User, Exercise, Food, Gym } = require('./models');
const { generatePlan, source: PLAN_SOURCE } = require('./planner');
const data = require('./data');

const SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me';
const app = express();
app.use(cors()); app.use(express.json());

const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const sign = u => jwt.sign({ id: u._id, role: u.role }, SECRET, { expiresIn: '7d' });
const pub = u => ({ id: u._id, name: u.name, email: u.email, role: u.role, profile: u.profile, plans: u.plans });
const auth = wrap(async (req, res, next) => {
  const h = req.headers.authorization || '';
  try {
    const t = jwt.verify(h.replace('Bearer ', ''), SECRET);
    req.user = await User.findById(t.id); if (!req.user) throw 0; next();
  } catch { res.status(401).json({ error: 'Please log in' }); }
});
const admin = (req, res, next) => req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Admins only' });

// Auth
app.post('/api/auth/register', wrap(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6) return res.status(400).json({ error: 'Name, email and a password of 6+ characters are required' });
  if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ error: 'Email already registered' });
  const u = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10), role: 'user' }); // role is never taken from the request
  res.status(201).json({ token: sign(u), user: pub(u) });
}));
app.post('/api/auth/login', wrap(async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  if (!u || !(await bcrypt.compare(req.body.password || '', u.passwordHash))) return res.status(401).json({ error: 'Wrong email or password' });
  res.json({ token: sign(u), user: pub(u) });
}));
app.get('/api/me', auth, (req, res) => res.json(pub(req.user)));
app.put('/api/me', auth, wrap(async (req, res) => {
  const { name, profile = {} } = req.body;
  if (name) req.user.name = name;
  const num = v => (v === '' || v == null ? undefined : Number(v));
  Object.assign(req.user.profile, {
    age: num(profile.age), heightCm: num(profile.heightCm), weightKg: num(profile.weightKg), daysPerWeek: num(profile.daysPerWeek),
    sex: profile.sex || '', goal: profile.goal || '', level: profile.level || '', equipment: profile.equipment || '', vegetarian: !!profile.vegetarian,
  });
  await req.user.save(); res.json(pub(req.user));
}));

// AI plan (rules today; swap generatePlan for a model call later)
app.post('/api/plan', auth, wrap(async (req, res) => {
  const [exs, foods] = await Promise.all([Exercise.find().lean(), Food.find().lean()]);
  const plan = generatePlan(req.user.profile.toObject(), exs, foods);
  req.user.plans.push({ createdAt: new Date(), source: PLAN_SOURCE, plan });
  req.user.plans = req.user.plans.slice(-5);
  await req.user.save();
  res.json({ source: PLAN_SOURCE, plan });
}));

// Public content
app.get('/api/exercises', wrap(async (req, res) => res.json(await Exercise.find(req.query.muscle ? { muscle: req.query.muscle } : {}).sort('muscle name'))));
app.get('/api/foods', wrap(async (req, res) => res.json(await Food.find(req.query.category ? { category: req.query.category } : {}).sort('category name'))));
app.get('/api/gyms', wrap(async (req, res) => res.json(await Gym.find().sort('name'))));
app.get('/api/config', (req, res) => res.json({ mapsApiKey: process.env.GOOGLE_MAPS_API_KEY || null, planSource: PLAN_SOURCE }));

// Admin CRUD
const models = { exercises: Exercise, foods: Food, gyms: Gym };
const pick = (body) => { const b = { ...body }; delete b._id; delete b.__v; delete b.createdAt; delete b.updatedAt; return b; };
app.get('/api/admin/stats', auth, admin, wrap(async (req, res) => res.json({
  users: await User.countDocuments(), exercises: await Exercise.countDocuments(), foods: await Food.countDocuments(), gyms: await Gym.countDocuments() })));
app.get('/api/admin/users', auth, admin, wrap(async (req, res) => res.json((await User.find().sort('-createdAt')).map(u => ({ id: u._id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt })))));
app.put('/api/admin/users/:id', auth, admin, wrap(async (req, res) => {
  if (!['user', 'admin'].includes(req.body.role)) return res.status(400).json({ error: 'Bad role' });
  if (String(req.user._id) === req.params.id && req.body.role !== 'admin') return res.status(400).json({ error: 'You cannot remove your own admin role' });
  const u = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
  res.json({ id: u._id, role: u.role });
}));
app.delete('/api/admin/users/:id', auth, admin, wrap(async (req, res) => {
  if (String(req.user._id) === req.params.id) return res.status(400).json({ error: 'You cannot delete yourself' });
  await User.findByIdAndDelete(req.params.id); res.json({ ok: true });
}));
app.use('/api/admin/:res', auth, admin, (req, res, next) => models[req.params.res] ? next() : res.status(404).json({ error: 'Unknown resource' }));
app.post('/api/admin/:res', wrap(async (req, res) => res.status(201).json(await models[req.params.res].create(pick(req.body)))));
app.put('/api/admin/:res/:id', wrap(async (req, res) => res.json(await models[req.params.res].findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true }))));
app.delete('/api/admin/:res/:id', wrap(async (req, res) => { await models[req.params.res].findByIdAndDelete(req.params.id); res.json({ ok: true }); }));

// Serve built client if present
const dist = path.join(__dirname, '../../client/dist');
if (fs.existsSync(dist)) { app.use(express.static(dist)); app.get(/^\/(?!api).*/, (req, res) => res.sendFile(path.join(dist, 'index.html'))); }
app.use((err, req, res, next) => { console.error(err.message); res.status(err.status || 500).json({ error: err.status ? err.message : 'Server error' }); });

async function seed(force) {
  if (force || !(await Exercise.countDocuments())) { await Exercise.deleteMany(); await Exercise.insertMany(data.exercises); }
  if (force || !(await Food.countDocuments())) { await Food.deleteMany(); await Food.insertMany(data.foods); }
  if (force || !(await Gym.countDocuments())) { await Gym.deleteMany(); await Gym.insertMany(data.gyms); }
  const email = (process.env.ADMIN_EMAIL || 'admin@gym.local').toLowerCase();
  if (!(await User.findOne({ email }))) {
    await User.create({ name: 'Admin', email, role: 'admin', passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10) });
    console.log(`Created admin ${email}`);
  }
}
async function connect() {
  let uri = process.env.MONGO_URI;
  if (!uri) { // no MongoDB configured: use a throwaway in-memory one for demos
    const { MongoMemoryServer } = require('mongodb-memory-server');
    uri = (await MongoMemoryServer.create()).getUri() + 'gym';
    console.log('MONGO_URI not set: using a temporary in-memory MongoDB (data is lost on restart)');
  }
  await mongoose.connect(uri);
}
if (require.main === module) {
  connect().then(() => seed(process.argv.includes('--reseed') || process.env.RESEED === '1'))
    .then(() => app.listen(process.env.PORT || 4000, () => console.log('API on', process.env.PORT || 4000)))
    .catch(e => { console.error(e); process.exit(1); });
}
module.exports = { app, connect, seed };
