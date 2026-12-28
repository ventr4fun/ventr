/* Distinctive discovery, city/ZIP search and username rules. */
(function(){
 const labels={Culture:"Arts & history",Outdoors:"Nature & outdoors",Fests:"Events & festivals",Music:"Live music",Markets:"Specialty markets",Shops:"Vintage & finds",Games:"Games & hobbies",Cards:"Card shows",Sports:"Sports experiences",Family:"Unusual attractions",Wellness:"Classes & workshops"};
 categoryLabel=function(c){return labels[c]||c};
 const order=["Culture","Outdoors","Fests","Music","Markets","Shops","Games","Cards","Sports","Family","Wellness"];
 const icons={...CATS};Object.keys(CATS).forEach(k=>delete CATS[k]);order.forEach(k=>CATS[k]=icons[k]);
 const specialty=/antique|vintage|thrift|record|vinyl|comic|collectib|hobby|game|art supply|art gallery|craft|pottery|specialty book|rare book|costume|museum|historic|lighthouse|sculpture|bookshop|bookstore/i;
 const nature=/trail|preserve|natural area|wetland|nature center|boardwalk|botanic|dune|mangrove|marsh|snorkel|paddl|forest|sanctuary|birdwatch|bird hide|skate park|climb|amphitheat/i;
 function distinctive(x){
  if(!x||!x.n)return false;
  if(x.w||x.k)return true;
  const text=x.n+" "+(x.o||"");
  if(x.c==="Food"||x.c==="Coffee")return false;
  if(x.c==="Shops")return specialty.test(text)&&!(/grocery|supermarket|home goods|imported snacks/i.test(text));
  if(x.c==="Outdoors"||x.c==="Trails")return nature.test(text)||/nature_reserve|garden|bird_hide|highway|path/i.test(x.o||"");
  if(x.c==="Sports"||x.c==="Wellness")return /climb|skate|paddle|archery|trampoline|adventure|workshop|class|guided|tournament/i.test(text);
  if(x.c==="Family")return /zoo|safari|aquarium|sanctuary|science|discovery|historic|museum|theme park|wildlife|village|experience/i.test(text);
  return order.includes(x.c);
 }
 const previousAll=all;

 all=function(){return previousAll().filter(x=>distinctive(x)||inAny(x.i)).map(x=>{
  if(x.c==="Trails")return {...x,c:"Outdoors"};
  if(distinctive(x)&&(x.c==="Food"||x.c==="Coffee"))return {...x,c:/market|bazaar/i.test(x.n)?"Markets":"Fests"};
  return x;
 })};
 // Search only for specialty places. Split the source query into two passes.
 const groups=[
  [["tourism","museum|gallery|zoo|aquarium|theme_park|viewpoint|artwork"],["historic","lighthouse|castle|memorial|ruins|monument|archaeological_site"],["leisure","nature_reserve|bird_hide|climbing|skate_park"],["highway","path"]],
  [["shop","antiques|second_hand|records|comic|games|hobby|art|craft|musical_instrument|collectibles"],["craft","pottery|art"],["amenity","arts_centre|theatre|planetarium|studio|marketplace"],["leisure","garden|escape_game"]]
 ];
 OSMQ=function(r,lat,lon,common=true){
  const q=groups[common?0:1].map(([key,values])=>'nwr["'+key+'"~"^('+values+')$"]["name"](around:'+r+','+lat+','+lon+');');
  return '[out:json][timeout:25];('+q.join("")+');out center 2000;';
 };
 const priorOsm=osmItem;
 osmItem=function(el){
  const t=el.tags||{};
  if(/^(restaurant|fast_food|food_court|ice_cream|cafe|tea_house|nightclub|library|community_centre)$/.test(t.amenity||""))return null;
  if(t.leisure==="garden"&&!/botanic|sculpture|japanese|community|rose|historic/i.test(t.name||""))return null;
  if(t.highway==="path"||t.leisure==="nature_reserve"||t.leisure==="bird_hide"||t.leisure==="garden"){
   const x=priorOsm(el);return x?{...x,c:"Outdoors"}:null;
  }
  if(t.leisure==="climbing"||t.leisure==="skate_park"){
   const lat=el.lat??el.center?.lat,lon=el.lon??el.center?.lon;if(!t.name||lat==null||lon==null)return null;
   return {i:"osm"+el.type[0]+el.id,n:t.name,c:"Sports",a:[t["addr:street"],t["addr:city"]].filter(Boolean).join(" ")||"Nearby",ll:[lat,lon],o:t.leisure.replace("_"," ")+". Check details before visiting.",oh:t.opening_hours||"",src:"osm"};
  }
  if(t.amenity==="marketplace"){const x=priorOsm(el);return x?{...x,c:"Markets"}:null}
  if(t.amenity==="planetarium"||t.amenity==="studio"||t.leisure==="escape_game"){
   const lat=el.lat??el.center?.lat,lon=el.lon??el.center?.lon;if(!t.name||lat==null||lon==null)return null;
   return {i:"osm"+el.type[0]+el.id,n:t.name,c:t.leisure==="escape_game"?"Games":"Culture",a:[t["addr:street"],t["addr:city"]].filter(Boolean).join(" ")||"Nearby",ll:[lat,lon],o:"Specialty experience. Check details before visiting.",oh:t.opening_hours||"",src:"osm"};
  }
  const x=priorOsm(el);return x&&distinctive(x)?x:null;
 };
 scanHTML=function(){const count=scan.items.filter(distinctive).length;return '<div class="rc hero"><div class="hero-kicker">LOCAL DISCOVERY</div><div class="hero-title">Find the unusual</div><div class="mut" id="scm">'+esc(scanSt.msg||(count?count+" recent specialty listings":"Explore hidden gems, special events and distinctive places."))+'</div><div class="ra"><button class="btn pri" id="scb" onclick="scanNearby(true)">Search nearby</button><button class="btn" onclick="openLoc()">Change area</button><button class="btn" onclick="openSettings()">Settings</button></div></div>'};
 let areaResults=[],request=0,chosen=load("ventr.area",null);
 const oldUpd=updLoc;
 updLoc=function(){oldUpd();const b=$("locb");if(b&&chosen&&!live&&!tracking)b.textContent=" "+chosen.label};
 function clearArea(){chosen=null;store("ventr.area",null)}
 const oldAfter=afterLoc;
 afterLoc=function(force){if(tracking||live||locMsg==="Using your location (one time)"){clearArea();if(!live&&!tracking)placeName=""}return oldAfter(force)};
 const oldReset=resetLoc;
 resetLoc=function(){clearArea();oldReset()};
 function applyArea(a,save){
  stopTrack();S.track=false;saveS();base=[a.lat,a.lon];placeName=a.label;locMsg="Browsing near "+a.label;
  chosen=a;if(save)store("ventr.area",a);afterLoc(true);refreshLocUI();scanNearby(true);
 }
 window.pickArea=function(i){const a=areaResults[i];if(!a)return;request++;closeS();applyArea(a,true)};
 locBlock=function(){return '<div class="chips"><button class="chip '+(tracking?"on":"")+'" onclick="toggleTrack()">'+(tracking?"Tracking on":"Track my location")+'</button><button class="chip" onclick="locOnce()">Use once</button></div>'+
 '<form class="area-search" onsubmit="searchArea(event)"><label for="area-query">City, neighborhood or ZIP code</label><div class="ra"><input id="area-query" placeholder="e.g. San Francisco or 94103" maxlength="100" required><button class="btn pri" type="submit">Search</button></div></form>'+
 '<div id="area-results" aria-live="polite"></div><div class="mut" id="lm">'+esc(locMsg)+'</div><div class="mut">Your search text is sent to OpenStreetMap to find matching areas.</div><button class="lk" onclick="resetLoc();closeS()">Return to Palm Beach Gardens</button>'};
 window.searchArea=async function(e){
  e.preventDefault();const q=$("area-query").value.trim(),box=$("area-results");if(q.length<2){box.textContent="Enter a city or ZIP code.";return}
  const ticket=++request;box.textContent="Searching areas…";
  try{
   const params=new URLSearchParams({q,format:"jsonv2",limit:"6",addressdetails:"1"});
   if(/^\d{5}(-\d{4})?$/.test(q))params.set("countrycodes","us");
   const r=await withT(fetch("https://nominatim.openstreetmap.org/search?"+params),SCAN_MS);if(!r.ok)throw Error();
   const data=await r.json();if(ticket!==request||$("area-results")!==box)return;
   areaResults=data.filter(v=>Number.isFinite(+v.lat)&&Number.isFinite(+v.lon)&&/^(city|town|village|suburb|neighbourhood|quarter|borough|city_district|municipality|county|state|postcode|administrative)$/.test(v.addresstype||v.type||"")).map(v=>({lat:+v.lat,lon:+v.lon,label:String(v.display_name||q).split(",").slice(0,3).join(", ")}));
   box.innerHTML=areaResults.length?areaResults.map((a,i)=>'<button class="li" onclick="pickArea('+i+')">'+esc(a.label)+'</button>').join(""):"No matching areas. Try a city and state.";
  }catch(e){if(ticket===request)box.textContent="Area search couldn’t connect. Please try again."}
 };
 if(chosen&&!tracking&&Number.isFinite(chosen.lat)&&Number.isFinite(chosen.lon)){
  base=[chosen.lat,chosen.lon];placeName=chosen.label;locMsg="Browsing near "+chosen.label;updLoc();
 }
 const previousRange=inRange;
 inRange=function(x){
  if(x.ll&&/^(osm|tm)/.test(x.i)&&hav(base,x.ll)>S.scanKm*.6214)return false;
  if(!x.ll&&(x.src==="curated"||D.some(d=>d.i===x.i))&&hav(base,HOME)>100)return false;
  return previousRange(x);
 };
 const previousPass=pass;
 pass=function(x){
  if(!distinctive(x))return false;
  if(x.ll&&/^(osm|tm)/.test(x.i)&&hav(base,x.ll)>S.scanKm*.6214&&!pins.some(p=>p.i===x.i))return false;
  if(!x.ll&&(x.src==="curated"||D.some(d=>d.i===x.i))&&hav(base,HOME)>100)return false;
  return previousPass(x);
 };
 const directory=String(window.VENTR_DIRECTORY_API||"").replace(/\/$/,"");
 function usernameError(raw){
  if(typeof raw!=="string"||raw.length<3||raw.length>20)return "Use 3–20 characters.";
  if(!/^[a-zA-Z0-9._]+$/.test(raw))return "Use only letters, numbers, periods and underscores. Spaces aren’t allowed.";
  if(raw.startsWith(".")||raw.endsWith(".")||raw.includes(".."))return "Periods cannot be first, last or next to each other.";
  return "";
 }
 window.showUsernameHint=function(raw){
  const hint=$("username-hint");if(hint)hint.textContent=usernameError(raw)||(directory?"Available names are checked when you finish.":"Format looks good. Global availability is not connected in this preview.");
 };
 window.saveVentrUsername=async function(raw){
  const error=usernameError(raw);if(error)return {ok:false,message:error};
  const username=raw.toLowerCase();
  if(me.username&&usernameError(me.username)===""&&me.username.toLowerCase()!==username)return {ok:false,message:"Your username is permanent and cannot be changed."};
  if(friends.some(f=>String(f.n).toLowerCase()===username&&f.u!==me.id))return {ok:false,message:"That username is already used by a friend on this device."};
  if(!directory)return {ok:true,username,claimed:false};
  try{
   const r=await fetch(directory+"/usernames/claim",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username,id:me.id})});
   if(r.status===409)return {ok:false,message:"That username is taken. Try another."};
   if(!r.ok)throw Error();
   return {ok:true,username,claimed:true};
  }catch(e){return {ok:false,message:"Couldn’t check availability. Please try again."}}
 };
 const oldFriends=vFriends;
 vFriends=function(){
  const h=oldFriends(),start=h.indexOf('<div class="rc"><label for="fname">'),end=h.indexOf('<div class="hd">Your friends',start);
  if(start<0||end<0)return h;
  return h.slice(0,start)+'<div class="rc"><b>@'+esc(me.username||me.name)+'</b><div class="mut">Username is permanent after setup. '+(me.usernameClaimed?"Claimed in the shared directory.":"Local preview · global availability not checked.")+'</div></div>'+h.slice(end);
 };
 setName=function(){};
 const oldAdd=addFriend;
 addFriend=function(){
  const r=parseCode($("fcode").value);
  if(r&&r.u!==me.id&&(String(r.n).toLowerCase()===String(me.name).toLowerCase()||friends.some(f=>f.u!==r.u&&String(f.n).toLowerCase()===String(r.n).toLowerCase()))){
   $("fmsg").textContent="That username is already associated with another profile here.";return;
  }
  oldAdd();
 };
 render();
})();
