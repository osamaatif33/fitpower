export default function Banner({ img, title, sub }) {
  return (<div className="banner" style={{ backgroundImage: `linear-gradient(90deg, rgba(11,14,18,.92), rgba(11,14,18,.45)), url(/img/${img}.jpg)` }}>
    <h1>{title}</h1>{sub && <p>{sub}</p>}</div>);
}
