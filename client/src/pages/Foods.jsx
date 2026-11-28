import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Banner from '../Banner.jsx';
const CATS = ['all', 'protein', 'dairy', 'legume', 'carb', 'fruit', 'vegetable', 'fat', 'supplement'];
export default function Foods() {
  const [c, setC] = useState('all'); const [list, setList] = useState([]);
  useEffect(() => { api('/foods' + (c === 'all' ? '' : '?category=' + c)).then(setList); }, [c]);
  return (<><Banner img="nutrition" title="Nutrition" sub="Approximate values per 100 g." />
    <div className="chips">{CATS.map(x => <button key={x} className={'chip' + (c === x ? ' on' : '')} onClick={() => setC(x)}>{x}</button>)}</div>
    <div className="card scroll"><table><thead><tr><th>Food</th><th>kcal</th><th>Protein g</th><th>Carbs g</th><th>Fat g</th></tr></thead>
      <tbody>{list.map(f => <tr key={f._id}><td>{f.name}</td><td>{f.kcal}</td><td>{f.protein}</td><td>{f.carbs}</td><td>{f.fat}</td></tr>)}</tbody></table></div></>);
}
