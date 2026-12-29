/* Dated events from Wikidata's public, CC0 structured data. */
(function(root){
 const endpoint="https://query.wikidata.org/sparql";
 function query(lat,lon,km){
  if(![lat,lon,km].every(Number.isFinite)||Math.abs(lat)>90||Math.abs(lon)>180)throw Error("Invalid area");
  const radius=Math.max(1,Math.min(50,km));
  return `PREFIX geo: <http://www.opengis.net/ont/geosparql#>
SELECT DISTINCT ?event ?eventLabel ?place ?placeLabel ?coord ?start ?precision ?end WHERE {
  {
   SERVICE wikibase:around {
    ?place wdt:P625 ?coord .
    bd:serviceParam wikibase:center "Point(${lon} ${lat})"^^geo:wktLiteral ;
      wikibase:radius "${radius}" .
   }
   ?event wdt:P276 ?place .
  } UNION {
   SERVICE wikibase:around {
    ?event wdt:P625 ?coord .
    bd:serviceParam wikibase:center "Point(${lon} ${lat})"^^geo:wktLiteral ;
      wikibase:radius "${radius}" .
   }
   OPTIONAL { ?event wdt:P276 ?place . }
  }
  ?event p:P580/psv:P580 ?time .
  ?time wikibase:timeValue ?start ; wikibase:timePrecision ?precision .
  OPTIONAL { ?event wdt:P582 ?end . }
  FILTER(?start >= NOW() - "P1D"^^xsd:duration && ?start <= NOW() + "P90D"^^xsd:duration)
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul,es,fr" . }
} LIMIT 100`;
 }
 function category(s){
  if(/concert|music|jazz|orchestra|opera|festival.*music/i.test(s))return "Music";
  if(/festival|parade|carnival/i.test(s))return "Fests";
  if(/sport|football|soccer|marathon|race|tournament/i.test(s))return "Sports";
  if(/market|fair|bazaar/i.test(s))return "Markets";
  if(/hike|nature|outdoor|walk/i.test(s))return "Outdoors";
  return "Culture";
 }
 function rows(json){
  const seen=new Set(),out=[];
  for(const b of json?.results?.bindings||[]){
   const val=k=>b[k]?.value||"",id=/^https?:\/\/www\.wikidata\.org\/entity\/(Q\d+)$/.exec(val("event"))?.[1];
   const point=/^Point\(([-\d.]+) ([-\d.]+)\)$/.exec(val("coord"));
   const start=val("start"),day=/^(\d{4}-\d{2}-\d{2})/.exec(start)?.[1],name=val("eventLabel");
   if(!id||seen.has(id)||!point||!day||!name||/^Q\d+$/.test(name)||+val("precision")<11)continue;
   const ll=[+point[2],+point[1]];if(!ll.every(Number.isFinite)||Math.abs(ll[0])>90||Math.abs(ll[1])>180)continue;
   seen.add(id);
   const place=val("placeLabel"),a=place&&!/^Q\d+$/.test(place)?place:"Location from Wikidata";
   const row={i:"wd"+id,n:name,c:category(name),a,ll,w:[[day]],o:"Dated event listed in Wikidata. Check the source for current details.",u:"https://www.wikidata.org/wiki/"+id,src:"wd"};
   if(+val("precision")>=13&&Number.isFinite(Date.parse(start))){
    row.zone="UTC";row.utcStart=start;row.hasEnd=false;
    const end=val("end");
    if(end&&Date.parse(end)>Date.parse(start)){row.utcEnd=end;row.hasEnd=true}
    else row.utcEnd=day+"T23:59:59Z";
   }
   out.push(row);
  }
  return out;
 }
 async function load(lat,lon,km,fetcher=root.fetch.bind(root)){
  const key="ventr.wd."+lat.toFixed(2)+","+lon.toFixed(2)+","+Math.round(km);
  try{
   const cached=JSON.parse(root.localStorage.getItem(key)||"null");
   if(cached&&Date.now()-cached.at<43200000&&Array.isArray(cached.items))return cached.items;
  }catch(e){}
  const params=new URLSearchParams({query:query(lat,lon,km),format:"json"});
  const controller=typeof AbortController!=="undefined"?new AbortController():null;
  let timer;
  const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>{if(controller)controller.abort();reject(Error("Wikidata timed out"))},15000)});
  let items;
  try{
   const request=(async()=>{
    const response=await fetcher(endpoint+"?"+params,{headers:{Accept:"application/sparql-results+json"},...(controller?{signal:controller.signal}:{})});
    if(!response.ok)throw Error("Wikidata unavailable");
    return rows(await response.json());
   })();
   items=await Promise.race([request,deadline]);
  }finally{clearTimeout(timer)}
  try{
   const storage=root.localStorage,keys=Object.keys(storage).filter(k=>k.startsWith("ventr.wd."));
   if(keys.length>=20&&!keys.includes(key))storage.removeItem(keys[0]);
   storage.setItem(key,JSON.stringify({at:Date.now(),items}));
  }catch(e){}
  return items;
 }
 root.VentrGlobalEvents={query,rows,load};
})(typeof window!=="undefined"?window:globalThis);
