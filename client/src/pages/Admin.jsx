import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../main.jsx';
const SCHEMAS = {
  exercises: [['name'], ['muscle'], ['equipment'], ['level'], ['steps']],
  foods: [['name'], ['category'], ['kcal', 'number'], ['protein', 'number'], ['carbs', 'number'], ['fat', 'number']],
  gyms: [['name'], ['address'], ['lat', 'number'], ['lng', 'number'], ['phone']],
};
function Resource({ name }) {
  const [rows, setRows] = useState([]); const [form, setForm] = useState({}); const [edit, setEdit] = useState(null); const [err, setErr] = useState('');
  const load = () => api('/' + name).then(setRows); useEffect(() => { load(); setForm({}); setEdit(null); }, [name]);
  const save = async e => { e.preventDefault(); setErr('');
    const body = Object.fromEntries(SCHEMAS[name].map(([k, t]) => [k, t === 'number' ? Number(form[k]) : form[k]]));
    try { await api('/admin/' + name + (edit ? '/' + edit : ''), { method: edit ? 'PUT' : 'POST', body }); setForm({}); setEdit(null); load(); } catch (x) { setErr(x.message); } };
  const del = async id => { if (confirm('Delete this item?')) { await api(`/admin/${name}/${id}`, { method: 'DELETE' }); load(); } };
  return (<><form className="card f" style={{ maxWidth: 'none', marginBottom: 14 }} onSubmit={save}>
    <b>{edit ? 'Edit item' : 'Add item'}</b>
    <div className="grid">{SCHEMAS[name].map(([k, t]) => <label key={k}>{k}<input type={t || 'text'} step="any" required value={form[k] ?? ''} onChange={e => setForm({ ...form, [k]: e.target.value })} /></label>)}</div>
    {err && <p className="err">{err}</p>}
    <div className="row"><button className="btn sm">{edit ? 'Update' : 'Add'}</button>{edit && <button type="button" className="btn sm ghost" onClick={() => { setEdit(null); setForm({}); }}>Cancel</button>}</div></form>
    <div className="card scroll"><table><thead><tr><th>Name</th><th>Details</th><th></th></tr></thead><tbody>{rows.map(r => <tr key={r._id}><td>{r.name}</td>
      <td className="muted">{SCHEMAS[name].slice(1, 3).map(([k]) => r[k]).join(' · ')}</td>
      <td><div className="row"><button className="btn sm ghost" onClick={() => { setEdit(r._id); setForm(r); window.scrollTo(0, 0); }}>Edit</button><button className="btn sm danger" onClick={() => del(r._id)}>Delete</button></div></td></tr>)}</tbody></table></div></>);
}
function Users() {
  const { user } = useAuth(); const [rows, setRows] = useState([]); const [err, setErr] = useState('');
  const load = () => api('/admin/users').then(setRows); useEffect(() => { load(); }, []);
  const run = async fn => { setErr(''); try { await fn(); load(); } catch (x) { setErr(x.message); } };
  return (<div className="card scroll">{err && <p className="err">{err}</p>}<table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr></thead><tbody>{rows.map(u => <tr key={u.id}><td>{u.name}</td><td>{u.email}</td>
    <td><select value={u.role} disabled={u.id === user.id} onChange={e => run(() => api('/admin/users/' + u.id, { method: 'PUT', body: { role: e.target.value } }))}><option>user</option><option>admin</option></select></td>
    <td>{u.id !== user.id && <button className="btn sm danger" onClick={() => confirm('Delete user?') && run(() => api('/admin/users/' + u.id, { method: 'DELETE' }))}>Delete</button>}</td></tr>)}</tbody></table></div>);
}
export default function Admin() {
  const [tab, setTab] = useState('users'); const [stats, setStats] = useState(null);
  useEffect(() => { api('/admin/stats').then(setStats); }, [tab]);
  return (<><h1>Admin</h1>
    {stats && <div className="macro" style={{ marginBottom: 14 }}>{Object.entries(stats).map(([k, v]) => <div key={k}><b>{v}</b>{k}</div>)}</div>}
    <div className="tabs">{['users', 'exercises', 'foods', 'gyms'].map(t => <button key={t} className={'chip' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}</button>)}</div>
    {tab === 'users' ? <Users /> : <Resource name={tab} />}</>);
}
