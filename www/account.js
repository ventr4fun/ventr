/* Optional online account (Firebase Authentication + Firestore, no SDK needed). */
(function(){
 const PROJECT="ventr-70dca",SESSION="ventr.auth";
 const root="projects/"+PROJECT+"/databases/(default)/documents";
 const store_="https://firestore.googleapis.com/v1/";
 const key=()=>window.VENTR_FIREBASE_API_KEY||"";
 const session=()=>load(SESSION,null);
 const messages={
  EMAIL_EXISTS:"That email already has an account. Try logging in.",
  INVALID_EMAIL:"Enter a valid email address.",
  INVALID_LOGIN_CREDENTIALS:"Wrong email or password.",
  EMAIL_NOT_FOUND:"Wrong email or password.",
  INVALID_PASSWORD:"Wrong email or password.",
  MISSING_PASSWORD:"Enter your password.",
  WEAK_PASSWORD:"Use a password with at least 6 characters.",
  TOO_MANY_ATTEMPTS_TRY_LATER:"Too many attempts. Wait a few minutes.",
  OPERATION_NOT_ALLOWED:"Email sign-in is turned off in Firebase."
 };
 async function call(url,options){
  let r;try{r=await fetch(url,options)}catch(e){throw Error("No connection. Please try again.")}
  const body=await r.json().catch(()=>({}));
  if(!r.ok){
   const code=String(body.error?.message||"").split(" ")[0];
   const err=Error(messages[code]||"Something went wrong ("+(code||r.status)+").");err.status=r.status;throw err;
  }
  return body;
 }
 const post=(url,data,token)=>call(url,{method:"POST",headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},body:JSON.stringify(data)});
 const auth=(action,data)=>post("https://identitytoolkit.googleapis.com/v1/accounts:"+action+"?key="+encodeURIComponent(key()),data);
 const get=(path,token)=>call(store_+root+"/"+path,{headers:{Authorization:"Bearer "+token}});
 const commit=(writes,token)=>post(store_+root+":commit",{writes},token);
 const doc=(path,fields)=>({update:{name:root+"/"+path,fields},currentDocument:{exists:false}});

 // Reserves the username and creates the profile together, or neither.
 async function claim(user,username){
  try{
   await commit([doc("usernames/"+username,{uid:{stringValue:user.localId}}),doc("users/"+user.localId,{username:{stringValue:username}})],user.idToken);
  }catch(e){
   let taken=false;try{await get("usernames/"+username,user.idToken);taken=true}catch(_){}
   throw Error(taken?"That username is taken. Try another.":e.message);
  }
 }
 async function profileName(user){
  try{return (await get("users/"+user.localId,user.idToken)).fields.username.stringValue}
  catch(e){if(e.status===404)return "";throw e}
 }
 async function profile(user){
  try{
   const f=(await get("users/"+user.localId,user.idToken)).fields;
   return {username:f.username.stringValue,photo:f.photo?.stringValue||"",changedAt:f.changedAt?.timestampValue||""};
  }catch(e){if(e.status===404)return null;throw e}
 }
 function saveMe(changes){me={...me,...changes};store("ventr.me",me);paintNav();render()}
 function signedIn(user,p){
  store(SESSION,{uid:user.localId,email:user.email,username:p.username,changedAt:p.changedAt,refreshToken:user.refreshToken});
  saveMe({name:p.username,username:p.username,photo:p.photo});
 }
 // A fresh login token for changes made after sign-in.
 async function token(){
  const t=await call("https://securetoken.googleapis.com/v1/token?key="+encodeURIComponent(key()),{method:"POST",body:new URLSearchParams({grant_type:"refresh_token",refresh_token:session().refreshToken})});
  return t.id_token;
 }
 const setPhoto=(uid,photo,t)=>commit([{update:{name:root+"/users/"+uid,fields:{photo:{stringValue:photo}}},updateMask:{fieldPaths:["photo"]},currentDocument:{exists:true}},
  {update:{name:root+"/photos/"+uid,fields:{photo:{stringValue:photo}}}}],t); // photos/ is what friends can see
 function cleanName(raw){
  const n=String(raw).trim().toLowerCase();
  if(!/^[a-z0-9._]{3,20}$/.test(n)||n.startsWith(".")||n.endsWith(".")||n.includes(".."))throw Error("Username: 3–20 letters, numbers, periods or underscores. No period at either end or two in a row.");
  return n;
 }

 const closeButton='<button class="btn" onclick="closeS()">Close</button>';
 const field=(id,label,type,auto,value)=>'<label for="'+id+'">'+label+'</label><input id="'+id+'" type="'+type+'" autocomplete="'+auto+'" autocapitalize="none" value="'+esc(value||"")+'">';
 const button=(label,action,main)=>'<button class="btn'+(main?" pri":"")+'" data-account="'+action+'">'+label+'</button>';
 function show(title,body){
  sheet('<h3>'+title+'</h3>'+body+'<div class="mut" id="acc-msg" aria-live="polite"></div>'+closeButton);
  document.querySelectorAll("[data-account]").forEach(b=>b.onclick=()=>run(b));
 }
 const say=t=>{const m=$("acc-msg");if(m)m.textContent=t};

 const safe=p=>/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(p||"");
 const photoTag=(size,p=me.photo)=>safe(p)?'<img src="'+p+'" alt="" style="width:'+size+'px;height:'+size+'px;border-radius:50%;object-fit:cover;display:block">':"";
 function paintNav(){const el=$("nav-photo");if(el)el.innerHTML=photoTag(26)||glyph("people")}
 const row=(label,action)=>'<button class="btn" style="width:100%;margin-top:8px;text-align:left" onclick="'+action+'">'+label+'</button>';

 // Leaderboard pictures: yours from this device, friends' from their account.
 const seen={};
 const circle=(name,p)=>photoTag(36,p)||'<span class="avatar">'+esc(String(name||"?").slice(0,1).toUpperCase())+'</span>';
 window.boardAvatar=function(r){
  const id=r.me?"":friends.find(f=>f.u===r.u)?.a;
  if(r.me||!id||!session())return circle(r.n,r.me?me.photo:"");
  if(!(id in seen)){seen[id]="";loadPhoto(id,r.n)}
  return '<span data-photo="'+esc(id)+'">'+circle(r.n,seen[id])+'</span>';
 };
 async function loadPhoto(id,name){
  try{
   seen[id]=(await get("photos/"+id,await token())).fields?.photo?.stringValue||"";
   document.querySelectorAll('[data-photo="'+id+'"]').forEach(el=>el.innerHTML=circle(name,seen[id]));
  }catch(e){} // no photo yet: keep the initial
 }
 const signedOut=()=>saveMe({name:"You",username:"",photo:""});
 // Sharing a friend code needs an account.
 for(const name of ["shareInvite","copyInvite","shareMine"]){const old=window[name];window[name]=(...a)=>session()?old(...a):openAccount("signup")}
 window.copyFriendCode=async function(){
  const box=$("my-code");
  try{await navigator.clipboard.writeText(box.value);$("code-status").textContent="Code copied."}
  catch(e){box.select();$("code-status").textContent="Press and hold, or Ctrl + C, to copy."}
 };

 window.vAccount=function(){
  const s=session();
  let h='<div class="hd">Account</div><div class="rc" style="display:flex;gap:14px;align-items:center">'+(photoTag(72)||'<span class="avatar" style="width:72px;height:72px;font-size:28px">'+esc(String(me.username||"G").slice(0,1).toUpperCase())+'</span>')+'<div><b>@'+esc(s?s.username:"guest")+'</b><div class="mut">'+esc(s?s.email:"Not signed in")+'</div></div></div>';
  if(s)h+='<div class="rc"><b>Profile photo</b><div class="ra"><label class="btn" for="acc-photo">'+(me.photo?"Change photo":"Add photo")+'</label>'+(me.photo?'<button class="btn" onclick="removeAccountPhoto()">Remove</button>':"")+'</div><input type="file" id="acc-photo" accept="image/*" style="display:none" onchange="pickAccountPhoto(this)"><div class="mut" id="photo-status" aria-live="polite"></div></div>';
  if(s)h+='<div class="rc"><b>Your friend code</b><div class="mut">Friends paste this in the Friends tab. It includes your username and XP totals.</div><input type="text" id="my-code" readonly onfocus="this.select()" value="'+esc(makeCode(curM(),false))+'"><div class="ra"><button class="btn pri" onclick="copyFriendCode()">Copy code</button><button class="btn" onclick="shareInvite()">Share</button></div><div class="mut" id="code-status" aria-live="polite"></div></div>';
  if(s)h+='<div class="rc"><b>Account settings</b>'+row("Change username","openAccount('username')")+row("Change email","openAccount('email')")+row("Change password","openAccount('password')")+row("Log out","accountLogOut()")+row("Delete account","openAccount('delete')")+'</div>';
  else h+='<div class="rc"><b>Sign in</b><div class="mut">Create an account to add a username and photo and get your friend code.</div><div class="ra"><button class="btn pri" onclick="openAccount(\'signup\')">Create account</button><button class="btn" onclick="openAccount()">Log in</button></div></div>';
  return h+'<div class="rc"><b>App</b>'+row("App settings","openSettings()")+row("Walkthrough","openWalkthrough()")+row("Back up or restore progress","openBackup()")+'</div>';
 };

 const status=t=>{const m=$("photo-status");if(m)m.textContent=t};
 async function savePhotoValue(photo){
  const s=session();
  try{
   status("Saving…");
   if(!s)return;
   await setPhoto(s.uid,photo,await token());
   saveMe({photo});
  }catch(e){status(e.message)}
 }
 window.removeAccountPhoto=()=>savePhotoValue("");
 // Drag and zoom to crop. Redrawing also removes location data from the picture.
 window.pickAccountPhoto=function(input){
  const file=input.files[0];if(!file)return;input.value="";
  const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{URL.revokeObjectURL(url);cropper(img)};
  img.onerror=()=>{URL.revokeObjectURL(url);status("That picture couldn’t be opened. Try a JPG or PNG.")};
  img.src=url;
 };
 function cropper(img){
  sheet('<h3>Crop your photo</h3><p>Drag to move. Use the slider to zoom.</p><canvas id="crop" width="480" height="480" style="width:100%;max-width:260px;display:block;margin:0 auto;border-radius:50%;touch-action:none;cursor:move"></canvas><label for="zoom">Zoom</label><input type="range" id="zoom" min="1" max="4" step="0.01" value="1" style="width:100%"><div class="ra"><button class="btn pri" id="crop-save">Use photo</button><button class="btn" onclick="closeS()">Cancel</button></div>');
  const c=$("crop"),g=c.getContext("2d"),base=480/Math.min(img.width,img.height);
  let z=1,x=(480-img.width*base)/2,y=(480-img.height*base)/2,last=null;
  const draw=()=>{const w=img.width*base*z,h=img.height*base*z;x=Math.min(0,Math.max(480-w,x));y=Math.min(0,Math.max(480-h,y));g.fillStyle="#fff";g.fillRect(0,0,480,480);g.drawImage(img,x,y,w,h)};
  $("zoom").oninput=e=>{const n=+e.target.value;x=240-(240-x)*n/z;y=240-(240-y)*n/z;z=n;draw()};
  c.onpointerdown=e=>{last=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};
  c.onpointermove=e=>{if(!last)return;const k=480/c.clientWidth;x+=(e.clientX-last[0])*k;y+=(e.clientY-last[1])*k;last=[e.clientX,e.clientY];draw()};
  c.onpointerup=c.onpointercancel=()=>last=null;
  $("crop-save").onclick=()=>{const out=document.createElement("canvas");out.width=out.height=160;out.getContext("2d").drawImage(c,0,0,160,160);closeS();go("account");savePhotoValue(out.toDataURL("image/jpeg",.8))};
  draw();
 }
 window.accountLogOut=function(){localStorage.removeItem(SESSION);signedOut()};

 window.openAccount=function(mode){
  if(!key())return show("Account","<p>Accounts aren’t set up yet.</p>");
  const s=session();
  if(!s){
   if(mode==="signup")return show("Create account",field("acc-name","Username","text","username",me.username)+field("acc-email","Email","email","email")+field("acc-pass","Password","password","new-password")+field("acc-pass2","Repeat password","password","new-password")+'<div class="ra">'+button("Sign up","signup",true)+button("I have an account","showlogin")+'</div>');
   return show("Log in",field("acc-email","Email","email","email")+field("acc-pass","Password","password","current-password")+'<div class="ra">'+button("Log in","login",true)+button("Create account","showsignup")+button("Forgot password? Email me a reset link","reset")+'</div>');
  }
  const current=field("acc-pass","Current password","password","current-password");
  if(mode==="username"){
   const next=s.changedAt?new Date(Date.parse(s.changedAt)+30*864e5):null;
   if(next&&next>new Date())return show("Change username","<p>You can change it again on "+next.toLocaleDateString()+".</p>");
   return show("Change username","<p>You can change your username once every 30 days.</p>"+field("acc-name","New username","text","username")+button("Save username","username",true));
  }
  if(mode==="email")return show("Change email","<p>We’ll email a confirmation link to the new address. After you open it, log in again.</p>"+field("acc-email","New email","email","email")+current+button("Send link","email",true));
  if(mode==="password")return show("Change password",current+field("acc-new","New password","password","new-password")+field("acc-pass2","Repeat new password","password","new-password")+button("Save password","password",true));
  if(mode==="delete")return show("Delete account","<p>This permanently removes your login, username, photo and Ventr data on this device.</p>"+current+button("Delete Account","delete"));
  closeS();go("account");
 };

 async function run(b){
  const action=b.dataset.account;
  if(action==="showlogin")return openAccount();
  if(action==="showsignup")return openAccount("signup");
  const email=$("acc-email")?.value.trim(),password=$("acc-pass")?.value;
  const verify=()=>{if(!password)throw Error("Enter your password.");return auth("signInWithPassword",{email:session().email,password,returnSecureToken:true})};
  const done=()=>{closeS();go("account")};
  b.disabled=true;say("Working…");
  try{
   if(action==="reset"){
    if(!email)throw Error("Type your email first.");
    await auth("sendOobCode",{requestType:"PASSWORD_RESET",email});
    say("If that email has an account, a reset link is on its way. Check spam too.");
   }else if(action==="signup"){
    const username=cleanName($("acc-name").value),photo="";
    if(password!==$("acc-pass2").value)throw Error("The passwords don’t match.");
    const user=await auth("signUp",{email,password,returnSecureToken:true});
    try{await claim(user,username)}
    catch(e){await auth("delete",{idToken:user.idToken}).catch(()=>{});throw e}
    signedIn(user,{username,photo,changedAt:""});done();
   }else if(action==="login"){
    const user=await auth("signInWithPassword",{email,password,returnSecureToken:true});
    const p=await profile(user);
    if(p){signedIn(user,p);done()}
    else{ // signed up earlier but never got a username
     show("Choose a username",field("acc-name","Username","text","username",me.username)+button("Save","claim",true));
     document.querySelector('[data-account="claim"]').onclick=async()=>{
      try{const n=cleanName($("acc-name").value);await claim(user,n);signedIn(user,{username:n,photo:"",changedAt:""});done()}catch(e){say(e.message)}
     };
    }
   }else if(action==="username"){
    const s=session(),name=cleanName($("acc-name").value);
    if(name===s.username)throw Error("That’s already your username.");
    const t=await token();
    try{
     await commit([doc("usernames/"+name,{uid:{stringValue:s.uid}}),{delete:root+"/usernames/"+s.username},
      {update:{name:root+"/users/"+s.uid,fields:{username:{stringValue:name}}},updateMask:{fieldPaths:["username"]},updateTransforms:[{fieldPath:"changedAt",setToServerValue:"REQUEST_TIME"}],currentDocument:{exists:true}}],t);
    }catch(e){
     let taken=false;try{await get("usernames/"+name,t);taken=true}catch(_){}
     throw Error(taken?"That username is taken. Try another.":"Couldn’t change it. Usernames can change once every 30 days.");
    }
    store(SESSION,{...s,username:name,changedAt:new Date().toISOString()});
    saveMe({name,username:name});done();
   }else if(action==="password"){
    const next=$("acc-new").value;
    if(next.length<6)throw Error("Use a password with at least 6 characters.");
    if(next!==$("acc-pass2").value)throw Error("The new passwords don’t match.");
    const user=await verify();
    const updated=await auth("update",{idToken:user.idToken,password:next,returnSecureToken:true});
    store(SESSION,{...session(),refreshToken:updated.refreshToken});
    say("Password changed.");
   }else if(action==="email"){
    if(!email)throw Error("Enter the new email.");
    const user=await verify();
    await auth("sendOobCode",{requestType:"VERIFY_AND_CHANGE_EMAIL",idToken:user.idToken,newEmail:email});
    say("Check the new inbox for the link. Then log out and log in with the new email.");
   }else if(action==="delete"){
    if(!password)throw Error("Enter your password.");
    if(!confirm("Delete your account and all Ventr data on this device? This cannot be undone."))return say("");
    const user=await verify();
    const p=await profile(user);
    if(p)await commit([{delete:root+"/usernames/"+p.username},{delete:root+"/photos/"+user.localId},{delete:root+"/scores/"+user.localId},{delete:root+"/users/"+user.localId}],user.idToken);
    await auth("delete",{idToken:user.idToken});
    Object.keys(localStorage).filter(k=>k.startsWith("ventr.")).forEach(k=>localStorage.removeItem(k));
    try{indexedDB.deleteDatabase("ventr-community-photos")}catch(e){}
    location.reload();
   }
  }catch(e){say(e.message)}
  finally{b.disabled=false}
 }
 // Live scores: publish yours when it changes, and read friends' latest.
 let cached=null,sent="",pulled=0,timer=null,busy=false;
 async function liveToken(){
  const uid=session().uid;
  if(!cached||cached.uid!==uid||Date.now()-cached.at>3e6)cached={uid,at:Date.now(),value:await token()};
  return cached.value;
 }
 async function publish(){
  const s=session();if(!s)return;
  const mark=JSON.stringify([s.uid,me.name,curM(),myPts(curM()),scoreShareHistory()]);
  if(mark===sent)return;
  await commit([{update:{name:root+"/scores/"+s.uid,fields:{code:{stringValue:makeCode(curM(),false)}}}}],await liveToken());
  sent=mark;
 }
 async function pull(force){
  if(!session()||(!force&&Date.now()-pulled<60000))return;
  pulled=Date.now();let changed=false;
  const t=await liveToken();
  await Promise.all(friends.filter(f=>f.a).map(async f=>{
   try{
    const r=parseCode((await get("scores/"+f.a,t)).fields.code.stringValue);
    if(!r||r.u!==f.u||r.a!==f.a)return;
    const before=JSON.stringify([f.n,f.ms[r.m]?.p,f.ms[r.m]?.c,f.history?.days,f.history?.months]);
    f.n=r.n;f.ms[r.m]={p:r.p,c:r.c,t:r.t};if(r.history)f.history={...r.history,t:r.t};
    if(before!==JSON.stringify([f.n,r.p,r.c,f.history?.days,f.history?.months]))changed=true;
   }catch(e){} // friend has not updated their app yet, or is offline
  }));
  if(!changed)return;
  store("ventr.friends",friends);
  if(view==="friends"){const typed=$("fcode")?.value;render();if(typed)$("fcode").value=typed}
 }
 async function sync(force){
  if(busy)return;busy=true;
  try{await publish();if(view==="friends"||force)await pull(force)}catch(e){}
  finally{busy=false}
 }
 const plainRender=window.render;
 window.render=function(...a){plainRender(...a);clearTimeout(timer);timer=setTimeout(sync,1500)};
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)sync(true)});
 setInterval(()=>{if(!document.hidden)sync()},60000);

 if(!session()&&(me.username||me.photo))signedOut();
 // Share an earlier photo with friends.
 if(session()&&me.photo)token().then(t=>setPhoto(session().uid,me.photo,t)).catch(()=>{});
 paintNav();render();
})();
