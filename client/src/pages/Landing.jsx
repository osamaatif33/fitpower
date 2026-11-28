import { Link } from 'react-router-dom';
import { useAuth } from '../main.jsx';
const features = [
  ['/exercises', 'Exercise library', 'Browse exercises by muscle group with step-by-step instructions.', 'exercises'],
  ['/nutrition', 'Nutrition', 'Calories and macros for everyday foods, filterable by category.', 'nutrition'],
  ['/plan', 'AI training plan', 'A weekly plan and daily calorie targets built from your profile.', 'plan'],
  ['/gyms', 'Find a gym', 'See the closest gyms on a map and sorted by distance.', 'gyms'],
];
export default function Landing() {
  const { user } = useAuth();
  return (<>
    <section className="hero" style={{ backgroundImage: 'linear-gradient(90deg, rgba(11,14,18,.95) 0%, rgba(11,14,18,.7) 55%, rgba(11,14,18,.35) 100%), url(/img/hero.jpg)' }}><h1>Train smarter.<br /><span>Eat right.</span> Find your gym.</h1>
      <p>FitPower gives you an exercise library, a nutrition guide, a personal training plan and the nearest gyms, in one place.</p>
      <div className="row">{user ? <Link className="btn" to="/plan">Build my plan</Link> : <Link className="btn" to="/register">Get started free</Link>}<Link className="btn ghost" to="/exercises">Browse exercises</Link></div></section>
    <div className="grid">{features.map(([to, t, d, img]) => <Link key={to} to={to} style={{ textDecoration: 'none', color: 'inherit' }}><div className="card fcard"><img src={`/img/${img}.jpg`} alt="" loading="lazy" /><div className="fbody"><h3>{t}</h3><p className="muted">{d}</p></div></div></Link>)}</div>
  </>);
}
