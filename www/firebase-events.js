/* Optional public event catalog. No profiles or personal activity are requested. */
(function(root){
 const project="ventr-70dca";
 const categories=new Set(["Culture","Outdoors","Fests","Music","Markets","Shops","Games","Cards","Sports","Family","Wellness"]);
 function value(v){
  if(!v||typeof v!=="object")return null;
  if("stringValue" in v)return v.stringValue;
  if("integerValue" in v)return Number(v.integerValue);
  if("doubleValue" in v)return Number(v.doubleValue);
  if("booleanValue" in v)return v.booleanValue;
  if("arrayValue" in v)return (v.arrayValue.values||[]).map(value);
  if("mapValue" in v)return fields(v.mapValue.fields||{});
  return null;
 }
 function fields(f){return Object.fromEntries(Object.entries(f).map(([k,v])=>[k,value(v)]))}
 function eventFromDocument(doc){
  const x=fields(doc.fields||{}),id=String(doc.name||"").split("/").pop();
  // Accept descriptive field names in addition to the original catalog format.
  for(const [short,long] of Object.entries({n:"name",c:"category",a:"address",o:"description",ll:"coordinates",w:"dates",ts:"startTime",te:"endTime",oh:"openingHours",p:"price",f:"free"})){
   if(x[short]===undefined&&x[long]!==undefined)x[short]=x[long];
  }
  if(!id||typeof x.n!=="string"||!x.n.trim()||!categories.has(x.c))return null;
  const date=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s));
  if(x.w===undefined&&date(x.date))x.w=[[x.date]];
  const result={i:"fb_"+id.replace(/[^a-zA-Z0-9_-]/g,"_"),n:x.n.trim().slice(0,120),c:x.c,a:typeof x.a==="string"?x.a:"",o:typeof x.o==="string"?x.o:"",src:"firebase"};
  if(Array.isArray(x.ll)&&x.ll.length===2&&x.ll.every(Number.isFinite)&&Math.abs(x.ll[0])<=90&&Math.abs(x.ll[1])<=180)result.ll=x.ll;
  if(Array.isArray(x.w))result.w=x.w.map(r=>typeof r==="string"?[r]:r).filter(r=>Array.isArray(r)&&date(r[0])&&(!r[1]||date(r[1])));
  if(result.w&&!result.w.length)return null;
  for(const k of ["ts","te","oh","p","t"])if(typeof x[k]==="string")result[k]=x[k];
  if(typeof x.f==="boolean")result.f=x.f;
  return result;
 }
 async function load(fetcher=root.fetch.bind(root)){
  const items=[];let token="";
  for(let page=0;page<10;page++){
   const query=new URLSearchParams({pageSize:"100"});if(token)query.set("pageToken",token);
   const url="https://firestore.googleapis.com/v1/projects/"+project+"/databases/(default)/documents/events?"+query;
   const response=await fetcher(url,{cache:"no-store"});
   if(!response.ok)throw Error("Event catalog unavailable ("+response.status+")");
   const body=await response.json();
   for(const doc of body.documents||[]){const item=eventFromDocument(doc);if(item)items.push(item)}
   token=body.nextPageToken||"";if(!token)break;
  }
  return items;
 }
 root.VentrEventCatalog={load,eventFromDocument};
})(typeof window!=="undefined"?window:globalThis);
