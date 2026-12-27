import React,{createContext,useContext,useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './style.css';
import map from './map.json';
import {loadPhotos,landmarks} from './photos';
import {provinces,cats,mapNames,templates,total} from './data';
import {Gallery,FileButton,shrink} from './gallery';

const store=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
function useStored(k,d){const[v,set]=useState(()=>store(k,d));useEffect(()=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},[k,v]);return[v,set]}
const go=p=>{location.hash=p};
// false when browser storage is full
const fits=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const blankData={trips:[],saved:[],places:[],photos:{}};
const Account=createContext({});
const images=x=>x.images||(x.image?[x.image]:[]);
const days=n=>n+(n>1?' days':' day');
const hue=n=>[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%360;
// Put photos in public/photos, e.g. public/photos/siem-reap.jpg
let pics=store('pics',{});
const photo=n=>({backgroundImage:`linear-gradient(#0000 35%,#06170ecc),url(/photos/${n.toLowerCase().replaceAll(' ','-')}.jpg),${pics[n]?`url("${pics[n].url}"),`:''}linear-gradient(150deg,hsl(${hue(n)} 45% 62%),hsl(${hue(n)+50} 40% 22%))`});
const count=n=>templates.filter(t=>t.province===n).length;
const Logo=()=><a className="logo" href="#/"><i>T</i>tosder.</a>;

function Header({dark,setDark,path,user,signOut}){
 return <header className="nav"><Logo/>
  <nav>{[['explore','Explore'],['templates','Templates'],['community','Community']].map(([p,l])=><a key={p} href={'#/'+p} className={path===p?'on':''}>{l}</a>)}</nav>
  <div className="row"><button className="pill" onClick={()=>setDark(!dark)} aria-label="Toggle theme">{dark?'☾':'☀'}</button>
  <button className="pill" onClick={()=>go('/explore')} aria-label="Search">⌕</button>
  {user?<><a className="me" href="#/trips">{user.picture?<img src={user.picture} alt="" referrerPolicy="no-referrer"/>:<i>{user.name[0].toUpperCase()}</i>}My trips</a><button className="pill" onClick={signOut}>Sign out</button></>:<><a href="#/signin">Sign in</a><a className="btn" href="#/signin">Join TosDer ↗</a></>}</div>
 </header>}

const Icon=({d})=><svg className="ic" viewBox="0 0 24 24" aria-hidden="true"><path d={d}/></svg>;
function Dropdown({options,value,onChange,all,name,label}){
 const[open,setOpen]=useState(false),[own,setOwn]=useState(all?'':options[0]),box=useRef();
 const v=value??own,items=all?[['',all],...options.map(o=>[o,o])]:options.map(o=>[o,o]);
 useEffect(()=>{if(!open)return;const f=e=>{if(!box.current.contains(e.target))setOpen(false)};addEventListener('pointerdown',f);box.current.querySelector('[aria-selected=true]')?.focus();return()=>removeEventListener('pointerdown',f)},[open]);
 const close=()=>{setOpen(false);box.current.firstChild.focus()};
 const keys=e=>{if(e.key==='Escape')return close();if(e.key==='Tab')return setOpen(false);if(!['ArrowDown','ArrowUp'].includes(e.key))return;e.preventDefault();if(!open)return setOpen(true);
  const l=[...box.current.querySelectorAll('[role=option]')];l[(l.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:l.length-1))%l.length].focus()};
 return <div className={'drop'+(open?' open':'')} ref={box} onKeyDown={keys}>
  <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={()=>setOpen(!open)}><span>{v||all}</span><Icon d="M6 9l6 6 6-6"/></button>
  {name&&<input type="hidden" name={name} value={v}/>}
  {open&&<ul role="listbox">{items.map(([k,t])=><li key={t}><button type="button" role="option" aria-selected={k===v} onClick={()=>{setOwn(k);onChange?.(k);close()}}>{t}{k===v&&<Icon d="M5 12l5 5 9-10"/>}</button></li>)}</ul>}</div>}
const names=provinces.map(p=>p.name);

function Search({init={}}){
 const[f,set]=useState({q:'',p:'',c:'',...init});
 const up=k=>e=>set({...f,[k]:e.target.value});
 return <form className="card search" onSubmit={e=>{e.preventDefault();go('/explore?'+new URLSearchParams(f))}}>
  <h3>Where to next?</h3><div className="row">
  <input placeholder="Search a destination or province" value={f.q} onChange={up('q')}/>
  <Dropdown label="Province" all="All provinces" options={names} value={f.p} onChange={p=>set({...f,p})}/>
  <Dropdown label="Category" all="All categories" options={cats} value={f.c} onChange={c=>set({...f,c})}/>
  <button className="btn">Search →</button></div></form>}

// Moves crowded labels apart [x, y]
const nudge={'Phnom Penh':[-14,-7],'Kandal':[14,13],'Kep':[6,13],'Preah Sihanouk':[-8,0]};
function Atlas(){
 const[sel,set]=useState(null);const p=provinces.find(x=>x.name===sel),at=map.p.find(m=>(mapNames[m.n]||m.n)===sel);
 const pos=at&&{left:(at.x+5)/610*100+'%',top:(at.y+5)/(map.h+10)*100+'%'};
 return <div className="atlas"><div className="stage"><svg viewBox={`-5 -5 610 ${map.h+10}`}>
  {map.p.map(m=>{const n=mapNames[m.n]||m.n;return <g key={m.n} onClick={()=>set(n)} className={sel===n?'on':''} tabIndex="0" onKeyDown={e=>e.key==='Enter'&&set(n)}><path d={m.d}/><text x={m.x+(nudge[n]?.[0]||0)} y={m.y+(nudge[n]?.[1]||0)}>{n}</text></g>})}</svg>
  {p&&<div className={'card pop'+(at.x>330?' flip':'')+(at.y>map.h/2?' low':'')} style={pos}><button className="x" aria-label="Close" onClick={()=>set(null)}><Icon d="M7 7l10 10M17 7L7 17"/></button>
   <div className="ph" style={photo(p.name)}><em>{p.cat}</em></div>
   <h3><Icon d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4"/>{p.name}</h3>
   <dl><div><dt>Templates</dt><dd>{count(p.name)}</dd></div><div><dt>Places</dt><dd>{store('places',[]).filter(x=>x.province===p.name).length}</dd></div></dl>
   <div className="acts"><a className="btn" href={'#/explore?p='+p.name}>Explore ↗</a><a className="btn ghost" href={'#/templates?p='+p.name}>Browse</a></div></div>}</div>
  <small>Click a province on the map to see its details.</small>
  </div>}

const Tiles=({list})=><div className="bento">{list.map((p,i)=><a key={p.name} href={'#/templates?p='+p.name} className="tile" style={photo(p.name)}><em>{p.cat}</em><h3>{p.name}</h3><small>{landmarks[p.name]?.[0].split(',')[0]} · {count(p.name)} templates</small><b>↗</b></a>)}</div>;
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
  <p><b>{list.length}</b> destinations · <a href="#/add">+ Add a place</a></p><Places list={store('places',[]).filter(x=>x.name.toLowerCase().includes(t)&&(!p||x.province===p)&&(!c||x.cat===c))}/>{list.length?<Tiles list={list}/>:<p>No match. <a href="#/explore">Clear filters</a></p>}</section>}

function Templates({q,extra}){
 const p=q.get('p'),d=+q.get('d');
 const list=[...templates,...extra].filter(t=>(!p||t.province===p)&&(!d||t.days<=d));
 return <section className="wrap page"><Head k="COMMUNITY ROUTES" t="TRAVEL TEMPLATES."/><p>{list.length} routes {(p||d)&&<a href="#/templates">· Clear filter</a>}</p>
  <div className="bento">{list.map(t=><a key={t.id} className="tile" style={photo(t.province)} href={'#/t/'+t.id}><em>{t.days} days</em><h3>{t.title}</h3><small>{t.by} · ${total(t)}</small><b>↗</b></a>)}</div>
  {!list.length&&<a className="btn" href="#/create">Create the first one</a>}</section>}

function RouteMap({stops,active}){
 const el=useRef(),m=useRef(),marks=useRef([]);const[full,setFull]=useState(false);
 const n=stops.filter(s=>s.lat).length;
 useEffect(()=>{const mp=m.current=L.map(el.current,{zoomControl:false});L.control.zoom({position:'bottomright'}).addTo(mp);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors'}).addTo(mp);
  const pts=stops.filter(s=>s.lat).map(s=>[s.lat,s.lng]);
  marks.current=stops.map((s,i)=>s.lat&&L.marker([s.lat,s.lng],{icon:L.divIcon({className:'pin',html:`<span><em>${i+1}</em></span>`,iconSize:[30,30]})}).addTo(mp));
  if(pts.length){L.polyline(pts,{color:'#193524',weight:7,opacity:.85}).addTo(mp);L.polyline(pts,{color:'#c6f95a',weight:3,dashArray:'8 8'}).addTo(mp);mp.fitBounds(pts,{padding:[40,40]})}else mp.setView([12.6,105],7);
  return()=>mp.remove()},[stops]);
 useEffect(()=>{marks.current.forEach((k,i)=>{if(!k)return;k.getElement().classList.toggle('on',i===active);k.setZIndexOffset(i===active?1000:0)});const s=stops[active];if(s?.lat)m.current.panTo([s.lat,s.lng])},[active,stops]);
 useEffect(()=>{m.current.invalidateSize()},[full]);
 return <div className={'card map '+(full?'full':'')}>
  <div className="maphead"><div><b>Route map</b><small>{n} of {stops.length} stops plotted</small></div><button className="pill" onClick={()=>setFull(!full)}>{full?'× Close':'⛶ Full map'}</button></div>
  <div className="canvas" ref={el}/><p className="now"><i>{active+1}</i>{stops[active]?.name}</p></div>}

function Detail({t}){
 const[a,setA]=useState(0),[err,setErr]=useState('');const{user,mine,toggle,addPhotos,removePhoto}=useContext(Account);
 if(!t)return <section className="wrap page"><h2>Route not found.</h2></section>;
 const has=mine.saved.includes(t.id),used=mine.trips.includes(t.id);
 const upload=async(key,files)=>{setErr('');try{const urls=await Promise.all(files.map(shrink));if(!addPhotos(key,urls))setErr('Browser storage is full. Remove some photos and try again.')}catch{setErr('That file could not be read as a photo.')}};
 return <section className="wrap page wide"><Head k={t.province} t={t.title}/>{err&&<p className="card warn" role="alert">{err}</p>}<div className="detail"><ol>{t.stops.map((s,i)=>{const key=t.id+':'+i;return <li key={i} className={'card stop '+(a===i?'on':'')} onClick={()=>setA(i)}>
   <Gallery title={s.name} term={s.q} own={mine.photos[key]} fallback={photo(t.province)} onRemove={n=>removePhoto(key,n)}>{user?<FileButton onFiles={f=>upload(key,f)}>+ Add photos</FileButton>:<a className="pill upload" href="#/signin">Sign in to add photos</a>}</Gallery>
   <div className="info"><div className="tags"><small>{s.time}</small><small>{s.type}</small><small className="price">{s.price?'$'+s.price:'Free'}</small></div><h3><i>{i+1}</i>{s.name}</h3><p>{s.place}. {s.note}</p>{s.lat&&<a className="maplink" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${s.lat}&mlon=${s.lng}#map=16/${s.lat}/${s.lng}`}>Open map ↗</a>}</div></li>})}</ol>
  <RouteMap stops={t.stops} active={a}/>
  <aside className="card pass"><small>ROUTE PASS · PER PERSON</small><strong>${total(t)}</strong><p>Estimated total budget</p><p>Duration: {days(t.days)}<br/>Activities: {t.stops.length}</p>
  <button className="btn" onClick={()=>toggle('trips',t.id)}>{used?'✓ In My trips (remove)':'Use this template'}</button>
  <button className="btn ghost" aria-pressed={has} onClick={()=>toggle('saved',t.id)}>{has?'★ Saved':'☆ Save'}</button>{!user&&<p className="hint">Sign in to keep trips in your own list.</p>}</aside></div></section>}

function Community({extra}){
 const all=[...templates,...extra].sort((a,b)=>b.uses-a.uses),uses=all.reduce((a,t)=>a+t.uses,0),max=Math.max(1,all[0]?.uses||0);
 const stats=[[all.length,'Published routes'],[uses,'Times used'],[new Set(all.map(t=>t.province)).size,'Provinces covered'],[all.reduce((a,t)=>a+t.stops.length,0),'Stops shared']];
 return <section className="wrap page">
  <div className="chero"><div><Head k="COMMUNITY" t="ROUTES PEOPLE ACTUALLY USE.">Plans shared by travelers, ranked by how often they are copied. Figures are sample data.</Head>
   <div className="row"><a className="btn" href="#/create">Share your route ↗</a><a className="btn ghost" href="#/templates">Browse all</a></div></div>
   <div className="collage" aria-hidden="true">{['Siem Reap','Kampot','Phnom Penh'].map(n=><div key={n} style={photo(n)}><span>{n}</span></div>)}</div></div>
  <h2 className="center">The podium</h2><div className="podium">{all.slice(0,3).map((t,i)=><a key={t.id} className={'place p'+(i+1)} href={'#/t/'+t.id}>
   <div className="shot" style={photo(t.province)}><i>{i===0?'👑':i+1}</i></div><h3>{t.title}</h3><small>{t.province} · by {t.by}</small><div className="block"><strong>{i+1}</strong>{t.uses} uses</div></a>)}</div>
  <div className="stats">{stats.map(([v,l])=><div key={l}><strong>{v}</strong>{l}</div>)}</div>
  <div className="card board"><h3>Leaderboard</h3>{all.map((t,i)=><a key={t.id} href={'#/t/'+t.id}><b>{i+1}</b><div className="thumb" style={photo(t.province)}/><div className="name">{t.title}<small>{t.province} · {t.days} {t.days>1?'days':'day'} · ${total(t)}</small></div><div className="bar"><span style={{width:t.uses/max*100+'%'}}/></div><em>{t.uses} uses</em></a>)}</div></section>}

const CLIENT_ID=import.meta.env.VITE_GOOGLE_CLIENT_ID;
function GoogleButton({onUser}){
 const el=useRef();
 useEffect(()=>{if(!CLIENT_ID)return;
  const start=()=>{google.accounts.id.initialize({client_id:CLIENT_ID,callback:r=>{
    const b=atob(r.credential.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'));
    const u=JSON.parse(new TextDecoder().decode(Uint8Array.from(b,c=>c.charCodeAt(0))));onUser({id:'google:'+u.sub,name:u.name||u.email,picture:u.picture})}});
   google.accounts.id.renderButton(el.current,{theme:'outline',size:'large',width:300,text:'continue_with'})};
  if(window.google?.accounts)return start();
  const sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.onload=start;document.head.appendChild(sc);
  return()=>{sc.onload=null}},[]);
 return CLIENT_ID?<div ref={el}/>:<DemoSignIn onUser={onUser}/>}
// Used only until VITE_GOOGLE_CLIENT_ID is set. It does not check who the person is.
function DemoSignIn({onUser}){
 const[name,setName]=useState(''),[email,setEmail]=useState('');
 return <form className="demo" onSubmit={e=>{e.preventDefault();const m=email.trim().toLowerCase();if(name.trim()&&m)onUser({id:'demo:'+m,name:name.trim()})}}>
  <input required aria-label="Name" placeholder="Your name" value={name} onChange={e=>setName(e.target.value)}/><input required type="email" aria-label="Email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)}/>
  <button className="btn">Continue</button><small>Demo sign-in: no password. Set VITE_GOOGLE_CLIENT_ID to use Google accounts.</small></form>}
function SignIn({signIn}){return <section className="split"><div className="art"><Logo/><h2>REAL ROUTES FROM <span>PEOPLE WHO WENT.</span></h2><p>Find a plan, copy it into your trip, and share what worked.</p></div>
 <div className="card login"><h3>Sign in to TosDer</h3><p>Pick up where you left off.</p><GoogleButton onUser={signIn}/></div></section>}

function AddPlace(){
 const blank={name:'',province:names[0],cat:cats[0],images:[],note:''};
 const[places,set]=useState(()=>store('places',[])),[f,setF]=useState(blank),[done,setDone]=useState(''),[link,setLink]=useState(''),[err,setErr]=useState('');
 const save=list=>{if(!fits('places',list))return false;set(list);return true};
 const push=urls=>setF(x=>({...x,images:[...x.images,...urls].slice(0,6)}));
 const addLink=()=>{if(/^https?:\/\/\S+$/i.test(link.trim())){push([link.trim()]);setLink('');setErr('')}else setErr('Enter a full link starting with https://')};
 const upload=async files=>{setErr('');try{push(await Promise.all(files.map(shrink)))}catch{setErr('That file could not be read as a photo.')}};
 const up=k=>v=>{setDone('');setF({...f,[k]:v?.target?v.target.value:v})};
 const submit=e=>{e.preventDefault();if(!f.name.trim())return;if(!save([{...f,id:Date.now()},...places]))return setErr('Browser storage is full. Use fewer photos or delete an old place.');setErr('');setDone(f.name);setF({...blank,province:f.province})};
 return <section className="wrap page"><Head k="PLAN" t="ADD A PLACE.">Share a spot worth the trip. The card on the right updates as you type.</Head><div className="builder">
  <form className="card form" onSubmit={submit}>
   <label>Place name<input required value={f.name} onChange={up('name')} placeholder="Banteay Srei"/></label>
   <div className="field">Province<Dropdown label="Province" options={names} value={f.province} onChange={up('province')}/></div>
   <div className="field">Category<div className="row">{cats.map(c=><button type="button" key={c} aria-pressed={f.cat===c} className="pill choice" onClick={()=>up('cat')(c)}>{c}</button>)}</div></div>
   <div className="field">Photos (optional, up to 6)<div className="row"><FileButton onFiles={upload}>+ Upload photos</FileButton><input className="grow" aria-label="Photo link" value={link} onChange={e=>setLink(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addLink()}}} placeholder="or paste a link: https://"/><button type="button" className="pill" onClick={addLink}>Add</button></div>
    {f.images.length>0&&<div className="thumbs">{f.images.map((u,n)=><button type="button" key={n} aria-label={'Remove photo '+(n+1)} className="del" onClick={()=>up('images')(f.images.filter((_,k)=>k!==n))}><img src={u} alt=""/><span>×</span></button>)}</div>}{err&&<p className="warn" role="alert">{err}</p>}</div>
   <label>Description<textarea rows="4" maxLength="200" value={f.note} onChange={up('note')} placeholder="What makes it worth visiting?"/><small className="count">{f.note.length}/200</small></label>
   <button className="btn">Add place +</button>{done&&<p className="ok" role="status">✓ {done} was added.</p>}</form>
  <aside className="card preview"><div className="cover" style={f.images[0]?{backgroundImage:`linear-gradient(#0000 35%,#06170ecc),url("${f.images[0]}")`,backgroundPosition:'center'}:photo(f.province)}><em>{f.cat}</em><div><small>📍 {f.province}</small><h3>{f.name||'Your place name'}</h3></div></div>
   <p className="empty">{f.note||'Your description appears here.'}</p></aside></div>
  <h3 className="mine">Your places ({places.length})</h3>{places.length?<Places list={places} remove={id=>save(places.filter(x=>x.id!==id))}/>:<p className="card empty">No places yet. Your first one will show up here.</p>}</section>}
function Places({list,remove}){
 const{mine,toggle}=useContext(Account);
 return <div className="three places">{list.map(x=>{const added=mine.places.includes(x.id);return <div key={x.id} className="card stop"><Gallery title={x.name} own={images(x)} fallback={photo(x.province)}/>
  <div className="info"><h3>{x.name}</h3><small>{x.province} · {x.cat}</small><p>{x.note}</p><div className="row"><button className={added?'pill':'btn'} onClick={()=>toggle('places',x.id)}>{added?'✓ In My trips (remove)':'+ Add to my trip'}</button>{remove&&<button className="pill" onClick={()=>remove(x.id)}>Delete</button>}</div></div></div>})}</div>}

function Create({add}){
 const{user}=useContext(Account);
 const[title,setTitle]=useState(''),[province,setProvince]=useState(names[0]),[days,setDays]=useState(1),[text,setText]=useState('');
 const stops=text.split('\n').filter(l=>l.trim()).map(l=>{const[name,price]=l.split('|');return{name:name.trim(),price:Math.max(0,+price||0),time:'Any time',type:'Stop',place:province,note:''}});
 const submit=e=>{e.preventDefault();if(!stops.length)return;const id='u'+Date.now();add({id,title:title.trim()||'My route',province,days,by:user?.name||'Guest traveler',uses:0,stops});go('/t/'+id)};
 return <section className="wrap page"><Head k="PLAN" t="CREATE A TEMPLATE.">Your route preview updates as you type.</Head><div className="builder">
  <form className="card form" onSubmit={submit}>
   <label>Route title<input required value={title} onChange={e=>setTitle(e.target.value)} placeholder="Temples and street food"/></label>
   <div className="two"><div className="field">Province<Dropdown label="Province" options={names} value={province} onChange={setProvince}/></div>
    <div className="field">Days<div className="step"><button type="button" aria-label="Fewer days" onClick={()=>setDays(Math.max(1,days-1))}>−</button><b>{days}</b><button type="button" aria-label="More days" onClick={()=>setDays(Math.min(30,days+1))}>+</button></div></div></div>
   <label>Stops<textarea required rows="6" value={text} onChange={e=>setText(e.target.value)} placeholder={'One stop per line, price optional\nAngkor Wat | 37\nOld Market | 5'}/></label>
   <button className="btn" disabled={!stops.length}>Publish route ↗</button></form>
  <aside className="card preview"><div className="cover" style={photo(province)}><em>{days} {days>1?'days':'day'}</em><div><small>📍 {province}</small><h3>{title||'Your route title'}</h3></div></div>
   {stops.length?<ol className="line">{stops.map((x,i)=><li key={i}><i>{i+1}</i>{x.name}<span>{x.price?'$'+x.price:'Free'}</span></li>)}</ol>:<p className="empty">Add your first stop to see it here.</p>}
   <div className="sum"><span>{stops.length} stops</span><b>${total({stops})}</b></div></aside></div></section>}

function Trips({extra}){
 const{user,mine,toggle}=useContext(Account);const all=[...templates,...extra];
 if(!user)return <section className="wrap page"><Head k="PLAN" t="MY TRIPS."/><div className="card gate"><h3>Sign in to see your trips</h3><p>Each account has its own list of trips and saved routes.</p><a className="btn" href="#/signin">Sign in ↗</a></div></section>;
 const pick=ids=>ids.map(i=>all.find(t=>t.id===i)).filter(Boolean);
 const trips=pick(mine.trips),saved=pick(mine.saved),places=store('places',[]).filter(x=>mine.places.includes(x.id));
 const grid=(list,kind)=>list.length?<div className="trips">{list.map(t=><article key={t.id} className="card trip"><a href={'#/t/'+t.id}><div className="cover" style={photo(t.province)}><em>{days(t.days)}</em><div><small>📍 {t.province}</small><h3>{t.title}</h3></div></div></a>
   <ol className="line">{t.stops.slice(0,3).map((s,i)=><li key={i}><i>{i+1}</i>{s.name}</li>)}</ol>{t.stops.length>3&&<small className="more">+ {t.stops.length-3} more stops</small>}
   <div className="sum"><span>{t.stops.length} stops</span><b>${total(t)}</b></div><div className="acts"><a className="btn" href={'#/t/'+t.id}>Open ↗</a><button className="pill" onClick={()=>toggle(kind,t.id)}>Remove</button></div></article>)}</div>
  :<div className="card gate"><p>Nothing here yet.</p><a className="btn" href="#/templates">Browse templates</a></div>;
 return <section className="wrap page"><Head k={user.name+'’s plan'} t="MY TRIPS."/>
  <div className="stats"><div><strong>{trips.length}</strong>Trips</div><div><strong>{trips.reduce((a,t)=>a+t.days,0)}</strong>Days planned</div><div><strong>${trips.reduce((a,t)=>a+total(t),0)}</strong>Budget per person</div><div><strong>{saved.length}</strong>Saved routes</div></div>
  <h3 className="mine">In my trips</h3>{grid(trips,'trips')}
  <h3 className="mine">My places ({places.length})</h3>{places.length?<Places list={places}/>:<p className="card empty">Add places from <a href="#/explore">Explore</a>.</p>}
  <h3 className="mine">Saved</h3>{grid(saved,'saved')}</section>}

const Skeleton=()=><section className="wrap page" aria-busy="true"><div className="bento">{[0,1,2,3,4].map(i=><div key={i} className="tile sk"/>)}</div></section>;

// [province, x, y in day art, y in night art] on a 1125px-wide image
const pins=[['Phnom Penh',180,22,93],['Kampot',352,52,122],['Kep',505,68,138],['Siem Reap',708,30,100],['Kratie',869,64,134],['Mondulkiri',996,42,112]];
const cols={Discover:[['Destinations','explore'],['Travel templates','templates'],['Community','community']],Plan:[['My trips','trips'],['Create a template','create'],['Add a place','add']],TosDer:[['Photo credits','credits'],['Sign in','signin']]};
function Footer({dark}){return <footer>
 <div className="scene"><img src={`/footer/${dark?'night':'day'}.jpg`} alt="Landmarks of Cambodia"/>
  {pins.map(([n,x,y,ny])=><a key={n} href={'#/explore?p='+n} aria-label={n} style={{left:x/11.25+'%',top:(dark?ny/250:y/187)*100+'%'}}/>)}</div>
 <div className="inner"><div className="stat"><svg viewBox={`-5 -5 610 ${map.h+10}`} aria-hidden="true">{map.p.map(m=><path key={m.n} d={m.d}/>)}</svg><div><strong>25</strong>Provinces<br/>of Cambodia</div></div>
  <div className="cols"><div><Logo/><p>Discover Cambodia through travel plans created by real travelers.<br/>Explore, customize, and make every journey your own.</p><p className="km">រីករាយក្នុងការធ្វើដំណើរកំសាន្ត<br/><small>DISCOVER CAMBODIA. TRAVEL TOGETHER.</small></p></div>
   {Object.entries(cols).map(([h,l])=><nav key={h}><b>{h.toUpperCase()}</b>{l.map(([t,to])=><a key={to} href={'#/'+to}>{t}</a>)}</nav>)}</div>
  <div className="end"><small>Engagement and creator stats are demonstration data.</small><a className="pill" href="#/create">Add your route ↗</a></div></div></footer>}

function Credits(){return <section className="wrap page"><Head k="TOSDER" t="PHOTO CREDITS.">Photos come from Wikipedia and Wikimedia Commons. Open each file for its author and license.</Head>
 <div className="card board">{Object.entries(pics).map(([n,x])=><a key={n} target="_blank" rel="noreferrer" href={'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(x.file)}><div className="thumb" style={photo(n)}/><div className="name">{n}<small>{x.place} · {x.file.replaceAll('_',' ')}</small></div>↗</a>)}</div></section>}

function App(){
 const[,setPics]=useState(0);
 useEffect(()=>{loadPhotos().then(x=>{pics=x;try{localStorage.setItem('pics',JSON.stringify(x))}catch{}setPics(1)}).catch(()=>{})},[]);
 const[loading,setLoading]=useState(false);
 const[hash,setHash]=useState(location.hash);
 useEffect(()=>{let timer;const f=()=>{clearTimeout(timer);setLoading(true);timer=setTimeout(()=>setLoading(false),350);setHash(location.hash);scrollTo(0,0)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);
 const[dark,setDark]=useStored('dark',true),[user,setUser]=useStored('session',null),[data,setData]=useStored('userData',{}),[extra,setExtra]=useStored('extra',[]);
 // Each account reads and writes only its own entry in userData
 const mine={...blankData,...(user&&data[user.id])};
 const pending=useRef(null);
 const write=(id,change)=>setData(d=>{const m={...blankData,...d[id]};return{...d,[id]:{...m,...change(m)}}});
 const toggle=(kind,item)=>{if(!user){pending.current={kind,item,back:location.hash};return go('/signin')}
  write(user.id,m=>({[kind]:m[kind].includes(item)?m[kind].filter(x=>x!==item):[...m[kind],item]}))};
 const setPhotos=(key,list)=>{const next={...data,[user.id]:{...mine,photos:{...mine.photos,[key]:list}}};if(!fits('userData',next))return false;setData(next);return true};
 const addPhotos=(key,urls)=>setPhotos(key,[...urls,...(mine.photos[key]||[])]);
 const removePhoto=(key,n)=>setPhotos(key,mine.photos[key].filter((_,i)=>i!==n));
 // After sign-in, finish what the visitor was trying to do
 const signIn=u=>{setUser(u);const p=pending.current;pending.current=null;
  if(p){write(u.id,m=>({[p.kind]:m[p.kind].includes(p.item)?m[p.kind]:[...m[p.kind],p.item]}));location.hash=p.back}else go('/trips')};
 const account={user,mine,toggle,addPhotos,removePhoto};
 useEffect(()=>{if(hash!=='#/signin'&&!user)pending.current=null},[hash]);
 useEffect(()=>{document.body.dataset.theme=dark?'dark':'light'},[dark]);
 const[path,qs]=hash.slice(2).split('?'),q=new URLSearchParams(qs),[page,id]=path.split('/');
 return <Account.Provider value={account}><Header {...{dark,setDark,user}} signOut={()=>{setUser(null);go('/')}} path={page}/><main>
  <div key={hash} className="enter">{loading?<Skeleton/>:page==='explore'?<Explore q={q}/>:page==='templates'?<Templates q={q} extra={extra}/>:page==='t'?<Detail key={id} t={[...templates,...extra].find(t=>t.id===id)}/>:page==='community'?<Community extra={extra}/>:page==='signin'?<SignIn signIn={signIn}/>:page==='create'?<Create add={t=>setExtra([...extra,t])}/>:page==='credits'?<Credits/>:page==='add'?<AddPlace/>:page==='trips'?<Trips extra={extra}/>:<Home/>}</div></main>
  <Footer dark={dark}/>
  <button className="up btn" onClick={()=>scrollTo({top:0,behavior:'smooth'})} aria-label="Back to top">↑</button></Account.Provider>}
createRoot(document.getElementById('root')).render(<App/>);
