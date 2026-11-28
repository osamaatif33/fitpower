import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../main.jsx';
export default function Plan() {
  const { user, setUser } = useAuth();
  const [res, setRes] = useState(null); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const go = async () => { setErr(''); setBusy(true);
    try { const r = await api('/plan', { method: 'POST' }); setRes(r); setUser(await api('/me')); } catch (x) { setErr(x.message); } setBusy(false); };
  const plan = res?.plan;
  return (<><h1>AI Training Plan</h1>
    <p className="muted">Built from your profile data. This version uses rule-based logic (no external AI model is called); the server is structured so a model can replace it.</p>
    <div className="row"><button className="btn" onClick={go} disabled={busy}>{busy ? 'Building...' : 'Generate my plan'}</button><Link className="btn ghost" to="/me">Edit my data</Link></div>
    {err && <p className="err">{err} {err.includes('incomplete') && <Link to="/me">Complete profile</Link>}</p>}
    {plan && <div style={{ marginTop: 20 }}>
      <div className="card"><h3>{plan.summary}</h3><div className="macro">
        <div><b>{plan.targets.kcal}</b>kcal/day</div><div><b>{plan.targets.proteinG}g</b>protein</div><div><b>{plan.targets.carbsG}g</b>carbs</div><div><b>{plan.targets.fatG}g</b>fat</div></div></div>
      <div className="grid" style={{ marginTop: 14 }}>{plan.week.map(d => <div className="card" key={d.day}><h3>{d.day}</h3><p className="muted" style={{ textTransform: 'capitalize' }}>{d.focus}</p>
        <table><tbody>{d.exercises.map((e, i) => <tr key={i}><td>{e.name}</td><td>{e.sets} x {e.reps}</td></tr>)}</tbody></table></div>)}</div>
      <div className="card" style={{ marginTop: 14 }}><h3>Food suggestions</h3>
        <p><b>Protein:</b> {plan.nutrition.proteinSources.join(', ')}</p><p><b>Carbs:</b> {plan.nutrition.carbSources.join(', ')}</p>
        <p><b>Fats:</b> {plan.nutrition.fatSources.join(', ')}</p><p><b>Vegetables:</b> {plan.nutrition.vegetables.join(', ')}</p></div>
      <div className="card" style={{ marginTop: 14 }}><h3>Notes</h3><ul>{plan.notes.map((n, i) => <li key={i}>{n}</li>)}</ul></div></div>}
  </>);
}
