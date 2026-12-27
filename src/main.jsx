import React,{createContext,useContext,useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './style.css';
import './theme.css';
import map from './map.json';
import {loadPhotos,landmarks} from './photos';
import {provinces,cats,mapNames,templates,total,info} from './data';
import {Gallery,FileButton,shrink} from './gallery';
import {names,cover,sitePlaces,loadContent} from './content';
import Admin,{isAdmin} from './admin';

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
const photo=n=>({backgroundImage:`linear-gradient(#0000 35%,#06170ecc),${cover[n]?`url("${cover[n]}"),`:''}url(/photos/${n.toLowerCase().replaceAll(' ','-')}.jpg),${pics[n]?`url("${pics[n].url}"),`:''}linear-gradient(150deg,hsl(${hue(n)} 45% 62%),hsl(${hue(n)+50} 40% 22%))`});
// Second view of the same province: public/photos/<name>-2.jpg, then a second landmark, then a close crop
const photo2=n=>{const own=`url(/photos/${n.toLowerCase().replaceAll(' ','-')}-2.jpg)`,alt=pics[n]?.alt,base=photo(n).backgroundImage;
 return{backgroundImage:alt?`${own},url("${alt.url}"),${base}`:`${own},${base}`,backgroundSize:alt?'cover':'auto,auto 190%,auto 190%,auto',backgroundPosition:'center'}};
const inProvince=(t,n)=>t.province===n||!!t.also?.includes(n);
const count=n=>templates.filter(t=>inProvince(t,n)).length;
// Logo picture: public/photos/logo.jpg. Without it, the "T" shows.
const logoFiles=['logo.jpg'];
function Logo(){
 const[i,setI]=useState(0),file=logoFiles[i];
 return <a className="logo" href="#/">{file?<img key={file} className="mark-img" src={'/photos/'+file} alt="" onError={()=>setI(n=>n+1)}/>:<i>T</i>}Tos Der Leng</a>}

function Header({dark,setDark,path,user,signOut}){
 return <header className="nav"><Logo/>
  <nav>{[['explore','Explore'],['templates','Templates'],['community','Community']].map(([p,l])=><a key={p} href={'#/'+p} className={path===p||(p==='templates'&&path==='t')?'on':''}>{l}</a>)}</nav>
  <div className="row"><button className="toggle" role="switch" aria-checked={dark} aria-label="Dark theme" onClick={()=>setDark(!dark)}><span>☀</span><span>☾</span></button>
  <button className="iconbtn" onClick={()=>go('/explore')} aria-label="Search">⌕</button>
  {isAdmin(user)&&<a href="#/admin">Admin</a>}{user?<><a className="me" href="#/trips">{user.picture?<img src={user.picture} alt="" referrerPolicy="no-referrer"/>:<i>{user.name[0].toUpperCase()}</i>}My trips</a><button className="pill" onClick={signOut}>Sign out</button></>:<><a href="#/signin">Sign in</a><a className="btn" href="#/signin">Join Tos Der Leng ↗</a></>}</div>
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

function Search({init={}}){
 const[f,set]=useState({q:'',p:'',c:'',...init});
 return <form className="card search" onSubmit={e=>{e.preventDefault();go('/explore?'+new URLSearchParams(f))}}>
  <div className="between"><h3>Where to next?</h3><small>Search the atlas by place, province, or mood.</small></div><div className="row">
  <input aria-label="Search" placeholder="⌕  Search a destination or province" value={f.q} onChange={e=>set({...f,q:e.target.value})}/>
  <Dropdown label="Province" all="All provinces" options={names} value={f.p} onChange={p=>set({...f,p})}/>
  <Dropdown label="Category" all="All categories" options={cats} value={f.c} onChange={c=>set({...f,c})}/>
  <button className="btn">Search →</button></div></form>}

// Moves crowded labels apart [x, y]
const nudge={'Kep':[9,8]};
function Atlas(){
 const{places}=useContext(Account);const[sel,set]=useState(null);const p=provinces.find(x=>x.name===sel),at=map.p.find(m=>(mapNames[m.n]||m.n)===sel);
 const pos=at&&{left:(at.x+5)/610*100+'%',top:(at.y+5)/(map.h+10)*100+'%'};
 return <div className="atlas"><div className="stage"><svg viewBox={`-5 -5 610 ${map.h+10}`}>
  {map.p.map(m=>{const n=mapNames[m.n]||m.n;return <g key={m.n} onClick={()=>set(n)} className={sel===n?'on':''} tabIndex="0" onKeyDown={e=>e.key==='Enter'&&set(n)}><path d={m.d}/><text x={m.x+(nudge[n]?.[0]||0)} y={m.y+(nudge[n]?.[1]||0)}>{n}</text></g>})}</svg>
  {p&&<div className={'card pop'+(at.x>330?' flip':'')+(at.y>map.h/2?' low':'')} style={pos}><button className="x" aria-label="Close" onClick={()=>set(null)}><Icon d="M7 7l10 10M17 7L7 17"/></button>
   <div className="ph" style={photo(p.name)}><em>{info[p.name][1]}</em></div>
   <h3><Icon d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4"/>{p.name}</h3><small className="km">{info[p.name][0]}</small><p className="desc">{info[p.name][2]}</p>
   <dl><div><dt>Templates</dt><dd>{count(p.name)}</dd></div><div><dt>Places</dt><dd>{places.filter(x=>x.province===p.name).length}</dd></div><div><dt>Uses</dt><dd>{templates.filter(t=>t.province===p.name).reduce((a,t)=>a+t.uses,0)}</dd></div></dl>
   <div className="acts"><a className="btn" href={'#/explore?p='+p.name}>Explore ↗</a><a className="btn ghost" href={'#/templates?p='+p.name}>Browse</a></div></div>}</div>
  <small>Click a province on the map to see its details.</small>
  </div>}

const plural=(n,w)=>n+' '+w+(n===1?'':'s');
const Tiles=({list,featured=true})=><div className={'bento'+(featured?'':' flat')}>{list.map((p,i)=><a key={p.name} href={'#/templates?p='+p.name} className="tile" style={photo(p.name)}><em>{p.cat}</em><span className="no">{String(i+1).padStart(2,'0')}</span><h3>{p.name}</h3>{i===0&&featured&&<p>{info[p.name][2]}</p>}<small>{plural(count(p.name),'community route')}</small><b>↗</b></a>)}</div>;
const Head=({k,t,o,children})=><div className="head"><small>● {k}</small><h2>{t}{o&&<> <span className="out">{o}</span></>}</h2>{children&&<p>{children}</p>}</div>;
const Crumb=({here})=><p className="crumb"><a href="#/">Home</a> / {here}</p>;
const Banner=({k,a,b,note,to,cta,stops,tone=''})=><a className={'banner '+tone} href={to}>
 <div className="copy"><small>{k}</small><h2>{a}<br/>{b}</h2><p>{note}</p><span className="cta">{cta} <i>→</i></span></div>
 <div className="trail" aria-hidden="true"><svg viewBox="0 0 400 200" preserveAspectRatio="none"><path d="M10 170C60 170 45 60 90 60S160 140 210 140 280 55 330 55 380 20 400 10"/></svg>
  {stops.map((n,i)=><figure key={n} className={'s'+(i+1)}><div style={photo(n)}/><figcaption><b>{i+1}</b>{n}</figcaption></figure>)}</div></a>;
const Avatar=({name,size=28})=><i className="avatar" style={{width:size,height:size,background:`hsl(${hue(name)} 45% 38%)`,fontSize:size*.38}}>{name.split(' ').map(x=>x[0]).join('').slice(0,2)}</i>;

function TripsShowcase(){
 const{mine,toggle}=useContext(Account);
 const[main,...rest]=templates.filter(t=>['temples','food','angkor','wander'].includes(t.id)).sort((a,b)=>b.uses-a.uses);
 const Mark=({t})=><button type="button" className="save" aria-pressed={mine.saved.includes(t.id)} aria-label={(mine.saved.includes(t.id)?'Remove from saved: ':'Save: ')+t.title} onClick={()=>toggle('saved',t.id)}>{mine.saved.includes(t.id)?'★':'☆'}</button>;
 return <section className="soft"><div className="wrap home"><div className="between end-align"><Head k="FROM OUR COMMUNITY" t="REAL TRIPS, REAL PEOPLE.">Routes with a creator, stops and a budget. Copy one and make it yours.</Head><a className="more-link" href="#/templates">Browse all templates <b>↗</b></a></div>
  <div className="showcase"><article className="card feature"><a className="pic" href={'#/t/'+main.id} style={photo(main.province)} aria-label={main.title}><span>📍 {main.province}</span></a>
    <div className="body"><div className="between"><small>FEATURED COMMUNITY ROUTE</small><Mark t={main}/></div><small>{days(main.days)} · ${total(main)}</small><h3><a href={'#/t/'+main.id}>{main.title}</a></h3><p>{main.blurb}</p>
     <div className="row"><Avatar name={main.by} size={36}/><span><small>CREATED BY</small><br/><b>{main.by}</b></span><small className="end-align-right">♡ {main.likes} · {main.uses} uses</small><a className="go" href={'#/t/'+main.id} aria-label={'Open '+main.title}>→</a></div></div></article>
   <div className="side">{rest.map(t=><div key={t.id} className="card mini"><a className="row grow" href={'#/t/'+t.id}><div className="thumb" style={photo(t.province)}/><span><small>{t.province}</small><b>{t.title}</b><small>{days(t.days)} · ${total(t)}</small></span></a><Mark t={t}/></div>)}
    <a className="card between" href="#/templates"><b>Browse every community route</b><span className="go">→</span></a></div></div></div></section>}

const moodIcons={Temples:'🛕',Beaches:'🏖️',Mountains:'⛰️',Nature:'🌿',Culture:'🎭',Food:'🍜',City:'🏙️',Adventure:'🧭'};
function PeopleAndMood(){return <section className="wrap home"><div className="between end-align"><Head k="DISCOVER BY STYLE" t="PLAN BY PEOPLE AND MOOD."/><a className="more-link" href="#/explore">Find more ideas <b>↗</b></a></div>
 <div className="people-mood"><a className="went" href="#/community"><span className="tag">◎ COMMUNITY FIRST</span><h3>GO WHERE THE COMMUNITY WENT.</h3><p>No ads, no algorithm. These are the routes travelers copied most.</p><div className="between"><span><strong>{String(templates.length).padStart(2,'0')}</strong>PUBLISHED ROUTES</span><b className="go">→</b></div></a>
  <div className="card moods"><h3>Choose a mood</h3><p>Pick a category and see the provinces that match it.</p><div className="row">{cats.map(c=><a key={c} className="pill" href={'#/explore?c='+c}><span aria-hidden="true">{moodIcons[c]||'📌'}</span> {c}</a>)}</div></div>
  <a className="polaroid2" href="#/explore?p=Kampot"><div style={photo('Kampot')}/><h3>Take the long way.</h3><small>Cambodia, beyond the temples.</small></a></div></section>}

const ideas=[
 {d:2,k:'A QUICK ESCAPE',t:'Temples before lunch.',p:'A dawn at Angkor, a market stop and time to rest in the heat.',at:'Siem Reap',where:'Siem Reap',c:'#c6f95a'},
 {d:4,k:'A LONG WEEKEND',t:'Two provinces, one pace.',p:'Enough time for temples, food and a slower second stop.',at:'Phnom Penh',where:'Phnom Penh · Siem Reap',c:'#cbb8f6'},
 {d:7,k:'A FULL WEEK',t:'Room to wander.',p:'River towns, the coast and days without a fixed plan.',at:'Kampot',where:'Kampot · Kep · Koh Rong',c:'#ff7d68'}];
function RouteIdeas(){return <section className="wrap home"><Head k="MATCH YOUR TIME" t="ROUTE IDEAS FOR YOU.">Pick the time you have. Each idea opens the routes that fit.</Head><div className="three ideas">
 {ideas.map(x=><a key={x.d} className="ticket" style={{'--accent':x.c}} href={'#/templates?d='+x.d}>
  <div className="ticket-photo" style={photo(x.at)}><small>{x.k}</small><span>📍 {x.where}</span></div>
  <div className="stub"><p className="num"><strong>{x.d}</strong>DAYS<br/>OR LESS</p><h3>{x.t}</h3><p>{x.p}</p>
   <div className="foot"><small>{plural(templates.filter(t=>t.days<=x.d).length,'route')} fit</small><b className="go">→</b></div></div></a>)}</div></section>}

// Wat Preah Keo Morokot (Silver Pagoda). Your own public/photos/pagoda.jpg wins; then Wikimedia Commons; then the drawing.
const commonsFiles=['Silver_Pagoda_National_Palace_Cambodia_0550.jpg','02-Silver_Pagoda_Royal_Palace-nX-7.jpg','Silverpagoda.jpg'];
const pagodaShots=[{src:'/photos/pagoda.jpg'},...commonsFiles.map(f=>({src:`https://commons.wikimedia.org/wiki/Special:FilePath/${f}?width=1200`,page:'https://commons.wikimedia.org/wiki/File:'+f})),{src:'/pagoda.svg',drawing:true}];
function Pagoda(){
 const[i,setI]=useState(0),x=pagodaShots[i];
 return <div className={'pagoda'+(x.drawing?' drawing':'')}><img key={x.src} src={x.src} alt="Wat Preah Keo Morokot, the Silver Pagoda in Phnom Penh" onError={()=>setI(n=>Math.min(n+1,pagodaShots.length-1))}/>
  <p>📍 Wat Preah Keo Morokot · Phnom Penh{x.page&&<a href={x.page} target="_blank" rel="noreferrer">Photo credit ↗</a>}</p></div>}

function Home(){return <>
 <div className="landing"><section className="hero"><div><small className="eyebrow">◎ DISCOVER CAMBODIA <span className="km">— រីករាយក្នុងការធ្វើដំណើរកំសាន្ត</span></small>
  <h1>CAMBODIA<br/>IS MADE<br/>TO BE<br/><span>EXPLORED.</span></h1>
  <p>Find places, follow community travel plans, and create your own route across Cambodia.</p>
  <div className="row"><a className="btn arrowed" href="#/explore">Start exploring <b>↗</b></a><a className="btn ghost" href="#/create">+ Create a template</a></div>
  <div className="row people">{['Dara Lim','Chenda Meas','Sovann Prak','Rithy Nou'].map(x=><Avatar key={x} name={x} size={30}/>)}<span><b>14 travelers exploring with Tos Der Leng</b><br/>Real places, real routes, shared by the community.</span></div></div>
  <Atlas/></section>
 <div className="wrap overlap"><Search/></div></div>
 <section className="wrap"><div className="between end-align"><Head k="EXPLORE DESTINATIONS" t="START YOUR JOURNEY.">From temple dawns to island afternoons. Start with one place, then find the routes travelers built around it.</Head><a className="more-link" href="#/explore">View all destinations <b>↗</b></a></div><Tiles list={provinces.slice(0,6)}/></section>
 <TripsShowcase/>
 <section className="band"><div className="wrap"><div className="between end-align"><Head k="HOW TOS DER LENG WORKS" t="TRAVEL YOUR" o="WAY.">A route is a starting point, not a rule book. Copy one, bend it around your own days, then leave a better version for the next traveler.</Head><a className="btn arrowed" href="#/templates">Browse routes <b>↗</b></a></div>
  <div className="three steps">{[['◎','Explore','Start with a place or a feeling. Browse destinations and see the routes travelers took.'],['☷','Customize','Copy a route into My Trips, then add your own places and photos.'],['⌯','Share','Publish your own version with costs and practical notes for the next traveler.']].map(([ic,t,p],i)=><div key={t} className="step-card"><i>{ic}</i><span>0{i+1}</span><h3>{t}</h3><p>{p}</p></div>)}</div>
  <small className="fine">Engagement counts are demonstration data.</small></div></section>
 <PeopleAndMood/>
 <RouteIdeas/>
 <section className="wrap"><div className="belong"><div><small>✎ YOUR TURN</small><h2>YOUR ROUTE<br/>BELONGS HERE.</h2><p>Turn the trip you already know into a template others can follow, with real stops, costs and small details.</p>
  <div className="row"><a className="btn dark arrowed" href="#/create">Create a template <b>↗</b></a><a className="btn ghost" href="#/templates">Start with a route</a></div></div><Pagoda/></div></section></>}

function Explore({q}){
 const{places}=useContext(Account);
 const t=(q.get('q')||'').toLowerCase(),p=q.get('p'),c=q.get('c');
 const list=provinces.filter(x=>x.name.toLowerCase().includes(t)&&(!p||x.name===p)&&(!c||x.cat===c));
 return <><section className="top"><div className="wrap between end-align"><div><Crumb here="Explore"/><Head k="THE ATLAS · CAMBODIA" t="START WITH A" o="PROVINCE.">All {provinces.length} provinces. Pick one, then find a route that passes through it.</Head></div>
   <div className="badge25"><div><strong>{provinces.length}</strong>PROVINCES</div><p><span className="km">រីករាយក្នុងការធ្វើដំណើរកំសាន្ត</span><br/>Pick a place. Find the route.<br/>Make it yours.</p></div></div></section>
  <section className="wrap lift"><Search key={q+''} init={Object.fromEntries(q)}/>
  <div className="between"><p><b className="big">{list.length}</b> destinations · <a href="#/add">+ Add a place</a></p><a className="more-link" href="#/templates">Browse all templates <b>↗</b></a></div>
  <Places list={places.filter(x=>x.name.toLowerCase().includes(t)&&(!p||x.province===p)&&(!c||x.cat===c))}/>
  {list.length?<Tiles list={list} featured={list.length>4}/>:<p className="card empty">No match. <a href="#/explore">Clear filters</a></p>}
  <Banner to="#/templates" cta="Browse templates" stops={['Siem Reap','Phnom Penh','Kampot']} k="THE ROUTE LIBRARY" a="FIND" b="A ROUTE." note="Community itineraries with days, stops and budgets."/></section></>}

function RouteCard({t}){
 const{mine,toggle}=useContext(Account);const has=mine.saved.includes(t.id);
 return <article className="tile route" style={photo(t.province)}><a className="cover-link" href={'#/t/'+t.id} aria-label={t.title}/><em>{t.cat||'Community'}</em>
  <button type="button" className="mark" aria-pressed={has} aria-label={has?'Remove from saved':'Save route'} onClick={()=>toggle('saved',t.id)}>{has?'★':'☆'}</button>
  <div className="chips"><span>📍 {t.province}</span><span>{days(t.days)}</span><span>${total(t)}</span></div><h3>{t.title}</h3>
  <div className="by"><Avatar name={t.by} size={24}/><small>by {t.by}</small><small className="end-align-right">♡ {t.likes||0} · {t.uses} uses</small><b>↗</b></div></article>}

function Templates({q,extra}){
 const all=[...templates,...extra];
 const[f,set]=useState({q:'',p:q.get('p')||'',c:'',d:q.get('d')?'Up to '+q.get('d')+' days':'',b:'',sort:'Trending'});
 const up=k=>v=>set(x=>({...x,[k]:v}));
 const max=+f.d.replace(/\D/g,''),cap=+f.b.replace(/\D/g,'');
 const list=all.filter(t=>(t.title+' '+t.province+' '+t.by).toLowerCase().includes(f.q.toLowerCase())&&(!f.p||inProvince(t,f.p))&&(!f.c||t.cat===f.c)&&(!max||t.days<=max)&&(!cap||total(t)<=cap))
  .sort((a,b)=>f.sort==='Lowest budget'?total(a)-total(b):f.sort==='Shortest'?a.days-b.days:b.uses-a.uses);
 return <><section className="top"><div className="wrap duo"><div><Crumb here="Templates"/><Head k="COMMUNITY ROUTES" t="TEMPLATES. REAL TRIPS," o="YOUR WAY.">Community-built itineraries with days, budgets and stops. Copy one, customize it and make it yours.</Head>
   <div className="row"><a className="btn dark" href="#/create">+ Create a template</a><a className="btn ghost" href="#/explore">Start with a place ↗</a></div></div>
   <div className="art-stack" aria-hidden="true"><div style={photo(f.p||'Siem Reap')}><span>📍 {f.p||'Siem Reap'}</span></div><div className="round" style={photo2(f.p||'Siem Reap')}/><p><strong>{String(all.length).padStart(2,'0')}</strong> COMMUNITY TEMPLATES</p></div></div></section>
  <section className="wrap lift"><div className="card filters"><input aria-label="Search templates" placeholder="⌕  Search templates by place, theme, or creator" value={f.q} onChange={e=>up('q')(e.target.value)}/>
   <div className="row"><Dropdown label="Province" all="All provinces" options={names} value={f.p} onChange={up('p')}/><Dropdown label="Category" all="All categories" options={cats} value={f.c} onChange={up('c')}/><Dropdown label="Duration" all="Any duration" options={['Up to 1 days','Up to 2 days','Up to 4 days','Up to 7 days']} value={f.d} onChange={up('d')}/><Dropdown label="Budget" all="Any budget" options={['Under $50','Under $100','Under $300']} value={f.b} onChange={up('b')}/><Dropdown label="Sort" options={['Trending','Lowest budget','Shortest']} value={f.sort} onChange={up('sort')}/></div></div>
  <div className="between"><p><b className="big">{String(list.length).padStart(2,'0')}</b> community itineraries</p><small>Budgets are estimates per person</small></div>
  {list.length?<div className="bento routes">{list.map(t=><RouteCard key={t.id} t={t}/>)}</div>:f.p&&!all.some(t=>inProvince(t,f.p))?<div className="card none"><div className="ph" style={photo(f.p)}/><div><h3>No routes in {f.p} yet</h3><p>{info[f.p][2]}</p><div className="row"><a className="btn" href={'#/create?p='+f.p}>Create the first one ↗</a><button type="button" className="pill" onClick={()=>up('p')('')}>Show all routes</button></div></div></div>:<p className="card empty">No routes match these filters.</p>}
  <Banner to="#/explore" tone="lime" cta="Explore places" stops={['Preah Sihanouk','Mondulkiri','Kep']} k="THE TEMPLATES ATLAS" a="START WITH" b="A PLACE." note="Pick a destination, then find the route that fits."/></section></>}

function RouteMap({stops,active}){
 const el=useRef(),m=useRef(),marks=useRef([]);const[full,setFull]=useState(false);
 const n=stops.filter(s=>s.lat).length;
 useEffect(()=>{if(!full)return;const f=e=>{if(e.key==='Escape')setFull(false)};addEventListener('keydown',f);return()=>removeEventListener('keydown',f)},[full]);
 useEffect(()=>{const mp=m.current=L.map(el.current,{zoomControl:false});L.control.zoom({position:'bottomright'}).addTo(mp);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors'}).addTo(mp);
  const pts=stops.filter(s=>s.lat).map(s=>[s.lat,s.lng]);
  marks.current=stops.map((s,i)=>s.lat&&L.marker([s.lat,s.lng],{icon:L.divIcon({className:'pin',html:`<span><em>${i+1}</em></span><label>${s.name.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')}</label>`,iconSize:[30,30]})}).addTo(mp));
  if(pts.length){L.polyline(pts,{color:'#193524',weight:7,opacity:.85}).addTo(mp);L.polyline(pts,{color:'#c6f95a',weight:3,dashArray:'8 8'}).addTo(mp);mp.fitBounds(pts,{padding:[40,40]})}else mp.setView([12.6,105],7);
  return()=>mp.remove()},[stops]);
 useEffect(()=>{marks.current.forEach((k,i)=>{if(!k)return;k.getElement().classList.toggle('on',i===active);k.setZIndexOffset(i===active?1000:0)});const s=stops[active];if(s?.lat)m.current.panTo([s.lat,s.lng])},[active,stops]);
 useEffect(()=>{m.current.invalidateSize();const pts=stops.filter(s=>s.lat).map(s=>[s.lat,s.lng]);if(full&&pts.length)m.current.fitBounds(pts,{padding:[80,80]})},[full]);
 return <div className={'card map '+(full?'full':'')}>
  <div className="maphead"><div><b>Route map</b><small>{n} of {stops.length} stops plotted</small></div><button className="pill" onClick={()=>setFull(!full)}>{full?'× Close':'⛶ Full map'}</button></div>
  <div className="canvas" ref={el}/><p className="now"><i>{active+1}</i>{stops[active]?.name}</p></div>}

const km=(a,b)=>{const r=Math.PI/180,x=(b.lng-a.lng)*r*Math.cos((a.lat+b.lat)*r/2),y=(b.lat-a.lat)*r;return Math.hypot(x,y)*6371};
function Detail({t,extra}){
 const[a,setA]=useState(0),[err,setErr]=useState('');const{user,mine,toggle,addPhotos,removePhoto}=useContext(Account);
 if(!t)return <section className="wrap page"><h2>Route not found.</h2></section>;
 const has=mine.saved.includes(t.id),used=mine.trips.includes(t.id);
 const legs=t.stops.slice(1).map((s,i)=>s.lat&&t.stops[i].lat?km(t.stops[i],s):null),dist=legs.reduce((x,y)=>x+(y||0),0);
 const more=[...templates,...extra].filter(x=>x.province===t.province&&x.id!==t.id).slice(0,3);
 const upload=async(key,files)=>{setErr('');try{const urls=await Promise.all(files.map(shrink));if(!addPhotos(key,urls))setErr('Browser storage is full. Remove some photos and try again.')}catch{setErr('That file could not be read as a photo.')}};
 return <section className="wrap page wide"><Crumb here={<><a href="#/templates">Templates</a> / {t.title}</>}/><Head k={t.province} t="The itinerary.">{t.title} · by {t.by}</Head>{err&&<p className="card warn" role="alert">{err}</p>}
  <div className="detail"><div><div className="card dayhead"><div><small>{t.days>1?days(t.days):'DAY 1'}</small><h3>{t.title}</h3><p>{t.blurb||'Follow the stops in order and adjust the times to suit you.'}</p></div><b>{plural(t.stops.length,'stop')}</b></div>
   <ol className="rail">{t.stops.map((s,i)=>{const key=t.id+':'+i;return <li key={i} className={a===i?'on':''}><i className="num">{String(i+1).padStart(2,'0')}</i>
    <div className="card stop" onClick={()=>setA(i)}><Gallery title={s.name} term={s.q} own={mine.photos[key]} fallback={photo(t.province)} onRemove={n=>removePhoto(key,n)}>{user?<FileButton onFiles={f=>upload(key,f)}>+ Add photos</FileButton>:<a className="pill upload" href="#/signin">Sign in to add photos</a>}</Gallery>
     <div className="info"><div className="tags"><small className="time">◷ {s.time}</small><small>{s.type}</small><small className="price">{s.price?'$'+s.price:'Free'}</small></div><h3><button type="button" className="pick" onClick={()=>setA(i)}>{s.name}</button></h3><small className="where">📍 {s.place}</small><p>{s.note}</p>{s.lat&&<a className="maplink" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${s.lat}&mlon=${s.lng}#map=16/${s.lat}/${s.lng}`}>Open map</a>}</div></div>
    {legs[i]!=null&&<small className="leg">⟶ Travel to next stop · ~{legs[i].toFixed(1)} km straight line</small>}</li>})}</ol></div>
  <div className="sticky"><RouteMap stops={t.stops} active={a}/><small className="fine">Lines are approximate straight lines, not road routes.</small></div>
  <div className="side"><aside className="card pass"><div className="between"><small>ROUTE PASS</small><small>PER PERSON</small></div><strong>${total(t)}</strong><p>Estimated total budget</p>
    <dl>{[['Duration',days(t.days)],['Activities',t.stops.length],['Approx. distance','~'+Math.round(dist)+' km'],['Sample uses',t.uses]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <button className="btn" onClick={()=>toggle('trips',t.id)}>{used?'✓ In My trips (remove)':'⧉ Use this template'}</button>
    <button className="btn ghost" aria-pressed={has} onClick={()=>toggle('saved',t.id)}>{has?'★ Saved':'☆ Save'}</button><p className="hint">{user?'The budget is an estimate, not a booking.':'Sign in to keep trips in your own list.'}</p></aside>
   {more.length>0&&<><div className="between"><b>More in {t.province}</b><a href={'#/templates?p='+t.province}>View all →</a></div>{more.map(x=><a key={x.id} className="card mini" href={'#/t/'+x.id}><div className="thumb" style={photo(x.province)}/><div><small>{x.province}</small><b>{x.title}</b><small>{days(x.days)} · ${total(x)}</small></div></a>)}</>}</div></div></section>}

function Community({extra}){
 const all=[...templates,...extra],by={};
 all.forEach(t=>{const c=by[t.by]??={name:t.by,uses:0,likes:0,routes:0};c.uses+=t.uses;c.likes+=t.likes||0;c.routes++});
 const top=Object.values(by).sort((a,b)=>b.uses-a.uses||b.likes-a.likes),used=[...all].sort((a,b)=>b.uses-a.uses).slice(0,4);
 return <><section className="top"><div className="wrap duo"><div><Crumb here="Community"/><span className="tag">🏆 THE COMMUNITY BOARD</span><h2 className="huge">ROUTES<br/>PEOPLE<br/>ACTUALLY <span className="circled">USE.</span></h2><p>The travelers behind the routes worth borrowing, ranked by how often their plans are copied.</p><small className="fine">Figures on this page are demonstration data.</small></div>
   <div className="collage" aria-hidden="true">{['Siem Reap','Kampot','Phnom Penh'].map(n=><div key={n} style={photo(n)}><span>{n}</span></div>)}</div></div></section>
  <section className="wrap board2"><div><Head k="TOP OF THE BOARD" t="THE PODIUM."/>
    <div className="podium">{top.slice(0,3).map((c,i)=><div key={c.name} className={'place p'+(i+1)}><h3>#{i+1}{i===0&&' 👑'}</h3><Avatar name={c.name} size={i?56:68}/><b>{c.name}</b><small>{plural(c.routes,'published route')}</small><dl>{['uses','routes','likes'].map(k=><div key={k}><dd>{c[k]}</dd><dt>{k}</dt></div>)}</dl></div>)}</div>
    <div className="card table"><h3>Creator leaderboard</h3><table><thead><tr><th>Rank</th><th>Creator</th><th>Templates</th><th>Likes</th><th>Uses</th></tr></thead><tbody>{top.slice(3).map((c,i)=><tr key={c.name}><td>{String(i+4).padStart(2,'0')}</td><td><span className="row"><Avatar name={c.name}/>{c.name}</span></td><td>{c.routes}</td><td>{c.likes}</td><td><b>{c.uses}</b></td></tr>)}</tbody></table></div></div>
   <div className="side"><div className="card numbers"><small>THE COMMUNITY</small><h3>BY THE NUMBERS.</h3>{[['Creators',top.length],['Published templates',all.length],['Template uses',all.reduce((a,t)=>a+t.uses,0)]].map(([k,v])=><p key={k}><span>{k}</span><b>{String(v).padStart(2,'0')}</b></p>)}</div>
    <div className="card board"><h3>Most used templates</h3>{used.map(t=><a key={t.id} href={'#/t/'+t.id}><div className="thumb" style={photo(t.province)}/><div className="name"><small>{t.province}</small>{t.title}<small>{days(t.days)} · {t.uses} uses</small></div>↗</a>)}</div></div></section></>}

const CLIENT_ID=import.meta.env.VITE_GOOGLE_CLIENT_ID;
function GoogleButton({onUser}){
 const el=useRef();
 useEffect(()=>{if(!CLIENT_ID)return;
  const start=()=>{google.accounts.id.initialize({client_id:CLIENT_ID,callback:r=>{
    const b=atob(r.credential.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'));
    const u=JSON.parse(new TextDecoder().decode(Uint8Array.from(b,c=>c.charCodeAt(0))));onUser({id:'google:'+u.sub,name:u.name||u.email,email:u.email_verified?u.email:undefined,picture:u.picture})}});
   google.accounts.id.renderButton(el.current,{theme:'outline',size:'large',width:300,text:'continue_with'})};
  if(window.google?.accounts)return start();
  const sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.onload=start;document.head.appendChild(sc);
  return()=>{sc.onload=null}},[]);
 return CLIENT_ID?<div ref={el}/>:<DemoSignIn onUser={onUser}/>}
// Used only until VITE_GOOGLE_CLIENT_ID is set. It does not check who the person is.
function DemoSignIn({onUser}){
 const[email,setEmail]=useState('');
 return <form className="demo" onSubmit={e=>{e.preventDefault();const m=email.trim().toLowerCase();if(m)onUser({id:'demo:'+m,name:m.split('@')[0]})}}>
  <label>Email address<input required type="email" placeholder="Enter your email address" value={email} onChange={e=>setEmail(e.target.value)}/></label>
  <button className="btn dark">Continue ▸</button><small>Demo sign-in: no password. Set VITE_GOOGLE_CLIENT_ID to use Google accounts.</small></form>}
function SignIn({signIn}){return <section className="auth"><div className="art"><div className="between"><Logo/><span className="tag ghost-tag">MADE FOR CAMBODIA</span></div>
  <div><span className="tag">● A COMMUNITY ATLAS OF CAMBODIA</span><h2>REAL ROUTES<br/>FROM <span>PEOPLE<br/>WHO WENT.</span></h2><p>Discover the places, routes and small details that make a trip worth taking, then make one yours.</p>
   <ul>{['Find a plan that matches your pace.','Copy it into your own trip.','Share the route that worked for you.'].map(x=><li key={x}><i>✓</i>{x}</li>)}</ul></div><small>Photography from the places themselves. Routes from travelers who went.</small></div>
  <div className="panel"><small className="eyebrow">● YOUR TOS DER LENG ACCOUNT</small><div className="card login"><h3>Sign in to Tos Der Leng</h3><p>Pick up where you left off.</p><GoogleButton onUser={signIn}/></div><a href="#/">← Back to Tos Der Leng</a></div></section>}

function AddPlace(){
 const{user,places,local,savePlaces}=useContext(Account);
 const blank={name:'',province:names[0],cat:cats[0],images:[],note:''};
 const[f,setF]=useState(blank),[done,setDone]=useState(''),[link,setLink]=useState(''),[err,setErr]=useState('');
 const push=urls=>setF(x=>({...x,images:[...x.images,...urls].slice(0,6)}));
 const addLink=()=>{if(/^https?:\/\/\S+$/i.test(link.trim())){push([link.trim()]);setLink('');setErr('')}else setErr('Enter a full link starting with https://')};
 const upload=async files=>{setErr('');try{push(await Promise.all(files.map(shrink)))}catch{setErr('That file could not be read as a photo.')}};
 const up=k=>v=>{setDone('');setF({...f,[k]:v?.target?v.target.value:v})};
 const submit=e=>{e.preventDefault();if(!user||!f.name.trim())return;if(!savePlaces([{...f,id:Date.now(),owner:user.id},...local]))return setErr('Browser storage is full. Use fewer photos or delete an old place.');setErr('');setDone(f.name);setF({...blank,province:f.province})};
 if(!user)return <section className="wrap page"><Head k="PLAN" t="ADD A PLACE."/><div className="card gate"><h3>Sign in to add a place</h3><p>Your places belong to your account, and only you can delete them.</p><a className="btn" href="#/signin">Sign in ↗</a></div></section>;
 const own=places.filter(x=>x.owner===user.id);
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
  <h3 className="mine">Your places ({own.length})</h3>{own.length?<Places list={own}/>:<p className="card empty">No places yet. Your first one will show up here.</p>}</section>}
function Places({list}){
 const{user,mine,toggle,removePlace}=useContext(Account);
 return <div className="three places">{list.map(x=>{const added=mine.places.includes(x.id);return <div key={x.id} className="card stop"><Gallery title={x.name} own={images(x)} fallback={photo(x.province)}/>
  <div className="info"><h3>{x.name}</h3><small>{x.province} · {x.cat}</small><p>{x.note}</p><div className="row"><button className={added?'pill':'btn'} onClick={()=>toggle('places',x.id)}>{added?'✓ In My trips (remove)':'+ Add to my trip'}</button>{user&&x.owner===user.id&&<button type="button" className="pill" onClick={()=>{if(confirm('Delete "'+x.name+'"?'))removePlace(x.id)}}>Delete</button>}</div></div></div>})}</div>}

function Create({add,initial}){
 const{user}=useContext(Account);
 const[title,setTitle]=useState(''),[province,setProvince]=useState(names.includes(initial)?initial:names[0]),[days,setDays]=useState(1),[text,setText]=useState('');
 const stops=text.split('\n').filter(l=>l.trim()).map(l=>{const[name,price]=l.split('|');return{name:name.trim(),price:Math.max(0,+price||0),time:'Any time',type:'Stop',place:province,note:''}});
 const submit=e=>{e.preventDefault();if(!stops.length)return;const id='u'+Date.now();add({likes:0,id,title:title.trim()||'My route',province,days,by:user?.name||'Guest traveler',uses:0,stops});go('/t/'+id)};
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
 const{user,mine,toggle,places:allPlaces}=useContext(Account);const all=[...templates,...extra];
 if(!user)return <section className="wrap page"><Head k="PLAN" t="MY TRIPS."/><div className="card gate"><h3>Sign in to see your trips</h3><p>Each account has its own list of trips and saved routes.</p><a className="btn" href="#/signin">Sign in ↗</a></div></section>;
 const pick=ids=>ids.map(i=>all.find(t=>t.id===i)).filter(Boolean);
 const trips=pick(mine.trips),saved=pick(mine.saved),places=allPlaces.filter(x=>mine.places.includes(x.id));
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
const cols={Discover:[['Destinations','explore'],['Travel templates','templates'],['Community','community']],Plan:[['My trips','trips'],['Create a template','create'],['Add a place','add']],'Tos Der Leng':[['Photo credits','credits'],['Sign in','signin']]};
function Footer({dark}){return <footer>
 <div className="scene"><img src={`/footer/${dark?'night':'day'}.jpg`} alt="Landmarks of Cambodia"/>
  {pins.map(([n,x,y,ny])=><a key={n} href={'#/explore?p='+n} aria-label={n} style={{left:x/11.25+'%',top:(dark?ny/250:y/187)*100+'%'}}/>)}</div>
 <div className="inner"><div className="stat"><svg viewBox={`-5 -5 610 ${map.h+10}`} aria-hidden="true">{map.p.map(m=><path key={m.n} d={m.d}/>)}</svg><div><strong>{provinces.length}</strong>Provinces<br/>of Cambodia</div></div>
  <div className="cols"><div><Logo/><p>Discover Cambodia through travel plans created by real travelers.<br/>Explore, customize, and make every journey your own.</p><p className="km">រីករាយក្នុងការធ្វើដំណើរកំសាន្ត<br/><small>DISCOVER CAMBODIA. TRAVEL TOGETHER.</small></p></div>
   {Object.entries(cols).map(([h,l])=><nav key={h}><b>{h.toUpperCase()}</b>{l.map(([t,to])=><a key={to} href={'#/'+to}>{t}</a>)}</nav>)}</div>
  <div className="end"><small>Engagement and creator stats are demonstration data.</small><a className="pill" href="#/create">Add your route ↗</a></div></div></footer>}

// Provinces that use our own file in public/photos, so no Wikimedia credit applies
const ownPhotos=['Kampot'];
function Credits(){return <section className="wrap page"><Head k="TOS DER LENG" t="PHOTO CREDITS.">Photos come from Wikipedia and Wikimedia Commons. Open each file for its author and license. Province outlines: geoBoundaries, from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a> (ODbL).</Head>
 <div className="card board">{Object.entries(pics).flatMap(([n,x])=>[...(ownPhotos.includes(n)?[]:[[n,x]]),...(x.alt?[[n,x.alt]]:[])]).map(([n,x])=><a key={n+x.file} target="_blank" rel="noreferrer" href={'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(x.file)}><div className="thumb" style={{backgroundImage:`url("${x.url}")`}}/><div className="name">{n}<small>{x.place} · {x.file.replaceAll('_',' ')}</small></div>↗</a>)}</div></section>}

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
 const[places,setPlaces]=useStored('places',[]);
 const allPlaces=[...sitePlaces,...places.filter(x=>!sitePlaces.some(y=>y.id===x.id))];
 const[,setVersion]=useState(0);
 const savePlaces=list=>{if(!fits('places',list))return false;setPlaces(list);return true};
 // Only the account that added a place can delete it
 const removePlace=id=>{const x=places.find(y=>y.id===id);if(!user||x?.owner!==user.id)return;savePlaces(places.filter(y=>y.id!==id));
  setData(d=>Object.fromEntries(Object.entries(d).map(([k,m])=>[k,{...m,places:(m.places||[]).filter(y=>y!==id)}])))};
 const account={user,mine,toggle,addPhotos,removePhoto,places:allPlaces,local:places,savePlaces,removePlace};
 const added=extra.filter(x=>!templates.some(y=>y.id===x.id));
 useEffect(()=>{if(hash!=='#/signin'&&!user)pending.current=null},[hash]);
 useEffect(()=>{document.body.dataset.theme=dark?'dark':'light'},[dark]);
 const[path,qs]=hash.slice(2).split('?'),q=new URLSearchParams(qs),[page,id]=path.split('/');
 const auth=page==='signin',admin=page==='admin';
 return <Account.Provider value={account}>{!auth&&<Header {...{dark,setDark,user}} signOut={()=>{setUser(null);go('/')}} path={page}/>}<main>
  <div key={hash} className="enter">{loading?<Skeleton/>:admin?<Admin heroWiki={pics['Siem Reap']?.url} photo={photo} user={user} extra={extra} setExtra={setExtra} local={places} setLocal={savePlaces} data={data} setData={setData} changed={()=>setVersion(v=>v+1)}/>:page==='explore'?<Explore q={q}/>:page==='templates'?<Templates q={q} extra={added}/>:page==='t'?<Detail key={id} extra={added} t={[...templates,...added].find(t=>t.id===id)}/>:page==='community'?<Community extra={added}/>:page==='signin'?<SignIn signIn={signIn}/>:page==='create'?<Create initial={q.get('p')} add={t=>setExtra([...extra,t])}/>:page==='credits'?<Credits/>:page==='add'?<AddPlace/>:page==='trips'?<Trips extra={added}/>:<Home/>}</div></main>
  {!auth&&!admin&&<Footer dark={dark}/>}
  <button className="up btn" onClick={()=>scrollTo({top:0,behavior:'smooth'})} aria-label="Back to top">↑</button></Account.Provider>}
loadContent().then(()=>createRoot(document.getElementById('root')).render(<App/>));
