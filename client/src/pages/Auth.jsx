import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../main.jsx';
function AuthForm({ mode }) {
  const { login } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' }); const [err, setErr] = useState('');
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = async e => { e.preventDefault(); setErr('');
    try { const d = await api('/auth/' + mode, { method: 'POST', body: f }); login(d); nav(d.user.role === 'admin' ? '/admin' : '/me'); } catch (x) { setErr(x.message); } };
  return (<><h1>{mode === 'login' ? 'Log in' : 'Create account'}</h1>
    <form className="f" onSubmit={submit}>
      {mode === 'register' && <label>Name<input value={f.name} onChange={set('name')} required /></label>}
      <label>Email<input type="email" value={f.email} onChange={set('email')} required /></label>
      <label>Password<input type="password" value={f.password} onChange={set('password')} minLength={6} required /></label>
      {err && <p className="err">{err}</p>}
      <button className="btn">{mode === 'login' ? 'Log in' : 'Sign up'}</button>
      <p className="muted">{mode === 'login' ? <>No account? <Link to="/register">Sign up</Link></> : <>Have an account? <Link to="/login">Log in</Link></>}</p>
    </form></>);
}
export const Login = () => <AuthForm mode="login" />;
export const Register = () => <AuthForm mode="register" />;
