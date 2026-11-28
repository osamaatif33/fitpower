import React, { createContext, useContext, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, NavLink, Navigate, Link, useNavigate } from 'react-router-dom';
import { api, getToken } from './api.js';
import './styles.css';
import Landing from './pages/Landing.jsx';
import Foods from './pages/Foods.jsx';
import Exercises from './pages/Exercises.jsx';
import Plan from './pages/Plan.jsx';
import Gyms from './pages/Gyms.jsx';
import Profile from './pages/Profile.jsx';
import Admin from './pages/Admin.jsx';
import { Login, Register } from './pages/Auth.jsx';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

function Protected({ children, role }) {
  const { user, ready } = useAuth();
  if (!ready) return <p className="muted">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <div className="card"><h2>403</h2><p>This page is for admins only.</p></div>;
  return children;
}
function Shell() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const links = [['/', 'Home'], ['/exercises', 'Exercises'], ['/nutrition', 'Nutrition'], ['/plan', 'AI Plan'], ['/gyms', 'Gyms'], ['/me', 'My Data']];
  if (user?.role === 'admin') links.push(['/admin', 'Admin']);
  return (<>
    <header className="nav"><Link to="/" className="brand">FIT<b>POWER</b></Link>
      <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>☰</button>
      <nav className={open ? 'open' : ''} onClick={() => setOpen(false)}>
        {links.map(([to, t]) => <NavLink key={to} to={to} end={to === '/'}>{t}</NavLink>)}
        {user ? <a href="#" onClick={e => { e.preventDefault(); logout(); }}>Log out</a> : <NavLink to="/login">Log in</NavLink>}
      </nav></header>
    <main>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/exercises" element={<Exercises />} />
        <Route path="/nutrition" element={<Foods />} />
        <Route path="/gyms" element={<Gyms />} />
        <Route path="/plan" element={<Protected><Plan /></Protected>} />
        <Route path="/me" element={<Protected><Profile /></Protected>} />
        <Route path="/admin" element={<Protected role="admin"><Admin /></Protected>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<p>Page not found.</p>} />
      </Routes>
    </main>
    <footer>FitPower demo project</footer>
  </>);
}
function App() {
  const [user, setUser] = useState(null); const [ready, setReady] = useState(false);
  useEffect(() => { if (getToken()) api('/me').then(setUser).catch(() => localStorage.removeItem('token')).finally(() => setReady(true)); else setReady(true); }, []);
  const login = (d) => { localStorage.setItem('token', d.token); setUser(d.user); };
  const logout = () => { localStorage.removeItem('token'); setUser(null); location.href = '/'; };
  return <AuthCtx.Provider value={{ user, setUser, ready, login, logout }}><BrowserRouter><Shell /></BrowserRouter></AuthCtx.Provider>;
}
createRoot(document.getElementById('root')).render(<App />);
