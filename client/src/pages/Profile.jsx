import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../main.jsx';
export default function Profile() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user.name); const [p, setP] = useState({ ...user.profile }); const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  const set = k => e => setP({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const save = async e => { e.preventDefault(); setMsg(''); setErr('');
    try { setUser(await api('/me', { method: 'PUT', body: { name, profile: p } })); setMsg('Saved'); } catch (x) { setErr(x.message); } };
  const Sel = ({ k, opts }) => <select value={p[k] || ''} onChange={set(k)}><option value="">Select...</option>{opts.map(o => <option key={o}>{o}</option>)}</select>;
  return (<><h1>My Data</h1><p className="muted">{user.email} · role: {user.role}</p>
    <form className="f" onSubmit={save}>
      <label>Name<input value={name} onChange={e => setName(e.target.value)} required /></label>
      <label>Age<input type="number" min="10" max="100" value={p.age || ''} onChange={set('age')} /></label>
      <label>Sex<Sel k="sex" opts={['male', 'female']} /></label>
      <label>Height (cm)<input type="number" min="100" max="250" value={p.heightCm || ''} onChange={set('heightCm')} /></label>
      <label>Weight (kg)<input type="number" min="30" max="300" value={p.weightKg || ''} onChange={set('weightKg')} /></label>
      <label>Goal<Sel k="goal" opts={['lose_fat', 'build_muscle', 'general_fitness']} /></label>
      <label>Experience<Sel k="level" opts={['beginner', 'intermediate', 'advanced']} /></label>
      <label>Training days per week<input type="number" min="2" max="6" value={p.daysPerWeek || ''} onChange={set('daysPerWeek')} /></label>
      <label>Equipment<Sel k="equipment" opts={['gym', 'home']} /></label>
      <label className="row" style={{ flexDirection: 'row' }}><input type="checkbox" style={{ width: 'auto' }} checked={!!p.vegetarian} onChange={set('vegetarian')} /> Vegetarian</label>
      {msg && <p className="ok">{msg}</p>}{err && <p className="err">{err}</p>}
      <div className="row"><button className="btn">Save</button><Link className="btn ghost" to="/plan">Go to my plan</Link></div>
    </form>
    <h2 style={{ marginTop: 30 }}>Saved plans</h2>
    {user.plans?.length ? user.plans.slice().reverse().map((x, i) => <div className="card" key={i} style={{ marginBottom: 10 }}>{new Date(x.createdAt).toLocaleString()} · {x.plan.summary} ({x.plan.targets.kcal} kcal)</div>) : <p className="muted">No plans yet.</p>}
  </>);
}
