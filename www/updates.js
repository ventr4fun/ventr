/* Ventr community photos, directions and expanded discovery */
(function(){
 const order=["Food","Coffee","Outdoors","Music","Fests","Culture","Sports","Family","Shops","Markets","Games","Wellness","Cards"];
 const additions={Coffee:"food",Markets:"shops",Games:"cards",Wellness:"outdoors"};
 const icons={...CATS};
 Object.keys(additions).forEach(k=>{icons[k]=glyph(additions[k]);COL[k]=({Coffee:["#FCE8D8","#854A20"],Markets:["#FFF1C9","#775300"],Games:["#EAE4FF","#5632B8"],Wellness:["#D9F4EA","#0B6B50"]})[k]});
 Object.keys(CATS).forEach(k=>delete CATS[k]);order.forEach(k=>CATS[k]=icons[k]);
 const photos=new Map();let dbPromise;
 function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{if(!window.indexedDB){reject(Error("Photo storage unavailable"));return}const r=indexedDB.open("ventr-community-photos",1);r.onupgradeneeded=()=>r.result.createObjectStore("photos");r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});return dbPromise}
 async function writePhoto(id,value){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction("photos","readwrite"),s=t.objectStore("photos");if(value)s.put(value,id);else s.delete(id);t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error)})}
 function refreshPhotoView(id){if(!$( "ovl").firstChild){if(!drag&&!busy)render()}else openDetail(id)}
 function record(value){return typeof value==="string"?{url:value,by:"",at:null,shared:value.startsWith("http")}:value}
 function photoDate(at){return Number.isFinite(at)&&!isNaN(new Date(at).getTime())?new Date(at).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"}):"Date unavailable"}
 photoFor=function(x){const p=record(photos.get(x.i));return p?{key:x.i,specific:true,shared:!!p.shared}:null};
 photoHtml=function(x,kind="thumb"){const p=record(photos.get(x.i));if(!p)return '<div class="tile '+(kind==="deck-photo"?"deck-photo":"")+'" aria-label="No community photo yet">'+(CATS[x.c]||glyph("pin"))+'</div>';
 const caption="Uploaded by "+(p.by||"Unknown user")+" · "+photoDate(p.at);
 return '<figure class="place-photo '+kind+'"><img src="'+esc(p.url)+'" alt="Community photo of '+esc(x.n)+'" loading="lazy"><figcaption>'+esc(caption)+'</figcaption></figure>'};
 function imageData(file){return new Promise((resolve,reject)=>{if(!file||!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type)){reject(Error("Choose a photo file."));return}
 if(file.size>20*1024*1024){reject(Error("Choose a photo under 20 MB."));return}
 const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{try{const scale=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(im.height*scale));c.getContext("2d").drawImage(im,0,0,c.width,c.height);resolve(c.toDataURL("image/jpeg",.78))}catch(e){reject(e)}finally{URL.revokeObjectURL(u)}};im.onerror=()=>{URL.revokeObjectURL(u);reject(Error("This photo format could not be opened. Try JPEG or PNG."))};im.src=u})}
 const photoApi=String(window.VENTR_PHOTO_API||"").replace(/\/$/,"");
 async function refreshShared(){if(!photoApi)return;try{const r=await fetch(photoApi+"/photos/index");if(!r.ok)return;const index=await r.json();
 for(const [place,value] of photos)if(record(value)?.shared)photos.delete(place);
 Object.entries(index).forEach(([place,value])=>{const p=typeof value==="string"?{id:value}:value;if(p&&!photos.has(place))photos.set(place,{url:photoApi+"/photos/image/"+encodeURIComponent(p.id),by:p.by||"Community member",at:p.at||null,shared:true})});
 if(!drag&&!busy&&!$("ovl").firstChild)render()}catch(e){}}
 window.photoForm=function(id){sheet('<h3>Add your photo</h3><p>Choose a photo you took of this place. '+(photoApi?"Your display name and upload date appear with approved photos.":"Sharing is not connected yet. Your photo will be saved on this device.")+'</p><label for="photo-by">Display name</label><input id="photo-by" maxlength="30" value="'+esc(me.name==="You"?"":me.name)+'" placeholder="Name shown with photo"><label>Photo</label><input id="photo-file" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif"><label><input id="photo-own" type="checkbox"> I took this photo and have permission to use it.</label><div class="ra"><button class="btn pri" onclick="savePhoto(\''+id+'\')">Submit photo</button><button class="btn" onclick="openDetail(\''+id+'\')">Cancel</button></div><div class="mut" id="photo-msg"></div>')};
 window.savePhoto=async function(id){const msg=$("photo-msg"),by=$("photo-by").value.trim().slice(0,30);if(!by){msg.textContent="Enter a display name.";return}if(!$("photo-own").checked){msg.textContent="Please confirm this is your photo.";return}
 try{const data=await imageData($("photo-file").files[0]);
 if(photoApi){const r=await fetch(photoApi+"/photos",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({place:id,image:data,by,consent:true})});if(!r.ok)throw Error("Could not submit photo.");msg.textContent="Submitted for review. It will appear after approval.";return}
 const p={url:data,by,at:Date.now(),shared:false};await writePhoto(id,p);photos.set(id,p);refreshPhotoView(id)}catch(e){msg.textContent=e.message||"Could not save photo."}};
 window.removePhoto=async function(id){try{await writePhoto(id,null);photos.delete(id);refreshPhotoView(id)}catch(e){alert("Could not remove the photo.")}};
 window.chooseDirections=function(id){const x=all().find(v=>v.i===id);if(!x)return;const dest=x.ll?x.ll.join(","):x.n+" "+x.a,encoded=encodeURIComponent(dest);
 const links=[["Apple Maps","https://maps.apple.com/?dirflg=d&daddr="+encoded],["Google Maps","https://www.google.com/maps/dir/?api=1&destination="+encoded],["Waze","https://www.waze.com/ul?"+(x.ll?"ll="+encoded:"q="+encoded)+"&navigate=yes"]];
 sheet('<h3>Directions to '+esc(x.n)+'</h3><p>Choose a maps app or website.</p><div class="ra">'+links.map(([n,u])=>'<a class="btn" href="'+esc(u)+'" target="_blank" rel="noopener">'+n+'</a>').join("")+'</div><button class="btn" onclick="openDetail(\''+id+'\')">Back</button>')};
 db().then(d=>{const t=d.transaction("photos","readonly"),s=t.objectStore("photos"),r=s.openCursor();r.onsuccess=()=>{const c=r.result;if(c){photos.set(c.key,c.value);c.continue()}};t.oncomplete=()=>{if(!drag&&!busy&&!$( "ovl").firstChild)render();refreshShared()}}).catch(()=>refreshShared());
 if(photoApi){const originalDetail=openDetail;openDetail=function(id){originalDetail(id);const overlay=$("ovl").firstElementChild;
 refreshShared().then(()=>{if(overlay&&$("ovl").firstElementChild===overlay&&photos.has(id)){
 const box=overlay.querySelector(".detail-photo"),x=all().find(v=>v.i===id);if(box&&x)box.innerHTML=photoHtml(x,"detail-image")
 }})}}
 // Prioritize dates and times for scheduled events; undated places follow.
 window.eventOrder=function(a,b){if(a.occ.any!==b.occ.any)return a.occ.any?1:-1;if(a.occ.any)return (a.mi??1e9)-(b.mi??1e9)||a.n.localeCompare(b.n);
 return a.occ.s-b.occ.s||((a.ts||"99:99").localeCompare(b.ts||"99:99"))||a.n.localeCompare(b.n)};
 sortBy="soon";
 list=function(){const l=enr().filter(pass);return sortBy==="you"?forYou(l):l.sort(sortBy==="near"?(a,b)=>(a.mi??1e9)-(b.mi??1e9):window.eventOrder)};
 let eventLimit=100;
 function occurrences(x){if(x.occ.any)return [x];const result=[],end=addD(sod(now()),90);let o=x.occ;
 while(o&&result.length<40){const v={...x,occ:o};if(pass(v))result.push(v);if(o.s>end)break;
 const cursor=new Date(o.ed.getTime()+60000),next=nextOcc(x,cursor);if(!next||next.ed<=o.ed||next.s>end)break;o=next}
 return result}
 window.moreEvents=function(){eventLimit+=100;render()};
 vExplore=function(){const l=list();let h='<div class="ra"><button class="btn" onclick="go(\'add\')">Add a place or event</button></div>'+bar()+staleHTML();
 if(!l.length)return h+'<div class="empty s">Nothing matches. Try widening your range.</div>';
 h+='<div class="mut">'+l.length+' matches</div>';
 const events=l.filter(x=>!x.occ.any).flatMap(occurrences).sort(window.eventOrder),places=l.filter(x=>x.occ.any);
 let day="";events.slice(0,eventLimit).forEach(x=>{const k=ymd(x.occ.s);if(k!==day){day=k;h+='<div class="gh">'+esc(fw(x.occ.s))+'</div>'}h+=rowH(x)});
 if(events.length>eventLimit)h+='<button class="btn" onclick="moreEvents()">Show more events</button>';
 if(places.length)h+='<div class="gh">Places to explore anytime</div>'+places.map(x=>rowH(x)).join("");
 return h};
})();
