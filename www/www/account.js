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
 function signedIn(user,username){
  store(SESSION,{uid:user.localId,email:user.email,username,refreshToken:user.refreshToken});
  me={...me,name:username,username};store("ventr.me",me);render();
 }
 function cleanName(raw){
  const n=String(raw).trim().toLowerCase();
  if(!/^[a-z0-9._]{3,20}$/.test(n)||n.startsWith(".")||n.endsWith(".")||n.includes(".."))throw Error("Username: 3–20 letters, numbers, periods or underscores. No period at either end or two in a row.");
  return n;
 }

 const field=(id,label,type,auto,value)=>'<label for="'+id+'">'+label+'</label><input id="'+id+'" type="'+type+'" autocomplete="'+auto+'" autocapitalize="none" value="'+esc(value||"")+'">';
 const button=(label,action,main)=>'<button class="btn'+(main?" pri":"")+'" data-account="'+action+'">'+label+'</button>';
 function show(title,body){
  sheet('<h3>'+title+'</h3>'+body+'<div class="mut" id="acc-msg" aria-live="polite"></div><button class="btn" onclick="openSettings()">Back to settings</button>');
  document.querySelectorAll("[data-account]").forEach(b=>b.onclick=()=>run(b));
 }
 const say=t=>{const m=$("acc-msg");if(m)m.textContent=t};

 window.openAccount=function(mode){
  if(!key())return show("Account","<p>Accounts aren’t set up yet.</p>");
  const s=session();
  if(s)return show("Account",'<p><b>@'+esc(s.username)+'</b><br>'+esc(s.email)+'</p><div class="ra">'+button("Log out","logout")+'</div><h3>Delete account</h3><p>This permanently removes your login, username and Ventr data on this device. Enter your password to confirm.</p>'+field("acc-pass","Password","password","current-password")+button("Delete Account","delete"));
  if(mode==="signup")return show("Create account",field("acc-name","Username (permanent)","text","username",me.username)+field("acc-email","Email","email","email")+field("acc-pass","Password","password","new-password")+'<div class="ra">'+button("Sign up","signup",true)+button("I have an account","showlogin")+'</div>');
  show("Log in",field("acc-email","Email","email","email")+field("acc-pass","Password","password","current-password")+'<div class="ra">'+button("Log in","login",true)+button("Create account","showsignup")+button("Forgot password","reset")+'</div>');
 };

 async function run(b){
  const action=b.dataset.account;
  if(action==="showlogin")return openAccount();
  if(action==="showsignup")return openAccount("signup");
  if(action==="logout"){localStorage.removeItem(SESSION);return openAccount()}
  const email=$("acc-email")?.value.trim(),password=$("acc-pass")?.value;
  b.disabled=true;say("Working…");
  try{
   if(action==="reset"){
    if(!email)throw Error("Type your email first.");
    await auth("sendOobCode",{requestType:"PASSWORD_RESET",email});
    say("If that email has an account, a reset link is on its way. Check spam too.");
   }else if(action==="signup"){
    const username=cleanName($("acc-name").value);
    const user=await auth("signUp",{email,password,returnSecureToken:true});
    try{await claim(user,username)}
    catch(e){await auth("delete",{idToken:user.idToken}).catch(()=>{});throw e}
    signedIn(user,username);openAccount();
   }else if(action==="login"){
    const user=await auth("signInWithPassword",{email,password,returnSecureToken:true});
    const username=await profileName(user);
    if(username){signedIn(user,username);openAccount()}
    else{ // signed up earlier but never got a username
     show("Choose a username",field("acc-name","Username (permanent)","text","username",me.username)+button("Save","claim",true));
     document.querySelector('[data-account="claim"]').onclick=async()=>{
      try{const n=cleanName($("acc-name").value);await claim(user,n);signedIn(user,n);openAccount()}catch(e){say(e.message)}
     };
    }
   }else if(action==="delete"){
    if(!password)throw Error("Enter your password.");
    if(!confirm("Delete your account and all Ventr data on this device? This cannot be undone."))return say("");
    const s=session();
    const user=await auth("signInWithPassword",{email:s.email,password,returnSecureToken:true});
    const username=await profileName(user);
    if(username)await commit([{delete:root+"/usernames/"+username},{delete:root+"/users/"+user.localId}],user.idToken);
    await auth("delete",{idToken:user.idToken});
    Object.keys(localStorage).filter(k=>k.startsWith("ventr.")).forEach(k=>localStorage.removeItem(k));
    try{indexedDB.deleteDatabase("ventr-community-photos")}catch(e){}
    location.reload();
   }
  }catch(e){say(e.message)}
  finally{b.disabled=false}
 }
})();
