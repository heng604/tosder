import React,{useEffect,useState} from 'react';

const cache={};
// Freely licensed photos from Wikimedia Commons for a search phrase
function commons(term){
 return cache[term]??=fetch('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',origin:'*',generator:'search',gsrnamespace:6,gsrlimit:12,gsrsearch:term+' filetype:bitmap',prop:'imageinfo',iiprop:'url|mime',iiurlwidth:960}))
  .then(r=>r.json()).then(d=>Object.values(d.query?.pages||{}).sort((a,b)=>a.index-b.index)
   .filter(p=>p.imageinfo?.[0].mime==='image/jpeg'&&!/map|plan|logo|flag|locator/i.test(p.title))
   .slice(0,6).map(p=>({url:p.imageinfo[0].thumburl,credit:p.imageinfo[0].descriptionurl})))
  .catch(()=>{delete cache[term];return[]})}

// Shrinks an uploaded photo so it fits in browser storage
export const shrink=file=>new Promise((ok,fail)=>{const img=new Image(),src=URL.createObjectURL(file);
 img.onload=()=>{const k=Math.min(1,900/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(src);ok(c.toDataURL('image/jpeg',.72))};
 img.onerror=()=>{URL.revokeObjectURL(src);fail()};img.src=src});

export const FileButton=({onFiles,children})=><label className="pill upload" onClick={e=>e.stopPropagation()}>{children}<input type="file" accept="image/*" multiple onChange={e=>{const f=[...e.target.files];e.target.value='';if(f.length)onFiles(f)}}/></label>;

export function Gallery({term,own=[],fallback,title,onRemove,children}){
 const[found,setFound]=useState([]),[i,setI]=useState(0),[big,setBig]=useState(false),[bad,setBad]=useState([]);
 useEffect(()=>{let live=true;if(term)commons(term).then(x=>live&&setFound(x));return()=>{live=false}},[term]);
 const list=[...own.map((url,n)=>({url,mine:n})),...found].filter(x=>!bad.includes(x.url));
 const at=list.length?Math.min(i,list.length-1):0,cur=list[at];
 const step=d=>setI((at+d+list.length)%list.length);
 useEffect(()=>{if(!big)return;const f=e=>{if(e.key==='Escape')setBig(false);if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)};addEventListener('keydown',f);return()=>removeEventListener('keydown',f)});
 const broken=()=>setBad(b=>[...b,cur.url]);
 const arrows=list.length>1&&<><button type="button" className="arrow prev" aria-label="Previous photo" onClick={()=>step(-1)}>‹</button><button type="button" className="arrow next" aria-label="Next photo" onClick={()=>step(1)}>›</button></>;
 return <div className="gallery" onClick={e=>e.stopPropagation()}>
  <div className="shotbox" style={cur?undefined:fallback}>{cur&&<img src={cur.url} alt={title} loading="lazy" onError={broken} onClick={()=>setBig(true)}/>}{arrows}{list.length>0&&<span className="counter">{at+1} / {list.length}</span>}</div>
  <div className="thumbs">{list.length>1&&list.map((x,n)=><button type="button" key={x.url} aria-label={'Photo '+(n+1)} aria-current={n===at} onClick={()=>setI(n)}><img src={x.url} alt="" loading="lazy"/></button>)}{children}</div>
  {big&&cur&&<div className="lightbox" role="dialog" aria-modal="true" aria-label={title} onClick={()=>setBig(false)}><figure onClick={e=>e.stopPropagation()}><img src={cur.url} alt={title}/>{arrows}
   <figcaption><b>{title}</b>{cur.credit&&<a href={cur.credit} target="_blank" rel="noreferrer">Author and license ↗</a>}{cur.mine!==undefined&&onRemove&&<button type="button" className="pill" onClick={()=>{onRemove(cur.mine);setBig(false)}}>Remove my photo</button>}<button type="button" className="pill" autoFocus onClick={()=>setBig(false)}>Close</button></figcaption></figure></div>}
 </div>}
