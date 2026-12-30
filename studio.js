'use strict'
const original=structuredClone({days,points,roads,ids,legsInfo})
const blankPlan=i=>({order:days[i].stops.map((_,j)=>j),times:original.days[i].stops.map(s=>s[0])})
let plans=read('plans',days.map((_,i)=>blankPlan(i))),namesList=read('names',[]),voteMap=read('votes',{}),dragIndex,draft,livePos,watchID,locPin
const person=i=>safe(namesList[i]||'Traveller '+(i+1))
const hhmm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
const mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3))
const act=(label,fn)=>'<button class="tool" onclick="'+fn+'">'+label+'</button>'
const show=html=>{inside.innerHTML=html;if(!panel.open)panel.showModal();panel.scrollTop=0}
const scenePics=['terraces.webp','1537996194471-e657df975ab4.webp','1552733407-5d5c46c3bb3b.webp','1573790387438-4da905039392.webp']
const themeNames=['Auto','Light','Dark']
function nightMode(change=true){
 let k=(read('night',0)+(change?1:0))%3
 if(change)save('night',k)
 let hour=timeNowHour()
 document.body.classList.toggle('dark',k===2||k===0&&(hour>=19||hour<7))
 el('night').textContent='Theme · '+themeNames[k]
}
const timeNowHour=()=>Number(nowBali().slice(11,13))
function vote(i,j){let id=i+'-'+j;let who=read('voter','')||crypto.randomUUID();save('voter',who)
 let a=voteMap[id]||[];voteMap[id]=a.includes(who)?a.filter(x=>x!==who):[...a,who];save('votes',voteMap);syncToPeer();detailsFor(i,j)}
function detailsFor(i,j){
 const [t,kind,name,mode,note,url]=days[i].stops[j],n=mealSlots[i].indexOf(j),m=n>=0?i*4+n:({'2:1':16,'2:3':17,'2:5':18,'1:2':19,'0:6':3})[i+':'+j],finn=i===2&&[5,6].includes(j)
 const entry=n>=0?dishes[m]:null,site=n>=0?days[i].meals[n][4]:({'2:1':'https://www.olfac3.com/find-us','2:3':'https://www.bodyworksbali.com','2:5':'https://finnsbeachclub.com/','1:2':days[1].meals[1][4]})[i+':'+j]
 const number=ids[i][j],q=points[i][number]
 const gallery=[...new Set([photos[m],altPhotos[m]].filter(Boolean))].map(src=>'<img loading="lazy" referrerpolicy="no-referrer" src="'+src+'" alt="'+safe(name)+'" onerror="this.remove()">').join('')
 show('<small>'+labels[i]+' Feb · '+t+' · '+kind+'</small><h2>'+name+'</h2><div class="gallery">'+gallery+'</div><p>'+note+'</p>'+
 (entry?'<p><b>'+entry[0]+'</b> · '+(entry[1]?'~RM '+entry[1]+' each':'Check lunch package')+'</p><p>Try '+entry[2]+'.</p><p>★ '+entry[3]+' from '+entry[4]+' reviews'+(finn?' for FINNS overall':'')+' · Dec 2026</p>':'')+
 (finn?'<div class="note"><b>FINNS on Saturday</b><p>Regular walk-in entry has no minimum spend. Sunset is a busy period, especially on Saturdays. Walk-in seating depends on availability. Daybeds and special events may cost extra. Allow RM180 per person for dinner, drinks and snacks.</p><p>Bring swimwear and a dry cover-up for dining.</p><p id="sun"></p>'+link('https://help.finnsbeachclub.com/hc/en-us/articles/15839699651087-1-General-Venue-Terms','Dress code')+' · '+link('https://bookings.finnsbeachclub.com/','Daybeds')+'</div>':'')+
 '<div class="links">'+link(url,'Map & popular times')+link(site,'Venue')+link(entry?.[5],'Menu')+link(entry?.[6],'Book')+'</div><div class="buttons">'+act('Vote · '+(voteMap[i+'-'+j]?.length||0),'vote('+i+','+j+')')+act('View day','jump('+i+','+j+')')+(q?act('Show pin','showPin('+i+','+number+')'):'')+act('All places','openPanel(1)')+'</div>')
 if(finn)sunset()
}
function sunset(){
 const d=58,g=2*Math.PI*(d-1)/365,eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g)
 const rad=Math.PI/180,lat=-8.6668*rad,h=Math.acos(Math.cos(90.833*rad)/(Math.cos(lat)*Math.cos(dec))-Math.tan(lat)*Math.tan(dec))/rad
 const min=Math.round(720-4*(115.1394-h)-eq+480),left=Math.ceil((Date.UTC(2027,1,27,0,min)-28800000-Date.now())/60000)
 if(el('sun'))el('sun').textContent='Sunset around '+hhmm(min)+' Bali time · '+(left>1440?Math.floor(left/1440)+' days away':left>0?Math.floor(left/60)+'h '+left%60+'m left':'Sunset has passed')
}
function showPin(i,q){panel.close();go(i);navigateTo(2);requestAnimationFrame(()=>{if(navigator.onLine)el('keys').children[q]?.click()})}
function km(a,b){return 6371*2*Math.asin(Math.min(1,Math.sqrt(Math.sin((a[0]-b[0])*Math.PI/360)**2+Math.cos(a[0]*Math.PI/180)*Math.cos(b[0]*Math.PI/180)*Math.sin((a[1]-b[1])*Math.PI/360)**2)))}
function coordinate(i,j){return original.points[i][original.ids[i][j]]?.slice(1)}
function nearest(){
 return days[day].stops.map((s,j)=>({j,name:s[2],dist:coordinate(day,j)?km(livePos,coordinate(day,j)):Infinity})).filter(x=>isFinite(x.dist)).sort((a,b)=>a.dist-b.dist)
}
function nearby(){
 if(watchID!=null){stopLocation();return}
 if(!navigator.geolocation){alert('Location is unavailable in this browser.');return}
 if(!confirm('Use your location on this device to show the closest planned stop? Tap Stop GPS to finish. Your coordinates are not saved or sent to your travel partner.'))return
 el('gps').textContent='Stop GPS'
 watchID=navigator.geolocation.watchPosition(p=>{
 livePos=[p.coords.latitude,p.coords.longitude];renderGPS();nextUpdate()
 },()=>{stopLocation();alert('Location unavailable. Check browser permissions and try again.')},{maximumAge:60000,timeout:16000})
}
function renderGPS(){if(!livePos)return
 locPin?.remove();locPin=L.circleMarker(livePos,{radius:7,color:'white',fillColor:'#006cd8',fillOpacity:1}).addTo(streetMap).bindPopup('Your location')
 let n=nearest()[0];el('gpsInfo').innerHTML='Closest planned stop: '+safe(n.name)+' · '+n.dist.toFixed(1)+' km straight line. '+act('Locate','navigateTo(2);requestAnimationFrame(()=>streetMap.setView(livePos,15))')
}
function stopLocation(){if(watchID!=null)navigator.geolocation.clearWatch(watchID);watchID=null;livePos=null;locPin?.remove();el('gpsInfo').textContent='';el('gps').textContent='Near me'}
function nextUpdate(){
 const i=day,p=plans[i],now=nowBali().slice(11,16),j=p.order.findIndex((v,k)=>today()<i||today()===i&&p.times[k]>now),box=el('nextStop')
 if(j<0){box.textContent='';return}
 const n=p.order[j],s=days[i].stops[n],q=ids[i][n],legData=legsInfo[i][q-1],same=j&&q===ids[i][p.order[j-1]],lead=!same&&legData?Number(legData[1].split('–').pop()):0
 let msg='Day starts at '+p.times[0]+' · '+days[i].stops[p.order[0]][2]
 if(today()===i){msg='Next at '+p.times[j]+' · '+s[2]+(lead?' · Leave by '+hhmm(Math.max(0,mins(p.times[j])-lead))+' from the previous stop':'')}
 box.innerHTML='<strong>'+msg+'</strong>'+(today()===i&&lead?' <p>Estimated arrival if you leave now: '+hhmm(Math.min(1439,mins(now)+lead))+' using the longer travel estimate. Check traffic.</p>':'')
}
function editor(reset=true){
 if(reset)draft=structuredClone(plans[day])
 show('<h2>Plan '+labels[day]+'</h2><p>Drag a stop or use the arrows. Times stay with their slots. Check opening hours and connections before saving.</p><div class="buttons">'+act('Suggest order','suggest()')+act('+15 min','delayBy(15)')+act('Reset day','draft=blankPlan(day);editor(false)')+'</div><p id="editMsg"></p>'+draft.order.map((j,k)=>'<div class="editrow" draggable="true" ondragstart="dragIndex='+k+'" ondragover="event.preventDefault()" ondrop="event.preventDefault();moveRow(dragIndex,'+k+')"><input aria-label="Start time" type="time" value="'+draft.times[k]+'" onchange="draft.times['+k+']=this.value"><span>'+days[day].stops[j][2]+'</span><button aria-label="Move up" onclick="moveRow('+k+','+(k-1)+')">↑</button><button aria-label="Move down" onclick="moveRow('+k+','+(k+1)+')">↓</button></div>').join('')+'<div class="buttons">'+act('Save day','commitDay()')+act('Cancel','panel.close()')+'</div>')
}
function moveRow(a,b){if(!Number.isInteger(a)||b<0||b>=draft.order.length)return;draft.order.splice(b,0,draft.order.splice(a,1)[0]);editor(false)}
function delayBy(n){let z=draft.times.map(t=>mins(t)+n);if(z.some(t=>t>=1440||!Number.isFinite(t))){el('editMsg').textContent='Times must fall within this day.';return}draft.times=z.map(hhmm);editor(false)}
function suggest(){
 const score=arr=>{let coords=arr.map(j=>coordinate(day,j)).filter(Boolean);return coords.slice(1).reduce((s,v,k)=>s+km(coords[k],v),0)}
 const allowed=[[3,5,6,7],[5,6,7],[1,2,3,4],[2,3]][day]
 let best=score(draft.order),orig=best,order=[...draft.order]
 for(let a=1;a<order.length-1;a++)for(let b=a+1;b<order.length-1;b++){
 if(!allowed.includes(draft.order[a])||!allowed.includes(draft.order[b]))continue
 let trial=[...draft.order];[trial[a],trial[b]]=[trial[b],trial[a]];let dist=score(trial);if(dist<best){best=dist;order=trial}}
 draft.order=order;editor(false);el('editMsg').textContent=orig-best>.05?'Suggested swap cuts about '+(orig-best).toFixed(1)+' km in straight-line distance. Review service hours before saving.':'No shorter swap found among flexible stops.'
}
function valid(p,i){const n=days[i].stops.length;return Array.isArray(p?.order)&&p.order.length===n&&new Set(p.order).size===n&&p.order.every(a=>Number.isInteger(a)&&a>=0&&a<n)&&Array.isArray(p.times)&&p.times.length===n&&p.times.every((v,j)=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v)&&(!j||v>p.times[j-1]))}
function commitDay(){if(!valid(draft,day)){el('editMsg').textContent='Use increasing times for every stop.';return}plans[day]=structuredClone(draft);save('plans',plans);panel.close();applyOrder(day);syncToPeer();view(0);draw()}
const routed=[0,0,0,0],modified=[false,false,false,false],generations=[0,0,0,0]
function applyOrder(i){
 const p=plans[i],gen=++generations[i];p.order.forEach((j,k)=>days[i].stops[j][0]=p.times[k])
 modified[i]=p.order.some((j,k)=>j!==k);routed[i]=0
 if(!modified[i]){for(let [key,arr] of Object.entries({points,roads,ids,legsInfo}))arr[i]=structuredClone(original[key][i]);return}
 let idx=[],pts=[],prev
 if(i===1||i===2)pts.push(original.points[i][0])
 for(let j of p.order){let pt=original.points[i][original.ids[i][j]];if(!pt){idx[j]=-1;continue}if(pt!==prev)pts.push(pt);prev=pt;idx[j]=pts.length-1}
 points[i]=pts;ids[i]=idx;roads[i]=pts.map(a=>a.slice(1));legsInfo[i]=pts.slice(1).map((a,j)=>[km(pts[j].slice(1),a.slice(1)).toFixed(1),'0'].join('/'))
 if(!navigator.onLine)return
 fetch('https://router.project-osrm.org/route/v1/driving/'+pts.map(a=>a[2]+','+a[1]).join(';')+'?overview=full&geometries=geojson').then(r=>r.json()).then(x=>{
 if(gen!==generations[i]||!x.routes?.[0])return
 let r=x.routes[0];roads[i]=r.geometry.coordinates.map(([x,y])=>[y,x]);legsInfo[i]=r.legs.map(l=>(l.distance/1000).toFixed(1)+'/'+Math.max(1,Math.ceil(l.duration/60)));routed[i]=1;if(day===i)draw()
 }).catch(()=>{})
}
const oldDraw=draw,oldView=view,oldLeg=leg
leg=q=>modified[day]?(routed[day]?'Drive '+legsInfo[day][q-1].split('/').join(' km · ')+' min, no traffic':legsInfo[day][q-1].split('/')[0]+' km straight line'):oldLeg(q)
view=k=>{
 oldView(k);if(k===2)return
 let articles=[...list.querySelectorAll('article')]
 for(let j of plans[day].order){
 let a=articles.find(e=>+e.dataset.j===j);if(!a)continue
 let s=days[day].stops[j];a.querySelector('time').textContent=s[0]
 let fn=()=>detailsFor(day,j);a.querySelector('.meta').insertAdjacentHTML('afterbegin',act('View details','detailsFor('+day+','+j+')'))
 let img=a.querySelector('img');if(img)img.onclick=fn
 if(modified[day]){a.querySelector('.leg')?.remove();let q=ids[day][j];if(q>0)a.lastElementChild.insertAdjacentHTML('beforeend','<div class="leg">'+leg(q)+'</div>')}
 list.append(a)
 }
 nextUpdate()
}
draw=()=>{
 document.body.style.setProperty('--land','url('+scenePics[day]+')');document.body.style.setProperty('--focus',['53%','42%','56%','46%'][day]);document.body.style.setProperty('--accent',colors[day])
 oldDraw();renderGPS()
 if(modified[day]){
 let pt=points[day],coords=p=>p.slice(1).join(',')
 legs.innerHTML=pt.slice(1).map((p,j)=>link('https://www.google.com/maps/dir/?api=1&origin='+coords(pt[j])+'&destination='+coords(p),'Leg '+(j+1))).join('')
 el('mapWarning').hidden=false;el('mapWarning').textContent=(routed[day]?'Updated driving route without traffic.':'Straight-line preview. Road routing unavailable or loading.')+' The illustration shows the original day. Recheck transfers and bookings.'
 }
}
function askTrip(){show('<h2>Ask Bali</h2><p>Search your saved plan on this device. Try a question or select a shortcut.</p><div class="buttons">'+['Lunch under RM50','45 minutes late','Rain plan','Total spending','Nearby'].map(t=>'<button class="tool" onclick="el(\'question\').value=this.textContent;answer()">'+t+'</button>').join('')+'<textarea rows="2" id="question" placeholder="What time is FINNS?"></textarea><button class="action" onclick="answer()">Ask</button><div id="answerBox"></div>')}
async function answer(){
 let q=el('question').value.trim().toLowerCase(),target=el('answerBox'),limit=+(q.match(/rm\s*(\d+)/)?.[1]||Infinity),delay=+(q.match(/(\d+)\s*min/)?.[1]||15)
 if(/late|delay/.test(q)){editor();delayBy(delay);return}
 if(/near|closest/.test(q)){if(!livePos){target.innerHTML='Enable Near me to see nearby stops. '+act('Use GPS','panel.close();nearby()');return}target.innerHTML=nearest().slice(0,4).map(n=>'<p>'+n.name+' · '+n.dist.toFixed(1)+' km straight line</p>').join('');return}
 if(/spent|spend|expense/.test(q)){target.textContent='Your group has logged '+money(bills.reduce((s,x)=>s+x.rm,0))+'.';return}
 if(/rain|wet/.test(q)){target.textContent=rain[day];return}
 let results=[]
 for(let i of [day,...[0,1,2,3].filter(i=>i!==day)])for(let j of plans[i].order){
 let [t,k,name]=days[i].stops[j],m=mealSlots[i].indexOf(j),dish=m>=0?dishes[i*4+m]:null,meal=q.match(/breakfast|lunch|dinner|tea/)?.[0]
 if(meal&&!k.toLowerCase().includes(meal))continue
 if(isFinite(limit)&&(!dish||!dish[1]||+dish[1].split('–')[0]>limit))continue
 if(!meal&&!isFinite(limit)&&!q.split(/\W+/).some(w=>w.length>2&&(k+' '+name).toLowerCase().includes(w)))continue
 results.push('<div class="item">'+labels[i]+' · '+t+' '+act(safe(name),'detailsFor('+i+','+j+')')+(dish?.[1]?' ~RM '+dish[1]:'')+'</div>')}
 target.innerHTML=results.slice(0,6).join('')||'<p>No matching stop. Try the venue name or a shortcut.</p>'
 if(!results.length&&window.LanguageModel){try{if(await LanguageModel.availability()==='available'){let model=await LanguageModel.create();target.textContent=await model.prompt('Use only this itinerary. Say when information is missing. '+JSON.stringify(days[day].stops.map(a=>a.slice(0,5)))+' Question: '+q);model.destroy()}}catch{}}
}
let sgd=read('sgd',{rate:3.1999,date:'2026-12-30'})
fetch('https://api.frankfurter.dev/v2/rate/SGD/MYR').then(x=>x.json()).then(x=>{if(x.rate>0&&x.date>=sgd.date){sgd=x;save('sgd',sgd);if(el('exchange'))convertMoney()}}).catch(()=>{})
function amountMYR(a,u){return u==='MYR'?a:u==='SGD'?a*sgd.rate:a/fx.rate}
function convertMoney(){let x=amountMYR(+el('amt').value,el('unit').value);el('exchange').textContent=money(x)+' · SGD '+(x/sgd.rate).toFixed(2)+' · IDR '+Math.round(x*fx.rate).toLocaleString()+' · Frankfurter IDR '+fx.date+', SGD '+sgd.date}
function dashboard(n,planned,spent){
 let pc=planned?spent*100/planned:0,unassigned=bills.filter(b=>b.day==null).reduce((s,b)=>s+b.rm,0)
 let bars=labels.map((l,i)=>{let total=bills.filter(b=>b.day===i).reduce((s,b)=>s+b.rm,0);return '<div class="line">'+l+'<b>'+money(total)+'</b></div><div class="meter"><b style="width:'+Math.min(100,total*400/(planned||1))+'%"></b></div>'}).join('')
 el('purchase').insertAdjacentHTML('beforebegin','<div class="row"><div class="ring" style="background:conic-gradient(#be5629 '+Math.min(pc,100)+'%,#c9d5ca 0)"><b>'+(planned?Math.round(pc)+'%':'—')+'</b></div><div><strong>'+money(Math.max(0,planned-spent)/Math.max(1,4-Math.max(0,Math.min(today(),3))))+'</strong><p>Group allowance per remaining day</p></div></div><details class="ledger"><summary>Daily spend vs '+money(planned/4)+' average plan</summary>'+bars+(unassigned?'Undated: '+money(unassigned):'')+costs.map(([c])=>'<p>'+c+' · '+money(bills.filter(b=>b.category===c).reduce((s,b)=>s+b.rm,0))+'</p>').join('')+'</details>'+act('Name travellers','editNames()'))
 el('purchase').insertAdjacentHTML('afterbegin','<label class="file">Scan receipt on this device<input type="file" accept="image/*" onchange="scan(this)"></label><p id="ocr"></p><label>Travel day<select id="billDay">'+labels.map((v,i)=>'<option value="'+i+'" '+(i===day?'selected':'')+'>'+v+'</option>').join('')+'</select></label><label>Category<select id="category">'+costs.map(c=>'<option>'+c[0]+'</option>').join('')+'</select></label>')
 Array.from(el('payer').options).forEach((o,i)=>o.textContent=namesList[i]||o.textContent)
}
function editNames(){let n=+fields.querySelector('input').value;show('<h2>Travellers</h2><form id="namesForm">'+Array.from({length:n},(_,i)=>'<label>Traveller '+(i+1)+'<input maxlength="28" autocomplete="off"></label>').join('')+'<button class="action">Save names</button></form>');let a=[...el('namesForm').querySelectorAll('input')];a.forEach((x,i)=>x.value=namesList[i]||'');el('namesForm').onsubmit=e=>{e.preventDefault();namesList=a.map(x=>x.value.trim());save('names',namesList);syncToPeer();finance()}}
function loadLib(src){return new Promise((ok,no)=>{let s=document.createElement('script');s.onload=ok;s.onerror=no;s.src=src;document.head.append(s)})}
async function scan(input){
 let file=input.files[0],out=el('ocr'),worker;if(!file)return
 out.textContent='Reading the receipt locally…'
 try{if(!window.Tesseract)await loadLib('vendor/tesseract.min.js')
 let base=new URL('vendor/',location.href).href
 worker=await Tesseract.createWorker('eng',1,{workerPath:base+'worker.min.js',corePath:base+'tesseract-core-lstm.wasm.js',langPath:base.slice(0,-1),workerBlobURL:false})
 let text=(await worker.recognize(file)).data.text
 let line=text.split('\n').reverse().find(t=>/total|amount due|balance due/i.test(t)&&!/sub.?total/i.test(t)&&/\d/.test(t))
 let num=line?.match(/[\d][\d.,]*/g)?.pop()
 if(!num||!el('amt'))throw Error()
 let v=Number(num.replace(/[.,](?=\d{3}(?:\D|$))/g,'').replace(',','.'));if(!(v>0))throw Error()
 el('unit').value=/SGD|S\$/i.test(text)?'SGD':/MYR|\bRM/i.test(text)?'MYR':'IDR'
 el('amt').value=v;convertMoney();out.textContent='Check the amount and currency before adding. Read: '+line
 }catch{out.textContent='Could not confirm the total. Enter it manually.'}finally{worker?.terminate()}}
function moreTools(){inside.insertAdjacentHTML('afterbegin','<div class="buttons">'+act('Private album & bookings','vault()')+act('Travel together','shareUI()')+act('Ask Bali','askTrip()')+'</div>')}
document.querySelector('header').insertBefore(el('night'),document.querySelector('.budgetBtn'))
el('nextStop').insertAdjacentHTML('beforebegin','<div id="gpsInfo"></div>')
nightMode(false);setInterval(()=>nightMode(false),60000)
plans.forEach((p,i)=>{if(!valid(p,i))plans[i]=blankPlan(i);applyOrder(i)})
onhashchange()

clock=()=>{
 let i=today(),t=nowBali().slice(11,16),p=plans[day],j=p.order[p.times.findLastIndex(a=>a<=t)]
 el('count').textContent=i<0?(-i)+' days to go  →':i>3?'Trip complete · See itinerary':'Day '+(i+1)+' · Jump to now →'
 document.querySelectorAll('#list article').forEach(a=>a.classList.toggle('now',i===day&&Number(a.dataset.j)===j))
}
jump=(i,j)=>{panel.close();view(0);go(i);document.querySelector('article[data-j="'+j+'"]')?.scrollIntoView({block:'center'})}
