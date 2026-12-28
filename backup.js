(function(){
 const keys=["ventr.me","ventr.checks","ventr.friends","ventr.pins","ventr.custom","ventr.colls","ventr.active","ventr.done","ventr.taste","ventr.eng","ventr.reviews","ventr.onboarding"];
 window.openBackup=function(){
  sheet('<h3>Move or back up your progress</h3><p>Copy your profile, saved lists, visits, reviews and friends to another device. Photos and settings are not included.</p><p>Keep the backup private. It includes your activity and friend information.</p><div class="ra"><button class="btn pri" onclick="makeBackup()">Create backup</button><button class="btn" onclick="restoreBackup()">Restore backup</button></div><div id="backup-area"></div><button class="btn" onclick="openSettings()">Back to settings</button>');
 };
 window.makeBackup=function(){
  const data={format:"ventr-backup",version:1,records:{}};
  for(const k of keys){const v=load(k,null);if(v!==null)data.records[k]=v}
  const area=$("backup-area");area.innerHTML='<label for="backup-text">Copy this backup and keep it somewhere private</label><textarea id="backup-text" rows="7" readonly></textarea><button class="btn" onclick="copyBackup()">Copy</button><div class="mut" id="backup-msg"></div>';
  $("backup-text").value=JSON.stringify(data);
 };
 window.copyBackup=async function(){const t=$("backup-text"),m=$("backup-msg");try{await navigator.clipboard.writeText(t.value);m.textContent="Copied."}catch(e){t.focus();t.select();m.textContent="Select and copy the text."}};
 window.restoreBackup=function(){
  $("backup-area").innerHTML='<label for="restore-text">Paste a Ventr backup</label><textarea id="restore-text" rows="6"></textarea><button class="btn pri" onclick="applyBackup()">Restore</button><div class="mut" id="backup-msg"></div>';
 };
 window.applyBackup=function(){
  const msg=$("backup-msg");let data;
  try{data=JSON.parse($("restore-text").value)}catch(e){msg.textContent="That backup could not be read.";return}
  if(!data||data.format!=="ventr-backup"||data.version!==1||!data.records||!data.records["ventr.me"]||!Array.isArray(data.records["ventr.colls"])||!data.records["ventr.colls"].length){msg.textContent="Choose a complete Ventr backup.";return}
  if(!confirm("Restoring replaces this device's Ventr profile and progress. Continue?"))return;
  try{for(const k of keys)if(Object.prototype.hasOwnProperty.call(data.records,k))localStorage.setItem(k,JSON.stringify(data.records[k]));location.reload()}catch(e){msg.textContent="Restore could not finish. Check available device storage."}
 };
})();
