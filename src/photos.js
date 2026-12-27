// Wikipedia article titles to try per province, best first. A file in public/photos still wins.
export const landmarks={
'Siem Reap':['Angkor Wat','Bayon'],'Preah Sihanouk':['Koh Rong','Sihanoukville'],'Phnom Penh':['Royal Palace, Phnom Penh','Phnom Penh'],
'Kep':['Kep, Cambodia','Kep province'],'Kampot':['Bokor Hill Station','Kampot (city)'],'Mondulkiri':['Bou Sra Waterfall','Mondulkiri province'],
'Banteay Meanchey':['Banteay Chhmar','Sisophon'],'Battambang':['Wat Banan','Battambang'],'Kampong Cham':['Wat Nokor','Kampong Cham (city)'],
'Kampong Chhnang':['Kampong Chhnang (city)','Kampong Chhnang province'],'Kampong Speu':['Kirirom National Park','Phnom Aural'],
'Kampong Thom':['Sambor Prei Kuk','Kampong Thom (city)'],'Kandal':['Oudong','Kandal province'],'Koh Kong':['Cardamom Mountains','Koh Kong province'],
'Kratie':['Irrawaddy dolphin','Kratié (town)'],'Oddar Meanchey':['Anlong Veng','Oddar Meanchey province'],'Pailin':['Pailin','Pailin province'],
'Preah Vihear':['Preah Vihear Temple','Preah Vihear province'],'Prey Veng':['Ba Phnom','Prey Veng (city)'],'Pursat':['Kampong Luong','Pursat'],
'Ratanakiri':['Yeak Laom Lake','Ratanakiri province'],'Stung Treng':['Stung Treng','Stung Treng province'],'Svay Rieng':['Svay Rieng','Svay Rieng province'],
'Takeo':['Phnom Da','Phnom Chisor'],'Tboung Khmum':['Tboung Khmum province','Suong']};

// Extra Wikimedia Commons searches for provinces whose articles have no photo
const searches={'Oddar Meanchey':['Anlong Veng','Oddar Meanchey','Samraong Oddar Meanchey']};
async function commonsPhoto(province){
 for(const term of searches[province]||[province+' Cambodia']){
  const q=new URLSearchParams({action:'query',format:'json',origin:'*',generator:'search',gsrnamespace:6,gsrlimit:20,gsrsearch:term+' filetype:bitmap',prop:'imageinfo',iiprop:'url|mime',iiurlwidth:960});
  const d=await (await fetch('https://commons.wikimedia.org/w/api.php?'+q)).json();
  const hit=Object.values(d.query?.pages||{}).sort((a,b)=>a.index-b.index)
   .find(p=>p.imageinfo?.[0].mime==='image/jpeg'&&!/map|locator|flag|seal|logo|plan|grave|tomb|pol.?pot|ta.?mok|mine|skull/i.test(p.title));
  if(hit)return{url:hit.imageinfo[0].thumburl,file:hit.title.replace(/^File:/,'').replaceAll(' ','_'),place:term}}}

// Hand-picked second photos (the round picture on Templates)
const picked={Kampot:{file:'2016_Kampot,_Rondo_duriana_(03).jpg',place:'Durian Roundabout'}};

export async function loadPhotos(){
 const titles=[...new Set(Object.values(landmarks).flat())],found={};
 for(let i=0;i<titles.length;i+=40){
  const q=new URLSearchParams({action:'query',format:'json',origin:'*',redirects:1,prop:'pageimages',piprop:'thumbnail|name',pithumbsize:960,pilimit:50,titles:titles.slice(i,i+40).join('|')});
  const {query}=await (await fetch('https://en.wikipedia.org/w/api.php?'+q)).json();
  const step=Object.fromEntries([...(query.normalized||[]),...(query.redirects||[])].map(r=>[r.from,r.to]));
  const pages=Object.fromEntries(Object.values(query.pages).map(p=>[p.title,p]));
  for(const t of titles.slice(i,i+40)){let k=t;for(let n=0;n<3&&step[k];n++)k=step[k];const p=pages[k];
   if(p?.thumbnail&&!/\.svg|map|locator|flag|seal/i.test(p.pageimage))found[t]={url:p.thumbnail.source,file:p.pageimage}}}
 const result=Object.fromEntries(Object.entries(landmarks).flatMap(([province,list])=>{const[t,...rest]=list.filter(x=>found[x]);if(!t)return[];const alt=rest.find(x=>found[x].file!==found[t].file);return[[province,{...found[t],place:t,...(alt&&{alt:{...found[alt],place:alt}})}]]}));
 await Promise.all(Object.keys(landmarks).filter(n=>!result[n]).map(async n=>{try{const x=await commonsPhoto(n);if(x)result[n]=x}catch{}}));
 for(const[n,x]of Object.entries(picked))if(result[n])result[n].alt={...x,url:'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(x.file)+'?width=600'};
 return result}
