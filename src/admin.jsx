import React,{useState} from 'react';
import {cover as covers,getContent,saveContent,discardContent,hasDraft,isContent} from './content';
import {FileButton,shrink} from './gallery';
import './admin.css';

// Only this email can open the dashboard. The live site also requires Google sign-in,
// because the demo sign-in does not check who the person is.
const ADMIN='seangheng2006@gmail.com';
export const isAdmin=u=>{if(!u)return false;
 const email=u.id.startsWith('google:')?u.email:import.meta.env.DEV&&u.id.startsWith('demo:')?u.id.slice(5):'';
 return email?.toLowerCase()===ADMIN};
// Shows the whole photo: the first source that loads
function Banner({srcs}){const list=srcs.filter(Boolean),[i,setI]=useState(0);
 return list[i]?<img className="adm-shot" src={list[i]} alt="Angkor Wat, Siem Reap" onError={()=>setI(n=>n+1)}/>:null}

const tabs=['Overview','Routes','Provinces','Categories','Places','Accounts','Publish'];
const newId=p=>p+Date.now().toString(36);
const merge=(a,b)=>[...a,...b.filter(x=>!a.some(y=>y.id===x.id))];
const emptyStop={time:'9:00 AM',name:'',type:'Attraction',place:'',price:0,lat:'',lng:'',note:'',q:''};

const Field=({label,value,onChange,area,options,...p})=><label className={area?'wide':''}>{label}
 {options?<select value={value??''} onChange={e=>onChange(e.target.value)}>{options.map(o=><option key={o.value??o} value={o.value??o}>{o.label??o}</option>)}</select>
 :area?<textarea rows="3" value={value??''} onChange={e=>onChange(e.target.value)} {...p}/>
 :<input value={value??''} onChange={e=>onChange(e.target.value)} {...p}/>}</label>;

function Photos({list,max=6,onChange,onError}){
 const[link,setLink]=useState('');
 const add=urls=>onChange([...list,...urls].slice(-max));
 return <div className="wide"><span>{max>1?'Photos':'Cover photo'}</span>
  <div className="row"><FileButton onFiles={async f=>{try{add(await Promise.all(f.map(shrink)))}catch{onError('That file could not be read as a photo.')}}}>Upload</FileButton>
   <input aria-label="Photo link" placeholder="or paste a link: https://" value={link} onChange={e=>setLink(e.target.value)}/>
   <button type="button" className="pill" onClick={()=>{if(!/^https?:\/\/\S+$/i.test(link.trim()))return onError('Enter a full link starting with https://');add([link.trim()]);setLink('')}}>Add link</button></div>
  <div className="adm-shots">{list.map((u,i)=><button type="button" key={i} aria-label={'Remove photo '+(i+1)} onClick={()=>onChange(list.filter((_,k)=>k!==i))}><img src={u} alt=""/><span>×</span></button>)}</div></div>}

const icons={Overview:'M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z',Routes:'M6 19a2 2 0 100-4 2 2 0 000 4zM18 9a2 2 0 100-4 2 2 0 000 4zM8 17h7a3 3 0 000-6H9a3 3 0 010-6h7',Provinces:'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',Categories:'M3 11V3h8l10 10-8 8zM7.5 7.5h.01',Places:'M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4',Accounts:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6',Publish:'M12 16V4M7 9l5-5 5 5M4 20h16'};
const Ic=({n})=><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[n]}/></svg>;

function Grid({rows,cols,pic,icon,onAdd,addLabel,onEdit,onDelete}){
 const[q,setQ]=useState('');
 const shown=rows.filter(r=>cols.map(c=>c[1](r)).join(' ').toLowerCase().includes(q.toLowerCase()));
 return <><div className="adm-bar"><input aria-label="Search" placeholder="Search" value={q} onChange={e=>setQ(e.target.value)}/><small>{shown.length} of {rows.length}</small></div>
  <div className="adm-cards">{onAdd&&<button className="adm-add" onClick={onAdd}><b>+</b>{addLabel}</button>}
   {shown.map((r,i)=><article key={r.id||r.name||i}>{pic&&<div className="adm-pic" style={pic(r)}/>}{icon&&<span className="adm-ico" style={{'--h':[...String(cols[0][1](r))].reduce((a,x)=>a+x.charCodeAt(0),0)%360}}>{icon(r)}</span>}<div className="adm-body"><h3>{cols[0][1](r)}</h3><dl>{cols.slice(1).map(c=><div key={c[0]}><dt>{c[0]}</dt><dd>{c[1](r)??'–'}</dd></div>)}</dl></div>
    <div className="adm-acts"><button onClick={()=>onEdit(r)}>Edit</button><button className="danger" onClick={()=>onDelete(r)}>Delete</button></div></article>)}</div>
  {!shown.length&&<p className="adm-empty">{rows.length?'Nothing matches that search.':'Nothing here yet.'}</p>}</>}

export default function Admin({heroWiki,photo,user,extra,setExtra,local,setLocal,data,setData,changed}){
 const[tab,setTab]=useState('Overview'),[draft,setDraft]=useState(null),[msg,setMsg]=useState(null);
 if(!isAdmin(user))return <section className="wrap page"><div className="card gate"><h3>{user?'This account is not an admin':'Sign in as an admin'}</h3><p>Only the site owner can open this page.</p>
  <p><b>Signed in as:</b> {user?user.email||(user.id.startsWith('demo:')?user.id.slice(5)+' (demo sign-in)':user.name+' (no email saved, sign out and in again)'):'nobody'}<br/>
  <b>Mode:</b> {import.meta.env.DEV?'development':'live build (Google sign-in required)'}<br/>
  <b>Google sign-in:</b> {import.meta.env.VITE_GOOGLE_CLIENT_ID?'set up':'not set up (no VITE_GOOGLE_CLIENT_ID)'}</p><a className="btn" href="#/signin">Sign in</a></div></section>;

 const c=getContent();
 const routes=merge(c.templates,extra),places=merge(c.places,local);
 const ok=text=>setMsg({text}),fail=text=>setMsg({bad:true,text});
 const save=(next,text='Saved.')=>{if(!saveContent(next)){fail('Browser storage is full. Remove some uploaded photos and try again.');return false}changed();ok(text);return true};
 const open=d=>{setMsg(null);setDraft(d)};
 const close=()=>setDraft(null);
 const set=k=>v=>setDraft(d=>({...d,[k]:v}));
 const eachAccount=f=>setData(d=>Object.fromEntries(Object.entries(d).map(([k,m])=>[k,f({trips:[],saved:[],places:[],photos:{},...m})])));
 // Rename or delete across visitor-created items too
 const fixLocal=(f,g)=>{setExtra(extra.map(f));setLocal(local.map(g))};

 /* routes */
 const editRoute=t=>open({kind:'route',id:t?.id,title:'',province:c.provinces[0]?.name,cat:c.cats[0],days:1,by:user.name,uses:0,likes:0,blurb:'',...t,
  stops:(t?.stops||[emptyStop]).map((s,i)=>({...emptyStop,...s,from:t?i:null}))});
 const saveRoute=()=>{
  const{kind,...d}=draft;
  if(!d.title.trim())return fail('Give the route a title.');
  if(!d.stops.length||d.stops.some(s=>!s.name.trim()))return fail('Every route needs at least one stop, and every stop needs a name.');
  const stops=d.stops.map(({from,lat,lng,price,...s})=>{const has=lat!==''&&lng!==''&&lat!=null&&!isNaN(+lat)&&!isNaN(+lng);return{...s,price:Math.max(0,+price||0),...(has&&{lat:+lat,lng:+lng})}});
  const route={...d,id:d.id||newId('r'),title:d.title.trim(),days:Math.max(1,+d.days||1),uses:Math.max(0,+d.uses||0),likes:Math.max(0,+d.likes||0),stops};
  const inExtra=!c.templates.some(t=>t.id===route.id)&&extra.some(t=>t.id===route.id);
  if(inExtra){setExtra(extra.map(t=>t.id===route.id?route:t));ok('Saved.')}
  else if(!save({...c,templates:c.templates.some(t=>t.id===route.id)?c.templates.map(t=>t.id===route.id?route:t):[...c.templates,route]}))return;
  // Visitor photos are stored by stop position, so move them with their stops
  if(d.id)eachAccount(m=>{const photos=Object.fromEntries(Object.entries(m.photos).filter(([k])=>!k.startsWith(route.id+':')));
   d.stops.forEach((s,i)=>{const old=s.from!=null&&m.photos[route.id+':'+s.from];if(old)photos[route.id+':'+i]=old});return{...m,photos}});
  close()};
 const deleteRoute=t=>{if(!confirm(`Delete the route "${t.title}"?`))return;
  if(c.templates.some(x=>x.id===t.id)&&!save({...c,templates:c.templates.filter(x=>x.id!==t.id)},'Route deleted.'))return;
  setExtra(extra.filter(x=>x.id!==t.id));
  eachAccount(m=>({...m,trips:m.trips.filter(x=>x!==t.id),saved:m.saved.filter(x=>x!==t.id),photos:Object.fromEntries(Object.entries(m.photos).filter(([k])=>!k.startsWith(t.id+':')))}));ok('Route deleted.')};

 /* provinces */
 const editProvince=p=>open({kind:'province',old:p?.name,name:'',cat:c.cats[0],km:'',region:'',desc:'',image:'',...p,wiki:(p?.wiki||[]).join('\n')});
 const saveProvince=()=>{
  const{kind,old,...d}=draft,name=d.name.trim();
  if(!name)return fail('Give the province a name.');
  if(c.provinces.some(p=>p.name!==old&&p.name.toLowerCase()===name.toLowerCase()))return fail('A province with that name already exists.');
  const p={...d,name,wiki:d.wiki.split('\n').map(x=>x.trim()).filter(Boolean)};
  const to=x=>x===old?name:x,move=t=>({...t,province:to(t.province),...(t.also&&{also:t.also.map(to)})}),movePlace=x=>({...x,province:to(x.province)});
  const next={...c,provinces:old?c.provinces.map(x=>x.name===old?p:x):[...c.provinces,p],templates:c.templates.map(move),places:c.places.map(movePlace)};
  if(!save(next))return;
  if(old&&old!==name)fixLocal(move,movePlace);
  close()};
 const used=name=>({r:routes.filter(t=>t.province===name||t.also?.includes(name)).length,p:places.filter(x=>x.province===name).length});
 const deleteProvince=p=>{const{r,p:n}=used(p.name);
  if(r||n)return fail(`${p.name} still has ${r} route(s) and ${n} place(s). Move or delete them first.`);
  if(c.provinces.length<2)return fail('Keep at least one province.');
  if(confirm(`Delete the province "${p.name}"?`))save({...c,provinces:c.provinces.filter(x=>x.name!==p.name)},'Province deleted.')};

 /* categories */
 const saveCat=()=>{const{old}=draft,name=draft.name.trim();
  if(!name)return fail('Give the category a name.');
  if(c.cats.some(x=>x!==old&&x.toLowerCase()===name.toLowerCase()))return fail('That category already exists.');
  const move=x=>x.cat===old&&old?{...x,cat:name}:x;
  if(!save({...c,cats:old?c.cats.map(x=>x===old?name:x):[...c.cats,name],provinces:c.provinces.map(move),templates:c.templates.map(move),places:c.places.map(move)}))return;
  if(old)fixLocal(move,move);
  close()};
 const catUse=n=>[...c.provinces,...routes,...places].filter(x=>x.cat===n).length;
 const deleteCat=({name})=>{if(catUse(name))return fail(`"${name}" is used by ${catUse(name)} item(s). Change their category first.`);
  if(c.cats.length<2)return fail('Keep at least one category.');
  if(confirm(`Delete the category "${name}"?`))save({...c,cats:c.cats.filter(x=>x!==name)},'Category deleted.')};

 /* places */
 const editPlace=x=>open({kind:'place',name:'',province:c.provinces[0]?.name,cat:c.cats[0],note:'',...x,images:x?.images||(x?.image?[x.image]:[])});
 const savePlace=()=>{const{kind,image,...d}=draft;
  if(!d.name.trim())return fail('Give the place a name.');
  const p={...d,name:d.name.trim(),id:d.id||Date.now()};
  if(!c.places.some(x=>x.id===p.id)&&local.some(x=>x.id===p.id)){if(!setLocal(local.map(x=>x.id===p.id?p:x)))return fail('Browser storage is full.');ok('Saved.')}
  else if(!save({...c,places:c.places.some(x=>x.id===p.id)?c.places.map(x=>x.id===p.id?p:x):[p,...c.places]}))return;
  close()};
 const deletePlace=p=>{if(!confirm(`Delete the place "${p.name}"?`))return;
  if(c.places.some(x=>x.id===p.id)&&!save({...c,places:c.places.filter(x=>x.id!==p.id)},'Place deleted.'))return;
  setLocal(local.filter(x=>x.id!==p.id));eachAccount(m=>({...m,places:m.places.filter(x=>x!==p.id)}));ok('Place deleted.')};

 /* accounts */
 const accounts=Object.entries(data).map(([id,m])=>({id,trips:[],saved:[],places:[],photos:{},...m}));
 const saveAccount=()=>{const{kind,id,...m}=draft;setData({...data,[id]:m});ok('Saved.');close()};
 const deleteAccount=a=>{if(!confirm(`Delete all trips, saved routes and photos for ${a.id}?`))return;const d={...data};delete d[a.id];setData(d);ok('Account data deleted.')};
 const Checks=({title,field,items})=><fieldset key={field} className="wide"><legend>{title}</legend>{items.map(([id,label])=><label key={id} className="check"><input type="checkbox" checked={draft[field].includes(id)} onChange={e=>set(field)(e.target.checked?[...draft[field],id]:draft[field].filter(x=>x!==id))}/>{label}</label>)}{!items.length&&<small>None yet.</small>}</fieldset>;

 /* publish */
 const download=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({...c,templates:routes,places},null,1)],{type:'application/json'}));
  const a=Object.assign(document.createElement('a'),{href:url,download:'content.json'});a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 const restore=async f=>{if(!f)return;
  try{const next=JSON.parse(await f.text());if(!isContent(next))throw 0;if(confirm('Replace the current site content with this file?'))save(next,'File imported.')}catch{fail('That file is not a content.json from this dashboard.')}};

 const setStop=(i,k)=>v=>set('stops')(draft.stops.map((s,n)=>n===i?{...s,[k]:v}:s));
 const move=(i,d)=>{const s=[...draft.stops];[s[i],s[i+d]]=[s[i+d],s[i]];set('stops')(s)};
 const provinceNames=c.provinces.map(p=>p.name);
 const forms={
  route:['route',saveRoute,()=><>
   <Field label="Title" value={draft.title} onChange={set('title')}/><Field label="Creator" value={draft.by} onChange={set('by')}/>
   <Field label="Province" options={provinceNames} value={draft.province} onChange={set('province')}/>
   <Field label="Category" options={[{value:'',label:'None'},...c.cats]} value={draft.cat||''} onChange={set('cat')}/>
   <Field label="Days" type="number" min="1" value={draft.days} onChange={set('days')}/><Field label="Uses" type="number" min="0" value={draft.uses} onChange={set('uses')}/>
   <Field label="Likes" type="number" min="0" value={draft.likes} onChange={set('likes')}/>
   <Field label="Description" area value={draft.blurb} onChange={set('blurb')}/>
   <h3 className="wide">Stops</h3>
   {draft.stops.map((s,i)=><fieldset key={i} className="wide adm-grid"><legend>Stop {i+1}</legend>
    {[['Name','name'],['Time','time'],['Type','type'],['Address','place'],['Price (USD)','price'],['Latitude','lat'],['Longitude','lng'],['Photo search words','q']].map(([l,k])=><Field key={k} label={l} value={s[k]} onChange={setStop(i,k)}/>)}
    <Field label="Note" area value={s.note} onChange={setStop(i,'note')}/>
    <div className="row wide"><button type="button" className="pill" disabled={!i} onClick={()=>move(i,-1)}>Move up</button><button type="button" className="pill" disabled={i===draft.stops.length-1} onClick={()=>move(i,1)}>Move down</button><button type="button" className="pill danger" onClick={()=>set('stops')(draft.stops.filter((_,n)=>n!==i))}>Remove stop</button></div></fieldset>)}
   <button type="button" className="pill" onClick={()=>set('stops')([...draft.stops,{...emptyStop,from:null}])}>Add stop</button></>],
  province:['province',saveProvince,()=><>
   <Field label="Name" value={draft.name} onChange={set('name')}/><Field label="Khmer name" value={draft.km} onChange={set('km')}/>
   <Field label="Region" value={draft.region} onChange={set('region')}/><Field label="Category" options={c.cats} value={draft.cat} onChange={set('cat')}/>
   <Field label="Description" area value={draft.desc} onChange={set('desc')}/>
   <Field label="Wikipedia article titles for photos, one per line" area value={draft.wiki} onChange={set('wiki')}/>
   <Photos max={1} list={draft.image?[draft.image]:[]} onChange={l=>set('image')(l[0]||'')} onError={fail}/>
   {!draft.origin&&<small className="wide">A new province appears in lists and search. The map has no shape for it.</small>}</>],
  cat:['category',saveCat,()=><Field label="Name" value={draft.name} onChange={set('name')}/>],
  place:['place',savePlace,()=><>
   <Field label="Name" value={draft.name} onChange={set('name')}/><Field label="Province" options={provinceNames} value={draft.province} onChange={set('province')}/>
   <Field label="Category" options={c.cats} value={draft.cat} onChange={set('cat')}/><Field label="Description" area value={draft.note} onChange={set('note')}/>
   <Photos list={draft.images} onChange={set('images')} onError={fail}/></>],
  account:['account data',saveAccount,()=><>
   {Checks({title:"Trips",field:"trips",items:routes.map(t=>[t.id,t.title])})}{Checks({title:"Saved routes",field:"saved",items:routes.map(t=>[t.id,t.title])})}
   {Checks({title:"Places in their trip",field:"places",items:places.map(p=>[p.id,p.name])})}
   {Object.entries(draft.photos).map(([k,l])=>l.length>0&&<Photos key={k} max={20} list={l} onChange={n=>set('photos')({...draft.photos,[k]:n})} onError={fail}/>)}</>]};

 const first=(user.name||'Admin').trim().split(' ').pop(),hour=new Date().getHours();
 const Face=()=>user.picture?<img className="adm-face" src={user.picture} alt="" referrerPolicy="no-referrer"/>:<i className="adm-face">{first[0].toUpperCase()}</i>;
 const heroCover=covers['Siem Reap'];
 const pages={
  Overview:<>
   <div className="adm-hero"><div><span className="km">សួស្តី</span><h1>Good {hour<12?'morning':hour<18?'afternoon':'evening'}, {first}</h1><p>You manage {routes.length} routes across {c.provinces.length} provinces.</p>
    <div className="row"><button className="btn" onClick={()=>editRoute()}>New route</button><button className="btn" onClick={()=>editPlace()}>New place</button></div></div><Banner srcs={[heroCover,'/photos/siem-reap.jpg',heroWiki]}/></div>
   <div className="adm-stats">{[['Routes',routes.length],['Provinces',c.provinces.length],['Categories',c.cats.length],['Places',places.length],['Accounts',accounts.length]].map(([k,v])=><button key={k} onClick={()=>setTab(k)}><Ic n={k}/><strong>{v}</strong><span>{k}</span></button>)}</div>
   <div className="adm-two"><div className="adm-panel"><h3>Routes by province</h3>{c.provinces.map(p=>[p.name,used(p.name).r]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([n,v])=><div className="adm-meter" key={n}><span>{n}</span><i><em style={{width:v/routes.length*100+'%'}}/></i><b>{v}</b></div>)}</div>
    <div className="adm-panel"><h3>Latest routes</h3>{routes.slice(-4).reverse().map(t=><button className="adm-recent" key={t.id} onClick={()=>{setTab('Routes');editRoute(t)}}><i style={photo(t.province)}/><span><b>{t.title}</b><small>{t.province}, {t.stops.length} stops</small></span></button>)}</div></div></>,
  Routes:<Grid key="r" pic={t=>photo(t.province)} rows={routes} addLabel="Add route" onAdd={()=>editRoute()} onEdit={editRoute} onDelete={deleteRoute} cols={[['Title',t=>t.title],['Province',t=>t.province],['Days',t=>t.days],['Stops',t=>t.stops.length],['Creator',t=>t.by]]}/>,
  Provinces:<Grid key="p" pic={p=>photo(p.name)} rows={c.provinces} addLabel="Add province" onAdd={()=>editProvince()} onEdit={editProvince} onDelete={deleteProvince} cols={[['Name',p=>p.name],['Khmer',p=>p.km],['Region',p=>p.region],['Category',p=>p.cat],['Routes',p=>used(p.name).r]]}/>,
  Categories:<Grid key="c" icon={()=><Ic n="Categories"/>} rows={c.cats.map(name=>({name}))} addLabel="Add category" onAdd={()=>open({kind:'cat',name:''})} onEdit={r=>open({kind:'cat',old:r.name,name:r.name})} onDelete={deleteCat} cols={[['Name',r=>r.name],['Used by',r=>catUse(r.name)]]}/>,
  Places:<Grid key="l" pic={p=>p.images?.[0]?{backgroundImage:`url("${p.images[0]}")`}:photo(p.province)} rows={places} addLabel="Add place" onAdd={()=>editPlace()} onEdit={editPlace} onDelete={deletePlace} cols={[['Name',p=>p.name],['Province',p=>p.province],['Category',p=>p.cat],['Added by',p=>p.owner||'Admin']]}/>,
  Accounts:<><p className="adm-note">Accounts appear here after they save something on this device.</p><Grid key="a" icon={a=>a.id.replace(/^\w+:/,'')[0].toUpperCase()} rows={accounts} onEdit={a=>open({kind:'account',...a})} onDelete={deleteAccount} cols={[['Account',a=>a.id],['Trips',a=>a.trips.length],['Saved',a=>a.saved.length],['Places',a=>a.places.length],['Photos',a=>Object.values(a.photos).flat().length]]}/></>,
  Publish:<div className="adm-publish">
   <article className="adm-step wide"><span className="adm-ico"><Ic n="Publish"/></span><div><h3>Show your changes to everyone</h3><p>Changes are saved in this browser only.</p>
    <ol><li>Download the file</li><li>Put it in the <code>public</code> folder</li><li>Push and deploy again</li></ol><button className="btn" onClick={download}>Download content.json</button></div></article>
   <article className="adm-step"><h3>Restore from a file</h3><label className="adm-drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();restore(e.dataTransfer.files[0])}}>
    <Ic n="Publish"/><b>Drop content.json here</b><small>or click to browse</small><input type="file" accept="application/json,.json" onChange={e=>{const f=e.target.files[0];e.target.value='';restore(f)}}/></label></article>
   <article className="adm-step"><h3>Discard changes</h3><p>Go back to the published content. Items visitors added in this browser stay.</p><span className="adm-state">{hasDraft()?'You have unpublished changes':'No unpublished changes'}</span>
    <button className="pill danger" disabled={!hasDraft()} onClick={()=>{if(!confirm('Discard all unpublished content changes?'))return;discardContent();changed();ok('Changes discarded.')}}>Discard changes</button></article></div>};

 const form=draft&&forms[draft.kind];
 return <div className="adm">
  <nav aria-label="Admin sections"><div className="adm-me"><Face/><span><b>{user.name}</b><small>Owner</small></span></div>
   {tabs.map(t=><button key={t} aria-current={tab===t?'page':undefined} onClick={()=>{setTab(t);close();setMsg(null)}}><Ic n={t}/>{t}</button>)}<a href="#/">Back to website</a></nav>
  <section><header><h2>{tab==='Overview'?'My dashboard':tab}</h2><small>{new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}</small></header>
   <main>{msg&&!form&&<p className={'adm-msg'+(msg.bad?' bad':'')} role={msg.bad?'alert':'status'}>{msg.text}</p>}{pages[tab]}</main></section>
  {form&&<aside className="adm-drawer" aria-label="Editor"><h3>{draft.id||draft.old?'Edit':'Add'} {form[0]}</h3>
   {msg&&<p className={'adm-msg'+(msg.bad?' bad':'')} role="alert">{msg.text}</p>}
   <form className="adm-grid" noValidate onSubmit={e=>{e.preventDefault();form[1]()}}>{form[2]()}<div className="adm-save wide"><button className="btn">Save</button><button type="button" className="pill" onClick={()=>{close();setMsg(null)}}>Cancel</button></div></form></aside>}
 </div>}
