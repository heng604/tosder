const rows=`Siem Reap,Temples
Preah Sihanouk,Beaches
Phnom Penh,City
Kep,Food
Kampot,Food
Mondulkiri,Mountains
Banteay Meanchey,Culture
Battambang,Culture
Kampong Cham,Culture
Kampong Chhnang,Culture
Kampong Speu,Mountains
Kampong Thom,Temples
Kandal,Food
Koh Kong,Nature
Kratie,Nature
Oddar Meanchey,Culture
Pailin,Adventure
Preah Vihear,Temples
Prey Veng,Culture
Pursat,Nature
Ratanakiri,Adventure
Stung Treng,Nature
Svay Rieng,Food
Takeo,Culture
Tboung Khmum,Nature`;
export const provinces=rows.split('\n').map(r=>{const [name,cat]=r.split(',');return{name,cat}});
export const cats=['Temples','Beaches','Mountains','Nature','Culture','Food','City','Adventure'];
// Names as spelled in the map data
export const mapNames={'Rôtânôkiri':'Ratanakiri','Môndól Kiri':'Mondulkiri','Krâchéh':'Kratie','Kâmpóng Cham':'Kampong Cham','Svay Rieng':'Svay Rieng','Prey Vêng':'Prey Veng','Kândal':'Kandal','Takêv':'Takeo','Kâmpôt':'Kampot','Otdar Mean Chey':'Oddar Meanchey','Preah Vihéar':'Preah Vihear','Siemréab':'Siem Reap','Bântéay Méanchey':'Banteay Meanchey','Kaôh Kong':'Koh Kong','Pouthisat':'Pursat','Batdâmbâng':'Battambang','Krong Pailin':'Pailin','Stœng Trêng':'Stung Treng','Krong Preah Sihanouk':'Preah Sihanouk','Kep':'Kep','Kâmpóng Chhnang':'Kampong Chhnang','Kâmpóng Thum':'Kampong Thom','Kâmpóng Spœ':'Kampong Speu','Phnom Penh':'Phnom Penh'};
// q is the photo search phrase on Wikimedia Commons
const s=(time,name,type,place,price,lat,lng,note,q)=>({time,name,type,place,price,lat,lng,note,q});
export const templates=[
{id:'temples',title:'Temples at first light',province:'Siem Reap',days:1,by:'Sample traveler',uses:5,stops:[
s('5:00 AM','Angkor Wat sunrise','Attraction','Angkor Wat west causeway',37,13.4125,103.867,'Enter from the west and walk past the reflecting pond.','Angkor Wat sunrise'),
s('7:30 AM','Local breakfast','Food','Psar Chas market',3,13.354,103.855,'Num banh chok or rice porridge. Bring small notes.','Num banh chok'),
s('9:00 AM','Bayon Temple','Attraction','Angkor Thom',0,13.4413,103.8589,'Walk the outer gallery, then climb to the upper terrace.','Bayon temple'),
s('12:00 PM','Khmer lunch under the trees','Food','Siem Reap riverside',8,13.3555,103.8565,'Fish amok, morning glory and a cold drink.','Fish amok'),
s('3:00 PM','Ta Prohm','Attraction','Ta Prohm east gate',0,13.435,103.889,'Tree roots and cool corridors. Follow the one-way walkways.','Ta Prohm')]},
{id:'food',title:'Cambodia Culture and Food Tour',province:'Siem Reap',days:4,by:'Sample traveler',uses:3,stops:[
s('9:00 AM','Old Market','Food','Psar Chas',10,13.354,103.855,'Start with street snacks.','Siem Reap market'),
s('2:00 PM','Angkor National Museum','Attraction','Charles de Gaulle Road',12,13.367,103.86,'Good background before the temples.','Angkor National Museum')]},
{id:'weekend',title:'Phnom Penh Weekend Escape',province:'Phnom Penh',days:2,by:'Sample traveler',uses:2,stops:[
s('8:00 AM','Royal Palace','Attraction','Sothearos Blvd',10,11.5637,104.931,'Cover shoulders and knees.','Royal Palace Phnom Penh'),
s('5:00 PM','Riverside walk','City','Sisowath Quay',0,11.5725,104.93,'Best near sunset.','Sisowath Quay')]},
{id:'wander',title:'Seven Days of Room to Wander',province:'Kampot',days:7,by:'Sample traveler',uses:1,stops:[
s('9:00 AM','Kampot riverfront','Nature','Old town',0,10.61,104.181,'Take it slow.','Kampot river'),
s('1:00 PM','Kep crab market','Food','Kep',15,10.483,104.293,'Order pepper crab.','Kep crab market')]}];
export const total=t=>t.stops.reduce((a,x)=>a+x.price,0);
