// Editable site content. data.js holds the starting content; the admin dashboard's
// changes are applied over the same arrays, so every page shows them.
import {provinces,cats,templates,info,mapNames} from './data';
import {landmarks} from './photos';

const KEY='content';
const copy=x=>JSON.parse(JSON.stringify(x));
const baseMap={...mapNames};
export const names=[],cover={},sitePlaces=[];
export const base=copy({
 cats,templates,places:[],
 provinces:provinces.map(p=>({name:p.name,origin:p.name,cat:p.cat,km:info[p.name][0],region:info[p.name][1],desc:info[p.name][2],wiki:landmarks[p.name]||[],image:''}))
});

const valid=c=>!!c&&['provinces','cats','templates','places'].every(k=>Array.isArray(c[k]))
 &&c.provinces.every(p=>p&&typeof p.name==='string')&&c.templates.every(t=>t&&t.id&&Array.isArray(t.stops));
const fill=(a,list)=>a.splice(0,a.length,...list);
const clear=o=>Object.keys(o).forEach(k=>delete o[k]);

let current=base,published=base;
function apply(c){
 current=c;
 fill(provinces,c.provinces.map(p=>({name:p.name,cat:p.cat})));
 fill(names,c.provinces.map(p=>p.name));
 fill(cats,c.cats);fill(templates,c.templates);fill(sitePlaces,c.places);
 clear(info);clear(landmarks);clear(cover);
 c.provinces.forEach(p=>{info[p.name]=[p.km||'',p.region||'',p.desc||''];landmarks[p.name]=p.wiki?.length?p.wiki:[p.name];if(p.image)cover[p.name]=p.image});
 // Keep map shapes connected to renamed provinces
 base.provinces.forEach(({origin})=>{mapNames[origin]=c.provinces.find(p=>p.origin===origin)?.name||origin});
 Object.entries(baseMap).forEach(([shape,origin])=>{mapNames[shape]=c.provinces.find(p=>p.origin===origin)?.name||origin});
}
export const getContent=()=>copy(current);
export function saveContent(c){
 try{localStorage.setItem(KEY,JSON.stringify(c))}catch{return false}
 apply(c);return true}
export function discardContent(){localStorage.removeItem(KEY);apply(published)}
export const hasDraft=()=>localStorage.getItem(KEY)!==null;
export const isContent=valid;

// public/content.json is what all visitors see. A draft saved in this browser wins over it.
export async function loadContent(){
 try{const r=await fetch(import.meta.env.BASE_URL+'content.json',{cache:'no-store'});
  if(r.ok){const c=await r.json();if(valid(c))published=c}}catch{}
 let draft=null;try{draft=JSON.parse(localStorage.getItem(KEY))}catch{}
 apply(valid(draft)?draft:published);
}
