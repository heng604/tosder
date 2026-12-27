import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './style.css';
import map from './map.json';
import {provinces,cats,mapNames,templates,total} from './data';

const store=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
function useStored(k,d){const[v,set]=useState(()=>store(k,d));useEffect(()=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},[k,v]);return[v,set]}
const go=p=>{location.hash=p};
const hue=n=>[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%360;
// Put photos in public/photos, e.g. public/photos/siem-reap.jpg
const photo=n=>({backgroundImage:`linear-gradient(#0000 35%,#06170ecc),url(/photos/${n.toLowerCase().replaceAll(' ','-')}.jpg),linear-gradient(150deg,hsl(${hue(n)} 45% 62%),hsl(${hue(n)+50} 40% 22%))`});
const count=n=>templates.filter(t=>t.province===n).length;
const Logo=()=><a className="logo" href="#/"><i>T</i>tosder.</a>;

function Header({dark,setDark,path,user,setUser}){
 return <header className="nav"><Logo/>
  <nav>{[['explore','Explore'],['templates','Templates'],['community','Community']].map(([p,l])=><a key={p} href={'#/'+p} className={path===p?'on':''}>{l}</a>)}</nav>
  <div className="row"><button className="pill" onClick={()=>setDark(!dark)} aria-label="Toggle theme">{dark?'☾':'☀'}</button>
  <button className="pill" onClick={()=>go('/explore')} aria-label="Search">⌕</button>
  {user?<button className="btn" onClick={()=>setUser(null)}>Sign out</button>:<><a href="#/signin">Sign in</a><a className="btn" href="#/signin">Join TosDer ↗</a></>}</div>
 </header>}

function Search({init={}}){
 const[f,set]=useState({q:'',p:'',c:'',...init});
 const up=k=>e=>set({...f,[k]:e.target.value});
 return <form className="card search" onSubmit={e=>{e.preventDefault();go('/explore?'+new URLSearchParams(f))}}>
  <h3>Where to next?</h3><div className="row">
  <input placeholder="Search a destination or province" value={f.q} onChange={up('q')}/>
  <select value={f.p} onChange={up('p')}><option value="">All provinces</option>{provinces.map(p=><option key={p.name}>{p.name}</option>)}</select>
  <select value={f.c} onChange={up('c')}><option value="">All categories</option>{cats.map(c=><option key={c}>{c}</option>)}</select>
  <button className="btn">Search →</button></div></form>}

function Atlas(){
 const[sel,set]=useState(null);const p=provinces.find(x=>x.name===sel);
 return <div className="atlas"><svg viewBox={`-5 -5 610 ${map.h+10}`}>
  {map.p.map(m=>{const n=mapNames[m.n]||m.n;return <g key={m.n} onClick={()=>set(n)} className={sel===n?'on':''} tabIndex="0" onKeyDown={e=>e.key==='Enter'&&set(n)}><path d={m.d}/><text x={m.x} y={m.y}>{n}</text></g>})}</svg>
  <small>Click a province on the map to see its details.</small>
  {p&&<div className="card pop"><button className="x" onClick={()=>set(null)}>×</button><div className="ph" style={photo(p.name)}/>
   <h3>{p.name}</h3><p>{p.cat} · {count(p.name)} templates</p>
   <a className="btn" href={'#/explore?p='+p.name}>Explore ↗</a> <a href="#/templates">Browse</a></div>}</div>}

const Tiles=({list})=><div className="bento">{list.map((p,i)=><a key={p.name} href={'#/templates?p='+p.name} className="tile" style={photo(p.name)}><em>{p.cat}</em><h3>{p.name}</h3><small>{count(p.name)} templates</small><b>↗</b></a>)}</div>;
const Head=({k,t,children})=><div className="head"><small>● {k}</small><h2>{t}</h2>{children&&<p>{children}</p>}</div>;

function Home(){return <>
 <section className="hero"><div><small>◎ DISCOVER CAMBODIA · <span className="km">រីករាយក្នុងការធ្វើដំណើរកំសាន្ត</span></small>
  <h1>CAMBODIA<br/>IS MADE<br/>TO BE<br/><span>EXPLORED.</span></h1>
  <p>Find places, follow community travel plans, and create your own route across Cambodia.</p>
  <div className="row"><a className="btn" href="#/explore">Start exploring ↗</a><a className="btn ghost" href="#/create">+ Create a template</a></div>
  <div className="row people">{['S','D','V','R','✦'].map(x=><i key={x}>{x}</i>)}<span><b>14 travelers exploring with TosDer</b><br/>Real places, real routes, shared by the community.</span></div></div>
  <Atlas/></section>
 <div className="wrap overlap"><Search/></div>
 <section className="wrap"><Head k="POPULAR PLACES" t="PICK A PROVINCE."/><Tiles list={provinces.slice(0,6)}/></section>
 <section className="wrap"><div className="card lime"><h2>GO WHERE THE COMMUNITY WENT.</h2><a className="btn dark" href="#/templates">See {templates.length} routes ↗</a></div>
  <div className="mood"><div className="card"><h3>Choose a mood</h3><div className="row">{cats.map(c=><a key={c} className="pill" href={'#/explore?c='+c}>{c}</a>)}</div></div>
  <a className="card polaroid" href="#/explore"><div className="ph" style={photo('Kampot')}/><h3>Take the long way.</h3><small>Cambodia, beyond the temples.</small></a></div></section>
 <section className="wrap"><Head k="MATCH YOUR TIME" t="ROUTE IDEAS FOR YOU.">Pick the time you have.</Head><div className="three">
  {[[2,'Temples before lunch.','#c6f95a'],[4,'Two provinces, one pace.','#cbb8f6'],[7,'Room to wander.','#ff7d68']].map(([d,t,c])=><a key={d} className="card idea" style={{background:c}} href={'#/templates?d='+d}>UP TO <strong>0{d}</strong> DAYS<h3>{t}</h3><b>→</b></a>)}</div></section></>}

function Explore({q}){
 const t=(q.get('q')||'').toLowerCase(),p=q.get('p'),c=q.get('c');
 const list=provinces.filter(x=>x.name.toLowerCase().includes(t)&&(!p||x.name===p)&&(!c||x.cat===c));
 return <section className="wrap page"><Head k="THE ATLAS" t="START WITH A PROVINCE."/><Search key={q+''} init={Object.fromEntries(q)}/>
  <p><b>{list.length}</b> destinations</p>{list.length?<Tiles list={list}/>:<p>No match. <a href="#/explore">Clear filters</a></p>}</section>}

function Templates({q,extra}){
 const p=q.get('p'),d=+q.get('d');
 const list=[...templates,...extra].filter(t=>(!p||t.province===p)&&(!d||t.days<=d));
 return <section className="wrap page"><Head k="COMMUNITY ROUTES" t="TRAVEL TEMPLATES."/><p>{list.length} routes {(p||d)&&<a href="#/templates">· Clear filter</a>}</p>
  <div className="bento">{list.map(t=><a key={t.id} className="tile" style={photo(t.province)} href={'#/t/'+t.id}><em>{t.days} days</em><h3>{t.title}</h3><small>{t.by} · ${total(t)}</small><b>↗</b></a>)}</div>
  {!list.length&&<a className="btn" href="#/create">Create the first one</a>}</section>}

function RouteMap({stops,active}){
 const el=useRef(),m=useRef();const[full,setFull]=useState(false);
 useEffect(()=>{const mp=m.current=L.map(el.current);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors'}).addTo(mp);
  const pts=stops.filter(s=>s.lat).map(s=>[s.lat,s.lng]);
  if(pts.length){L.polyline(pts,{color:'#8cc820',weight:3}).addTo(mp);pts.forEach((x,i)=>L.marker(x,{icon:L.divIcon({className:'pin',html:i+1})}).addTo(mp));mp.fitBounds(pts,{padding:[30,30]})}else mp.setView([12.6,105],7);
  return()=>mp.remove()},[stops]);
 useEffect(()=>{const s=stops[active];if(s?.lat)m.current.panTo([s.lat,s.lng])},[active,stops]);
 useEffect(()=>{m.current.invalidateSize()},[full]);
 return <div className={'map '+(full?'full':'')}><div ref={el}/><button className="pill" onClick={()=>setFull(!full)}>{full?'× Close':'⛶ Full map'}</button></div>}

function Detail({t,saved,setSaved,setTrips,trips}){
 const[a,setA]=useState(0);if(!t)return <section className="wrap page"><h2>Route not found.</h2></section>;
 const has=saved.includes(t.id),used=trips.includes(t.id);
 return <section className="wrap page"><Head k={t.province} t={t.title}/><div className="detail"><ol>{t.stops.map((s,i)=><li key={i} className={'card '+(a===i?'on':'')} onClick={()=>setA(i)}><small>{s.time} · {s.type} · {s.price?'$'+s.price:'Free'}</small><h3>{i+1}. {s.name}</h3><p>{s.place}. {s.note}</p>{s.lat&&<a target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${s.lat}&mlon=${s.lng}#map=16/${s.lat}/${s.lng}`}>Open map</a>}</li>)}</ol>
  <RouteMap stops={t.stops} active={a}/>
  <aside className="card pass"><small>ROUTE PASS · PER PERSON</small><strong>${total(t)}</strong><p>Estimated total budget</p><p>Duration: {t.days} days<br/>Activities: {t.stops.length}</p>
  <button className="btn" onClick={()=>setTrips(used?trips:[...trips,t.id])}>{used?'✓ Added to My trips':'Use this template'}</button>
  <button className="btn ghost" onClick={()=>setSaved(has?saved.filter(x=>x!==t.id):[...saved,t.id])}>{has?'★ Saved':'☆ Save'}</button></aside></div></section>}

function Community({extra}){
 const all=[...templates,...extra].sort((a,b)=>b.uses-a.uses);
 return <section className="wrap page"><Head k="COMMUNITY" t="ROUTES PEOPLE ACTUALLY USE.">Sample figures for demonstration.</Head>
  <h2>THE PODIUM.</h2><div className="three">{all.slice(0,3).map((t,i)=><a key={t.id} className="card idea" style={{background:['#c6f95a','#cbb8f6','#ff7d68'][i]}} href={'#/t/'+t.id}><strong>{i+1}</strong><h3>{t.title}</h3>{t.uses} uses</a>)}</div>
  <div className="card pass"><small>BY THE NUMBERS</small><h2>{all.length} routes · {all.reduce((s,t)=>s+t.uses,0)} uses</h2></div>
  <table><thead><tr><th>#</th><th>Route</th><th>Province</th><th>Uses</th></tr></thead><tbody>{all.map((t,i)=><tr key={t.id} onClick={()=>go('/t/'+t.id)}><td>{i+1}</td><td>{t.title}</td><td>{t.province}</td><td>{t.uses}</td></tr>)}</tbody></table></section>}

function SignIn({setUser}){const[e,set]=useState('');return <section className="split"><div className="art"><Logo/><h2>REAL ROUTES FROM <span>PEOPLE WHO WENT.</span></h2><p>Find a plan, copy it into your trip, and share what worked.</p></div>
 <form className="card login" onSubmit={v=>{v.preventDefault();setUser(e);go('/')}}><h3>Sign in to TosDer</h3><p>Demo sign-in: no password, nothing is sent.</p><input type="email" required placeholder="Enter your email address" value={e} onChange={v=>set(v.target.value)}/><button className="btn dark">Continue</button></form></section>}

function Create({add}){return <section className="wrap page"><Head k="PLAN" t="CREATE A TEMPLATE."/><form className="card login" onSubmit={e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),id='u'+Date.now();add({id,title:f.title,province:f.province,days:+f.days,by:'You',uses:0,stops:f.stops.split('\n').filter(Boolean).map(n=>({name:n,time:'Any time',type:'Stop',place:f.province,price:0,note:''}))});go('/t/'+id)}}>
 <input name="title" required placeholder="Route title"/><select name="province">{provinces.map(p=><option key={p.name}>{p.name}</option>)}</select><input name="days" type="number" min="1" defaultValue="1"/><textarea name="stops" required rows="5" placeholder="One stop per line"/><button className="btn dark">Publish</button></form></section>}

function Trips({trips,saved,extra}){const all=[...templates,...extra];return <section className="wrap page"><Head k="PLAN" t="MY TRIPS."/>{[['In my trips',trips],['Saved',saved]].map(([l,ids])=><div key={l}><h3>{l}</h3>{ids.length?ids.map(i=>{const t=all.find(x=>x.id===i);return t&&<p key={i}><a href={'#/t/'+i}>{t.title} ↗</a></p>}):<p>Nothing yet. <a href="#/templates">Browse templates</a></p>}</div>)}</section>}

const Skeleton=()=><section className="wrap page" aria-busy="true"><div className="bento">{[0,1,2,3,4].map(i=><div key={i} className="tile sk"/>)}</div></section>;

function App(){
 const[loading,setLoading]=useState(false);
 const[hash,setHash]=useState(location.hash);
 useEffect(()=>{let timer;const f=()=>{clearTimeout(timer);setLoading(true);timer=setTimeout(()=>setLoading(false),350);setHash(location.hash);scrollTo(0,0)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);
 const[dark,setDark]=useStored('dark',true),[user,setUser]=useStored('user',null),[saved,setSaved]=useStored('saved',[]),[trips,setTrips]=useStored('trips',[]),[extra,setExtra]=useStored('extra',[]);
 useEffect(()=>{document.body.dataset.theme=dark?'dark':'light'},[dark]);
 const[path,qs]=hash.slice(2).split('?'),q=new URLSearchParams(qs),[page,id]=path.split('/');
 return <><Header {...{dark,setDark,user,setUser}} path={page}/><main>
  {loading?<Skeleton/>:page==='explore'?<Explore q={q}/>:page==='templates'?<Templates q={q} extra={extra}/>:page==='t'?<Detail key={id} t={[...templates,...extra].find(t=>t.id===id)} {...{saved,setSaved,trips,setTrips}}/>:page==='community'?<Community extra={extra}/>:page==='signin'?<SignIn setUser={setUser}/>:page==='create'?<Create add={t=>setExtra([...extra,t])}/>:page==='trips'?<Trips {...{trips,saved,extra}}/>:<Home/>}</main>
  <footer><div className="scene">{['Phnom Penh','Kep','Siem Reap','Kratie','Mondulkiri'].map(n=><a key={n} style={photo(n)} href={'#/explore?p='+n}><span>📍 {n}</span></a>)}</div><div className="stat"><strong>25</strong> Provinces of Cambodia</div><div className="row"><Logo/><a href="#/explore">Destinations</a><a href="#/templates">Travel templates</a><a href="#/community">Community</a><a href="#/trips">My trips</a><a href="#/create">Create a template</a></div><p className="km">ស្វែងរកកម្ពុជា · Discover Cambodia. Travel together.</p></footer>
  <button className="up btn" onClick={()=>scrollTo({top:0,behavior:'smooth'})} aria-label="Back to top">↑</button></>}
createRoot(document.getElementById('root')).render(<App/>);
