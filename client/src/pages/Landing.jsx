import { Link } from 'react-router-dom';
import { useAuth } from '../main.jsx';
const features = [
  ['/exercises', 'Exercise library', 'Browse exercises by muscle group with step-by-step instructions.'],
  ['/nutrition', 'Nutrition', 'Calories and macros for everyday foods, filterable by category.'],
  ['/plan', 'AI training plan', 'A weekly plan and daily calorie targets built from your profile.'],
  ['/gyms', 'Find a gym', 'See the closest gyms on a map and sorted by distance.'],
];
export default function Landing() {
  const { user } = useAuth();
  return (<>
    <section className="hero"><h1>Train smarter.<br /><span>Eat right.</span> Find your gym.</h1>
      <p>IronPath gives you an exercise library, a nutrition guide, a personal training plan and the nearest gyms, in one place.</p>
      <div className="row">{user ? <Link className="btn" to="/plan">Build my plan</Link> : <Link className="btn" to="/register">Get started free</Link>}<Link className="btn ghost" to="/exercises">Browse exercises</Link></div></section>
    <div className="grid">{features.map(([to, t, d]) => <Link key={to} to={to} style={{ textDecoration: 'none', color: 'inherit' }}><div className="card"><h3>{t}</h3><p className="muted">{d}</p></div></Link>)}</div>
  </>);
}
