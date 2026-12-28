/* Public-interest place discovery. Listings are suggestions, not live event schedules. */
(function(){
 const ref="https://www.thepalmbeaches.com/blog/cultural-experiences-learning-adventures-our-top-picks";
 const outdoor="https://www.thepalmbeaches.com/blog/outdoor-activities-ultimate-adventure-seekers";
 const history="https://www.thepalmbeaches.com/blog/the-history-of-paradise-10-must-see-stops-to-appreciate-the-palm-beaches-past";
 const wildlife="https://www.thepalmbeaches.com/blog/where-to-see-wildlife-palm-beaches";
 const seeds=[
 ["Ann Norton Sculpture Gardens","Culture","West Palm Beach","Sculpture garden and historic artist residence.", "https://ansg.org/visit/","Wed–Sun 10 AM–4 PM"],
 ["Mounts Botanical Garden","Outdoors","West Palm Beach","Tropical plant collections and display gardens.",ref],
 ["Four Arts Gardens","Outdoors","Palm Beach","Sculpture and demonstration gardens.", "https://fourarts.org/gardens/"],
 ["Morikami Museum and Japanese Gardens","Culture","Delray Beach","Japanese gardens and cultural exhibitions.",ref],
 ["Norton Museum of Art","Culture","West Palm Beach","Art collections and exhibitions.",ref],
 ["Green Cay Nature Center and Wetlands","Outdoors","Boynton Beach","Wetland boardwalk and nature exhibits.", "https://discover.pbc.gov/parks/Pages/GreenCay.aspx","Boardwalk sunrise–sunset"],
 ["Jupiter Ridge Natural Area","Outdoors","Jupiter","Coastal scrub and sandy walking trails.",outdoor],
 ["Grassy Waters Preserve","Outdoors","West Palm Beach","Wetland trails and paddling opportunities.",outdoor],
 ["Riverbend Park","Outdoors","Jupiter","Hiking, cycling and paddling trails.","https://www.thepalmbeaches.com/blog/kayaking-in-the-palm-beaches-best-places-to-paddle-rent-explore"],
 ["Jupiter Inlet Lighthouse & Museum","Culture","Jupiter","Historic lighthouse and museum exhibits.","https://www.jupiterlighthouse.org/directions-hours"],
 ["Spady Cultural Heritage Museum","Culture","Delray Beach","Local African American history and cultural heritage.",history],
 ["Richard and Pat Johnson Palm Beach County History Museum","Culture","West Palm Beach","Local history in the historic courthouse.",history],
 ["Yesteryear Village","Family","West Palm Beach","Historic buildings and living-history exhibits at the fairgrounds.",history],
 ["Cason Cottage","Culture","Delray Beach","Historic cottage and local history exhibits.",history],
 ["Society of the Four Arts","Culture","Palm Beach","Arts exhibitions and cultural programs.",ref],
 ["Loxahatchee River Battlefield Park","Outdoors","Jupiter","Historic battlefield landscape and walking paths.","https://www.thepalmbeaches.com/blog/kayaking-in-the-palm-beaches-best-places-to-paddle-rent-explore"],
 ["Jupiter Riverwalk","Outdoors","Jupiter","Waterfront walking corridor near Jupiter Inlet.","https://www.thepalmbeaches.com/blog/10-things-do-jupiter-florida"],
 ["Loggerhead Marinelife Center","Family","Juno Beach","Sea turtle conservation and marine education center.",wildlife],
 ["Manatee Lagoon","Family","West Palm Beach","Manatee exhibits and seasonal wildlife viewing.",wildlife],
 ["Wakodahatchee Wetlands","Outdoors","Delray Beach","Wetland boardwalk and birdwatching.",wildlife],
 ["Busch Wildlife Sanctuary","Family","Jupiter","Wildlife rehabilitation and educational exhibits.",wildlife]
 ];
 const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,"");
 seeds.forEach(([n,c,a,o,u,oh],j)=>{if(!D.some(e=>norm(e.n)===norm(n)))D.push({i:"curated"+j,n,c,a,o,u,oh:oh||"",src:"curated"})});
 const originalAll=all;
 all=function(){
  const rows=originalAll(),nearby=new Map();
  rows.filter(x=>x.src==="osm"&&x.ll&&hav(HOME,x.ll)<65).forEach(x=>nearby.set(norm(x.n),x));
  const matched=new Set();
  const result=rows.map(x=>{const m=x.src==="curated"&&nearby.get(norm(x.n));if(!m)return x;matched.add(m.i);return {...x,ll:m.ll,oh:x.oh||m.oh||""}});
  return result.filter(x=>!matched.has(x.i));
 };
 const originalOsm=osmItem;
 const tagGroups=[
 ["amenity","restaurant|fast_food|food_court|ice_cream","Food"],
 ["amenity","cafe|tea_house","Coffee"],
 ["amenity","marketplace","Markets"],
 ["amenity","cinema|theatre|arts_centre|library|community_centre|planetarium|studio","Culture"],
 ["amenity","nightclub","Music"],
 ["leisure","park|garden|picnic_site|marina|playground|bird_hide|dog_park|water_park|miniature_golf|nature_reserve","Outdoors"],
 ["leisure","sports_centre|pitch|stadium|golf_course|fitness_centre|track|climbing|skate_park|sports_hall","Sports"],
 ["leisure","dance|spa|fitness_centre","Wellness"],
 ["tourism","museum|gallery|zoo|aquarium|theme_park|attraction|viewpoint|artwork|information","Culture"],
 ["historic","lighthouse|castle|memorial|ruins|monument|archaeological_site","Culture"],
 ["shop","antiques|second_hand|records|books|art|craft|comic|games|hobby|music|musical_instrument|collectibles|fabric|tea","Shops"],
 ["craft","pottery|art|photographer|brewery|winery","Culture"],
 ["natural","beach","Outdoors"]
 ];
 const match=(v,pattern)=>typeof v==="string"&&pattern.split("|").includes(v);
 osmItem=function(el){const t=el.tags||{};let c="";
 if(match(t.shop,"games|comic|hobby"))c="Games";
 else if(match(t.tourism,"zoo|aquarium|theme_park")||t.leisure==="playground")c="Family";
 else if(t.leisure==="nature_reserve"||t.highway==="path")c="Outdoors";
 else {const g=tagGroups.find(([key,pattern])=>match(t[key],pattern));if(g)c=g[2]}
 if(!c)return originalOsm(el);
 const lat=el.lat??el.center?.lat,lon=el.lon??el.center?.lon;if(!t.name||lat==null||lon==null)return null;
 const type=[t.amenity,t.leisure,t.tourism,t.historic,t.shop,t.natural,t.highway].find(Boolean)||"Place";
 const a=[t["addr:housenumber"],t["addr:street"],t["addr:city"]].filter(Boolean).join(" ");
 return {i:"osm"+el.type[0]+el.id,n:t.name,c,a:a||"Nearby",ll:[lat,lon],o:type.replace(/_/g," ")+". Check details before visiting.",oh:t.opening_hours||"",src:"osm",u:t.website||""};
 };
 OSMQ=function(R,la,lo,common=true){const commonTypes=new Set(["Food","Coffee","Sports","Outdoors"]);
 const groups=tagGroups.filter(([key,p,c])=>commonTypes.has(c)===common);
 const selectors=groups.map(([key,p])=>'nwr["'+key+'"~"^('+p+')$"]["name"](around:'+R+','+la+','+lo+');');
 if(!common)selectors.push('nwr["highway"="path"]["name"](around:'+R+','+la+','+lo+');');
 return '[out:json][timeout:25];('+selectors.join("")+');out center 2000;'};
})();
