/* First-launch guide and device-local profile. */
(function(){
 const previousAll=all;
 all=function(){return previousAll().map(x=>x.c==="Trails"?{...x,c:"Outdoors"}:x)};
 for(const field of ["c","seen"]){
  const values=taste[field];if(values&&Object.prototype.hasOwnProperty.call(values,"Trails")){
   values.Outdoors=(values.Outdoors||0)+(values.Trails||0);delete values.Trails;
  }
 }
 store("ventr.taste",taste);
 const guide=[
  {icon:"home",title:"Welcome to Ventr",text:"Find local events, places and outdoor adventures in one place.",items:["Explore what’s happening nearby.","Save ideas for later and keep track of your visits."]},
  {icon:"compass",title:"Discover your next stop",text:"Use Discover to browse one card at a time.",items:["Swipe right to save a place or event.","Swipe left to skip it.","Use Explore to browse by category, date or time."]},
  {icon:"pin",title:"Visit and earn XP",text:"Open a place to see its details, directions and available hours.",items:["Turn on location when you want to check in nearby.","Visits and reviews earn XP toward your next level.","Friends and the map help you share and explore rated places."]}
 ];
 let step=0,mode="",provider="",replay=false,shell=null,returnFocus=null;
 const validName=n=>typeof n==="string"&&n.length>=3&&n.length<=20&&/^[a-zA-Z0-9._]+$/.test(n)&&!n.startsWith(".")&&!n.endsWith(".")&&!n.includes("..");
 const complete=()=>{const s=load("ventr.onboarding",null);return !!s?.complete&&s.version>=2&&validName(me.username)&&(!window.VENTR_DIRECTORY_API||me.usernameClaimed)};
 function makeShell(){
  if(shell)return;
  shell=document.createElement("section");shell.className="setup-shell";shell.id="setup-shell";
  shell.setAttribute("role","dialog");shell.setAttribute("aria-modal","true");shell.setAttribute("aria-labelledby","setup-title");
  shell.addEventListener("keydown",e=>{
   if(e.key!=="Tab")return;
   const focusable=Array.from(shell.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]'));
   if(!focusable.length)return;
   const first=focusable[0],last=focusable[focusable.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  });
  document.body.appendChild(shell);
 }
 function show(){
  makeShell();document.body.classList.add("setup-lock");
  const progress=Array.from({length:4},(_,i)=>'<i class="'+(i<=step?"done":"")+'"></i>').join("");
  let content="";
  if(step<3){
   const g=guide[step];
   content='<div class="setup-art">'+glyph(g.icon)+'</div><h2 id="setup-title" tabindex="-1">'+g.title+'</h2><p>'+g.text+'</p>';
   if(step===1)content+='<div class="setup-demo-card" id="setup-demo-card"><small>Practice card</small><b>Hidden sculpture garden</b><span>Swipe or use the buttons below.</span></div><div class="setup-demo-actions"><button class="btn" onclick="setupDemo(\'skip\')">Skip</button><button class="btn pri" onclick="setupDemo(\'save\')">Save</button></div><div class="mut" id="setup-demo-msg" aria-live="polite"></div>';
   else if(step===2)content+='<div class="setup-xp-demo"><b id="demo-xp">Level 1 · 0 XP</b><div class="setup-xp-track"><i id="demo-xp-bar"></i></div><button class="btn" onclick="setupDemo(\'visit\')">Try a check-in</button><div class="mut" id="setup-demo-msg" aria-live="polite"></div></div>';
   content+='<ul class="setup-list">'+g.items.map(t=>'<li>'+t+'</li>').join("")+'</ul>';
   content+='<div class="setup-actions">'+(step?'<button class="btn" onclick="setupBack()">Back</button>':"")+'<button class="btn pri" onclick="setupNext()">Next</button></div>';
  }else if(mode==="local"){
   content='<div class="setup-art">'+glyph("people")+'</div><h2 id="setup-title" tabindex="-1">Choose your username</h2><p>Choose a permanent username. Use 3–20 letters, numbers, periods or underscores. No spaces, leading or trailing periods, or consecutive periods. You cannot change it after setup.</p><label for="setup-name">Username</label><input id="setup-name" minlength="3" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="e.g. city.explorer" value="'+esc(me.username||"")+'" oninput="showUsernameHint(this.value)"><div class="mut" id="username-hint">'+(window.VENTR_DIRECTORY_API?"A period cannot be first or last. Availability is checked when you finish.":"Local preview only. Global username availability is not connected.")+'</div><div class="setup-error" id="setup-error" aria-live="polite"></div><div class="setup-actions"><button class="btn" onclick="setupBack()">Back</button><button class="btn pri" id="setup-save" onclick="setupSave()">Finish setup</button></div>';
  }else if(mode==="provider"){
   content='<div class="setup-art">'+glyph("people")+'</div><h2 id="setup-title" tabindex="-1">'+esc(provider)+' sign-in</h2><p>'+esc(provider)+' sign-in is not connected in this version of Ventr.</p><div class="setup-note">You can create a local profile to explore the app on this device.</div><div class="setup-actions"><button class="btn" onclick="setupBack()">Back</button><button class="btn pri" onclick="setupLocal()">Create local profile</button></div>';
  }else{
   content='<div class="setup-art">'+glyph("people")+'</div><h2 id="setup-title" tabindex="-1">Set up your profile</h2><p>Choose how you want to use Ventr.</p><div class="setup-providers">'+["Google","Apple","Phone number"].map(p=>'<button class="btn" onclick="setupProvider(\''+p+'\')">Continue with '+p+'</button>').join("")+'</div><div class="setup-note">Online sign-in is not connected yet. A local profile is available now.</div><div class="setup-actions"><button class="btn" onclick="setupBack()">Back</button><button class="btn pri" onclick="setupLocal()">Create local profile</button></div>';
  }
  shell.innerHTML='<div class="setup-card"><div class="setup-brand"><strong>Ventr</strong>'+(replay?'<button class="lk" onclick="setupExit()">Exit guide</button>':'<span class="setup-step">Step '+(step+1)+' of 4</span>')+'</div><div class="setup-progress" aria-hidden="true">'+progress+'</div>'+content+'</div>';
  const card=shell.querySelector("#setup-demo-card");
  if(card){let x=null;card.addEventListener("pointerdown",e=>{x=e.clientX;card.setPointerCapture?.(e.pointerId)});
   card.addEventListener("pointerup",e=>{if(x!==null&&Math.abs(e.clientX-x)>45)setupDemo(e.clientX>x?"save":"skip");x=null});
   card.addEventListener("pointercancel",()=>{x=null});
  }
  shell.querySelector("#setup-title")?.focus();
 }
 window.setupDemo=function(action){
  const msg=$("setup-demo-msg");if(!msg)return;
  if(action==="visit"){const xp=$("demo-xp"),bar=$("demo-xp-bar");if(xp)xp.textContent="Level 1 · 10 XP";if(bar)bar.style.width="50%";msg.textContent="Practice check-in earned 10 XP.";return}
  const card=$("setup-demo-card");if(card){card.classList.remove("demo-save","demo-skip");void card.offsetWidth;card.classList.add(action==="save"?"demo-save":"demo-skip")}
  msg.textContent=action==="save"?"Saved in this practice example.":"Skipped in this practice example.";
 };
 window.setupNext=function(){if(replay&&step>=2&&complete()){setupExit();return}step=Math.min(3,step+1);mode="";show()};
 window.setupBack=function(){if(mode){mode="";show();return}step=Math.max(0,step-1);show()};
 window.setupProvider=function(p){provider=p;mode="provider";show()};
 window.setupLocal=function(){if(replay&&complete()){setupExit();return}mode="local";show()};
 function unlock(){
  document.body.classList.remove("setup-lock");shell?.remove();shell=null;
  render();returnFocus?.focus?.();returnFocus=null;
 }
 window.setupSave=async function(){
  const input=$("setup-name"),error=$("setup-error"),button=$("setup-save");
  button.disabled=true;const result=await saveVentrUsername(input.value);button.disabled=false;
  if(!result.ok){error.textContent=result.message;return}
  try{
   const next={...me,name:result.username,username:result.username,usernameClaimed:result.claimed};
   localStorage.setItem("ventr.me",JSON.stringify(next));
   localStorage.setItem("ventr.onboarding",JSON.stringify({complete:true,version:2}));
   me=next;S.welcomed=true;saveS();replay=false;unlock();
  }catch(e){error.textContent="This device could not save your profile. Please try again."}
 };
 window.setupExit=function(){if(!replay||!complete())return;replay=false;unlock()};
 window.openWalkthrough=function(){returnFocus=document.activeElement;closeS();step=0;mode="";replay=complete();show()};
 window.openUsernameSetup=function(){if(complete())return;returnFocus=document.activeElement;closeS();step=3;mode="local";replay=complete();show()};
 if(complete()){document.body.classList.remove("setup-lock")}
 else if(load("ventr.onboarding",null)?.complete){step=3;mode="local";show()}
 else show();
})();
