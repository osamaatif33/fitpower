import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Banner from '../Banner.jsx';
const MUSCLES = ['all', 'chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hamstrings', 'glutes', 'calves', 'core', 'cardio'];
function Media({ m, name }) {
  if (!m?.src) return null;
  return (<figure className="media">
    {m.type === 'video'
      ? <video src={m.src} muted loop playsInline autoPlay preload="metadata" aria-label={name + ' demonstration'} />
      : <img src={m.src} alt={name + ' demonstration'} loading="lazy" />}
    <figcaption>{m.credit}</figcaption></figure>);
}
export default function Exercises() {
  const [m, setM] = useState('all'); const [list, setList] = useState([]); const [err, setErr] = useState('');
  useEffect(() => { api('/exercises' + (m === 'all' ? '' : '?muscle=' + m)).then(setList).catch(e => setErr(e.message)); }, [m]);
  return (<><Banner img="exercises" title="Exercises" sub="Pick a muscle group and follow the steps." />
    <div className="chips">{MUSCLES.map(x => <button key={x} className={'chip' + (m === x ? ' on' : '')} onClick={() => setM(x)}>{x}</button>)}</div>
    {err && <p className="err">{err}</p>}
    <div className="grid">{list.map(e => <div className="card" key={e._id}><Media m={e.media} name={e.name} /><h3>{e.name}</h3>
      <span className="tag">{e.muscle}</span><span className="tag">{e.equipment}</span><span className="tag">{e.level}</span>
      <p className="muted">{e.steps}</p></div>)}</div></>);
}
