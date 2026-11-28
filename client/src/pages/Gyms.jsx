import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import Banner from '../Banner.jsx';
const km = (a, b) => { const r = x => x * Math.PI / 180, dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
const loadMaps = key => new Promise((ok, no) => {
  if (window.google?.maps) return ok();
  window.__gm = ok; const s = document.createElement('script');
  s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&callback=__gm`; s.onerror = () => no(new Error('Google Maps failed to load')); document.head.appendChild(s);
});
export default function Gyms() {
  const [gyms, setGyms] = useState([]); const [cfg, setCfg] = useState(null); const [me, setMe] = useState(null);
  const [note, setNote] = useState(''); const [mapErr, setMapErr] = useState(''); const el = useRef();
  useEffect(() => { api('/gyms').then(setGyms); api('/config').then(setCfg);
    if (navigator.geolocation) navigator.geolocation.getCurrentPosition(p => setMe({ lat: p.coords.latitude, lng: p.coords.longitude }), () => setNote('Location is off, so gyms are not sorted by distance.'));
    else setNote('Location is not available in this browser.'); }, []);
  const sorted = me ? gyms.map(g => ({ ...g, d: km(me, g) })).sort((a, b) => a.d - b.d) : gyms;
  useEffect(() => {
    if (!cfg?.mapsApiKey || !gyms.length || !el.current) return;
    loadMaps(cfg.mapsApiKey).then(() => {
      const c = me || { lat: gyms[0].lat, lng: gyms[0].lng };
      const map = new google.maps.Map(el.current, { center: c, zoom: 11 });
      if (me) new google.maps.Marker({ position: me, map, title: 'You', icon: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png' });
      gyms.forEach(g => new google.maps.Marker({ position: { lat: g.lat, lng: g.lng }, map, title: g.name }));
    }).catch(e => setMapErr(e.message));
  }, [cfg, gyms, me]);
  return (<><Banner img="gyms" title="Nearest gyms" sub="Sample entries sorted by distance from you." />
    {cfg && (cfg.mapsApiKey ? (mapErr ? <p className="err">{mapErr}. Showing the list only.</p> : <div className="map" ref={el} />)
      : <div className="card" style={{ marginBottom: 14 }}><b>Map is off.</b> <span className="muted">No Google Maps API key is configured on the server (GOOGLE_MAPS_API_KEY), so the list is shown instead.</span></div>)}
    {note && <p className="muted">{note}</p>}
    <div className="grid">{sorted.map(g => <div className="card" key={g._id}><h3>{g.name}</h3><p className="muted">{g.address}</p>
      {g.d != null && <p><b>{g.d.toFixed(1)} km</b> away</p>}
      <a className="btn sm ghost" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${g.lat},${g.lng}`}>Directions</a></div>)}</div></>);
}
