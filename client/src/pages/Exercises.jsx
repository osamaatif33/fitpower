import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Banner from '../Banner.jsx';
const MUSCLES = ['all', 'chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hamstrings', 'glutes', 'calves', 'core', 'cardio'];
export default function Exercises() {
  const [m, setM] = useState('all'); const [list, setList] = useState([]); const [err, setErr] = useState('');
  useEffect(() => { api('/exercises' + (m === 'all' ? '' : '?muscle=' + m)).then(setList).catch(e => setErr(e.message)); }, [m]);
  return (<><Banner img="exercises" title="Exercises" sub="Pick a muscle group and follow the steps." />
    <div className="chips">{MUSCLES.map(x => <button key={x} className={'chip' + (m === x ? ' on' : '')} onClick={() => setM(x)}>{x}</button>)}</div>
    {err && <p className="err">{err}</p>}
    <div className="grid">{list.map(e => <div className="card" key={e._id}><h3>{e.name}</h3>
      <span className="tag">{e.muscle}</span><span className="tag">{e.equipment}</span><span className="tag">{e.level}</span>
      <p className="muted">{e.steps}</p></div>)}</div></>);
}
