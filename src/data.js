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
{id:'temples',title:'One Perfect Day in Siem Reap',province:'Siem Reap',days:1,by:'Dara Lim',uses:5,likes:4,cat:'Temples',blurb:'Start before the tour buses. The middle of the day belongs to food and shade.',stops:[
s('5:00 AM','Angkor Wat sunrise','Attraction','Angkor Wat west causeway',37,13.4125,103.867,'Enter from the west and walk past the reflecting pond.','Angkor Wat sunrise'),
s('7:30 AM','Local breakfast','Food','Psar Chas market',3,13.354,103.855,'Num banh chok or rice porridge. Bring small notes.','Num banh chok'),
s('9:00 AM','Bayon Temple','Attraction','Angkor Thom',0,13.4413,103.8589,'Walk the outer gallery, then climb to the upper terrace.','Bayon temple'),
s('12:00 PM','Khmer lunch under the trees','Food','Siem Reap riverside',8,13.3555,103.8565,'Fish amok, morning glory and a cold drink.','Fish amok'),
s('3:00 PM','Ta Prohm','Attraction','Ta Prohm east gate',0,13.435,103.889,'Tree roots and cool corridors. Follow the one-way walkways.','Ta Prohm'),
s('6:30 PM','Dinner and Pub Street','Food','Pub Street',7,13.3548,103.8547,'Eat one street back from the loudest corner, then walk through Pub Street.','Pub Street Siem Reap')]},
{id:'food',title:'Cambodia Culture and Food Tour',province:'Siem Reap',days:4,by:'Chenda Meas',uses:3,likes:4,cat:'Culture',stops:[
s('9:00 AM','Old Market','Food','Psar Chas',10,13.354,103.855,'Start with street snacks.','Siem Reap market'),
s('2:00 PM','Angkor National Museum','Attraction','Charles de Gaulle Road',12,13.367,103.86,'Good background before the temples.','Angkor National Museum')]},
{id:'weekend',title:'Phnom Penh Weekend Escape',province:'Phnom Penh',days:2,by:'Rithy Nou',uses:2,likes:4,cat:'City',stops:[
s('8:00 AM','Royal Palace','Attraction','Sothearos Blvd',10,11.5637,104.931,'Cover shoulders and knees.','Royal Palace Phnom Penh'),
s('5:00 PM','Riverside walk','City','Sisowath Quay',0,11.5725,104.93,'Best near sunset.','Sisowath Quay')]},
{id:'wander',title:'Kampot and Kep Road Trip',province:'Kampot',days:3,also:['Kep'],by:'Vuthy Chhay',uses:2,likes:4,cat:'Food',stops:[
s('9:00 AM','Kampot riverfront','Nature','Old town',0,10.61,104.181,'Take it slow.','Kampot river'),
s('1:00 PM','Kep crab market','Food','Kep',15,10.483,104.293,'Order pepper crab.','Kep crab market')]}];
templates.push(
{id:'angkor',title:'Two Days Exploring Angkor',province:'Siem Reap',days:2,by:'Sovann Prak',uses:3,likes:4,cat:'Temples',stops:[
s('6:00 AM','Angkor Wat','Attraction','West gate',37,13.4125,103.867,'Go early for soft light.','Angkor Wat'),
s('10:00 AM','Preah Khan','Attraction','North of Angkor Thom',0,13.4619,103.8715,'Long corridors and fewer people.','Preah Khan temple'),
s('8:00 AM','Banteay Srei','Attraction','Day two, 30 km north',0,13.5989,103.9628,'Fine pink sandstone carvings.','Banteay Srei')]},
{id:'kohrong',title:'Koh Rong Island Adventure',province:'Preah Sihanouk',days:3,by:'Sreyneang Keo',uses:2,likes:4,cat:'Beaches',stops:[
s('9:00 AM','Sihanoukville pier','City','Ferry terminal',12,10.6402,103.5069,'Check the ferry times the day before.','Sihanoukville port'),
s('11:00 AM','Koh Rong beach','Nature','Koh Toch village',0,10.6765,103.2717,'Swim, then walk north for quieter sand.','Koh Rong beach')]});
export const total=t=>t.stops.reduce((a,x)=>a+x.price,0);

// [Khmer name, region, description]
export const info={"Siem Reap": ["សៀមរាប", "Northwest", "The province of Angkor and the base for Angkor Wat, Bayon and Ta Prohm."], "Preah Sihanouk": ["ព្រះសីហនុ", "Coast", "Beaches, ferries and the islands of Koh Rong."], "Phnom Penh": ["ភ្នំពេញ", "Capital", "The riverside capital with the Royal Palace, markets and museums."], "Kep": ["កែប", "Coast", "A small seaside province known for its crab market."], "Kampot": ["កំពត", "Coast", "River town, pepper farms and Bokor mountain."], "Mondulkiri": ["មណ្ឌលគិរី", "Northeast highlands", "Cool pine hills, waterfalls and Bunong communities."], "Banteay Meanchey": ["បន្ទាយមានជ័យ", "Northwest", "Home of the Banteay Chhmar temple."], "Battambang": ["បាត់ដំបង", "Northwest", "Rice country with old shophouses and hill temples."], "Kampong Cham": ["កំពង់ចាម", "Central", "Mekong river town with temples and a bamboo bridge."], "Kampong Chhnang": ["កំពង់ឆ្នាំង", "Central", "Floating villages and pottery on the Tonle Sap."], "Kampong Speu": ["កំពង់ស្ពឺ", "Southwest", "Palm sugar country and Kirirom National Park."], "Kampong Thom": ["កំពង់ធំ", "Central", "The ancient temples of Sambor Prei Kuk."], "Kandal": ["កណ្ដាល", "Central", "River villages and Oudong hill around the capital."], "Koh Kong": ["កោះកុង", "Coast", "Mangroves and the Cardamom Mountains."], "Kratie": ["ក្រចេះ", "Northeast", "Irrawaddy dolphins and quiet Mekong islands."], "Oddar Meanchey": ["ឧត្តរមានជ័យ", "Northwest", "A northern border province. Samraong is the capital."], "Pailin": ["ប៉ៃលិន", "West", "Small gem-mining province near the Thai border."], "Preah Vihear": ["ព្រះវិហារ", "North", "The clifftop temple of Preah Vihear."], "Prey Veng": ["ព្រៃវែង", "Southeast", "Farmland and the old hill site of Ba Phnom."], "Pursat": ["ពោធិ៍សាត់", "West", "Floating villages and marble carving."], "Ratanakiri": ["រតនគិរី", "Northeast highlands", "Crater lake, forests and highland cultures."], "Stung Treng": ["ស្ទឹងត្រែង", "Northeast", "Where rivers meet, with rapids and river life."], "Svay Rieng": ["ស្វាយរៀង", "Southeast", "Quiet eastern province on the road to Vietnam."], "Takeo": ["តាកែវ", "South", "Early Angkorian sites at Phnom Da and Phnom Chisor."], "Tboung Khmum": ["ត្បូងឃ្មុំ", "East", "Rubber plantations and Mekong countryside."]};
