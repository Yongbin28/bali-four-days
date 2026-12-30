'use strict'
let conn,peer,hosting=false,connected=false,seq=0
function shareUI(){
 show('<h2>Travel together</h2><p>Connect two open browsers through PeerJS. Send the code privately to a trusted companion. Both browsers must stay open. Peer connections can expose network addresses to each other.</p><p>The host shares plans, votes, traveller names, checklist and expense entries. Joining replaces those items on this browser until you restore the saved copy. Both people can edit. The most recent edit wins. Photos, booking files, location and favourites stay private.</p><div class="buttons">'+act('Host a session','connectGroup(true)')+act('Join with code','connectGroup(false)')+act('Disconnect','disconnect()')+'</div><div id="statusGroup"></div><h3>Share a copy</h3><p>For networks that block direct connections. This is a snapshot, not a live sync.</p><button class="action" onclick="exportCopy()">Export shared plan</button><label class="file">Import shared plan<input type="file" accept=".json,application/json" onchange="importCopy(this)"></label>'+(read('backup',null)?act('Restore pre-join copy','restoreGroup()'):''))
 reportGroup()
}
function reportGroup(msg){if(!el('statusGroup'))return;el('statusGroup').textContent=msg||(connected?'Connected · edits are shared':hosting&&peer?.id?'Invite code: '+peer.id:'Not connected');el('statusGroup').className='secret'}
function disconnect(){let p=peer;peer=null;connected=false;hosting=false;conn=null;p?.destroy();reportGroup();el('sharing')?.remove()}
function snapshot(){return {plans,namesList,checks,bills,voteMap}}
function syncToPeer(){if(connected&&conn?.open)conn.send(JSON.stringify(snapshot()))}
function acceptShared(x){
 if(!Array.isArray(x?.plans)||x.plans.length!==4||!x.plans.every(valid)||!Array.isArray(x.namesList)||x.namesList.length>100||!x.namesList.every(n=>typeof n==='string'&&n.length<=28))return false
 if(!Array.isArray(x.bills)||x.bills.length>2000||!x.bills.every(b=>Number.isFinite(b.rm)&&b.rm>=0&&Number.isInteger(b.payer)&&b.payer>=0&&b.payer<100&&typeof b.what==='string'&&typeof b.label==='string'))return false
 if(typeof x.checks!=='object'||!x.checks||!x.voteMap||!Object.entries(x.voteMap).every(([k,v])=>/^\d-\d+$/.test(k)&&Array.isArray(v)&&v.every(a=>typeof a==='string')))return false
 plans=x.plans;namesList=x.namesList;voteMap=x.voteMap
 bills.splice(0,bills.length,...x.bills);tasks.forEach((_,i)=>checks[i]=!!x.checks[i])
 for(let [k,v] of Object.entries({plans,names:namesList,checks,bills,votes:voteMap}))save(k,v)
 plans.forEach((p,i)=>applyOrder(i));draw()
 if(panel.open&&el('purchase')&&!el('what').value)finance()
 if(panel.open&&el('progress'))more()
 return true
}
function restoreGroup(){if(confirm('Replace these shared items with your previous local copy?')){disconnect();acceptShared(read('backup',null));localStorage.removeItem('bali.backup');shareUI()}}
async function connectGroup(host){
 if(peer)return reportGroup('Disconnect first to start another session.')
 let code=host?'bali-'+crypto.randomUUID():prompt('Paste the host’s invite code')?.trim()
 if(!code||!/^bali-[a-f0-9-]{36}$/.test(code))return reportGroup('Use a valid private invite code.')
 if(!host&&!confirm('Join and replace your local plan, votes, names, checklist and expenses with the host’s copy?'))return
 if(!host){if(!read('backup',null))save('backup',snapshot());if(!read('backup',null))return reportGroup('Cannot save local backup.')}
 reportGroup('Opening connection…')
 try{
 if(!window.Peer)await loadLib('vendor/peerjs.min.js')
 hosting=host;const p=peer=new Peer(host?code:'guest-'+crypto.randomUUID())
 setTimeout(()=>{if(peer===p&&!connected&&(!host||conn)){disconnect();reportGroup('The network could not connect both browsers. Try sharing a copy.')}},35000);p.on('error',()=>{if(p===peer){disconnect();reportGroup('Connection failed. Check the code and network or try again.')}})
 p.on('open',()=>{if(host)reportGroup();else attach(p.connect(code,{reliable:true}))})
 p.on('connection',c=>{if(!host||conn){c.close();return}attach(c)})
 function attach(c){conn=c;c.on('open',()=>{
 if(c!==conn)return;if(host&&!confirm('Allow this companion to see and edit the shared itinerary and spending?')){c.close();return}
 connected=true;reportGroup();el('dock').insertAdjacentHTML('beforebegin','<button id="sharing" class="action" onclick="shareUI()">Sharing · Manage</button>');if(host)syncToPeer()
 })
 c.on('data',v=>{if(c!==conn||!connected||typeof v!=='string'||v.length>500000)return;try{if(!acceptShared(JSON.parse(v)))throw Error()}catch{reportGroup('Invalid update ignored.')}})
 c.on('close',()=>{if(c===conn)disconnect()})
 }
 }catch{disconnect();reportGroup('Connection service unavailable.')}
}
let keyring=null,vaultDB,urls=[]
async function storage(){
 if(vaultDB)return vaultDB
 return vaultDB=await new Promise((ok,no)=>{let req=indexedDB.open('island-private',1);req.onupgradeneeded=()=>req.result.createObjectStore('files');req.onsuccess=()=>ok(req.result);req.onerror=no})
}
async function dbCall(op,...args){let db=await storage();return new Promise((ok,no)=>{let tx=db.transaction('files','readwrite'),req=tx.objectStore('files')[op](...args);tx.oncomplete=()=>ok(req.result);tx.onabort=no;tx.onerror=no})}
const rand=n=>crypto.getRandomValues(new Uint8Array(n))
async function lockBytes(data){let iv=rand(12);return {iv,data:await crypto.subtle.encrypt({name:'AES-GCM',iv},keyring,data)}}
function unlockBytes(x){return crypto.subtle.decrypt({name:'AES-GCM',iv:x.iv},keyring,x.data)}
function clearKey(){keyring=null;urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
panel.addEventListener('close',clearKey)
async function vault(){
 clearKey();let header
 try{header=await dbCall('get','header')}catch{alert('Private storage is unavailable.');return}
 show('<h2>Private album & bookings</h2><p>Encrypted on this device only. Closing the panel locks it. Losing the passphrase or clearing browser data makes these files unrecoverable. Keep your originals.</p><form id="locked"><label>Passphrase<input type="password" autocomplete="off" required minlength="12" id="password"></label>'+(!header?'<label>Repeat<input type="password" autocomplete="off" required id="repeat"></label><p>Use at least 12 characters.</p>':'')+'<button class="action">'+(header?'Unlock':'Create vault')+'</button></form><p id="lockstatus"></p>')
 el('locked').onsubmit=async e=>{
 e.preventDefault();let pass=el('password').value;if(!header&&pass!==el('repeat').value){el('lockstatus').textContent='The passphrases differ.';return}
 const salt=header?.salt||rand(16),enc=new TextEncoder()
 try{let material=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey'])
 keyring=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 if(header)await unlockBytes(header);else await dbCall('put',{salt,...await lockBytes(enc.encode('Bali'))},'header')
 if(!panel.open){clearKey();return}await album()
 }catch{clearKey();if(el('lockstatus'))el('lockstatus').textContent='Unable to unlock. Check your passphrase and storage.'}
 }
}
async function album(){
 urls.forEach(u=>URL.revokeObjectURL(u));urls=[]
 show('<h2>Private files</h2><label class="file">Add photo or booking PDF (up to 8 MB)<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onchange="addFile(this)"></label><button class="action" onclick="panel.close()">Lock</button><div id="thumbs" class="thumbs"></div>')
 for(let id of await dbCall('getAllKeys')){
 if(id==='header'||!keyring||!el('thumbs'))continue
 let raw=new Uint8Array(await unlockBytes(await dbCall('get',id))),k=raw.indexOf(0),[name,type]=JSON.parse(new TextDecoder().decode(raw.slice(0,k)))
 let url=URL.createObjectURL(new Blob([raw.slice(k+1)],{type}));urls.push(url)
 let item=document.createElement('div'),a=document.createElement('a'),b=document.createElement('button')
 if(type.startsWith('image/')){let img=new Image();img.src=url;item.append(img)}
 a.download=name;a.href=url;a.textContent='Download '+name;b.textContent='Delete';b.onclick=async()=>{if(confirm('Delete this local copy?')){await dbCall('delete',id);album()}}
 item.append(a,document.createElement('br'),b);el('thumbs')?.append(item)
 }
}
async function addFile(input){let f=input.files[0];if(!f)return;if(f.size>8388608||!['image/jpeg','image/png','image/webp','application/pdf'].includes(f.type))return alert('Choose a JPG, PNG, WebP or PDF up to 8 MB.')
 try{let raw=await new Blob([JSON.stringify([f.name,f.type]),new Uint8Array([0]),f]).arrayBuffer();await dbCall('put',await lockBytes(raw),crypto.randomUUID());if(keyring)album()}catch{alert('No copy saved. Check browser storage.')}}
function exportCopy(){
 if(!confirm('Download an unencrypted copy with names, votes, expenses, plans and checklist? Share it privately.'))return
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}));a.download='bali-shared-plan.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
async function importCopy(input){
 let f=input.files[0];if(!f)return
 try{
 if(f.size>500000)throw Error()
 let copy=JSON.parse(await f.text())
 if(!confirm('Replace this browser’s shared items with the selected copy? Your private vault is unchanged.'))return
 disconnect();if(!read('backup',null))save('backup',snapshot())
 if(!read('backup',null)||!acceptShared(copy))throw Error()
 shareUI();reportGroup('Plan imported. Your previous copy is available below.')
 }catch{reportGroup('Could not import. Select a valid Bali guide export under 500 KB.')}
}
