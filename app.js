const colors=['#1465ba','#bc4416','#047458','#7c36ae']
const ids=[[-1,0,1,2,3,4,5,5,6],[1,2,2,2,3,3,4,5,6,7],[1,2,3,4,5,6,6,7],[1,2,3,4,5,6,6,6]]
const mealSlots=[[0,3,5,7],[0,3,7,8],[0,2,4,6],[0,2,3,6]]
const legsInfo=[['11.4/45–90','6.9/15–30','3.1/15–30','7.5/20–35','0.4/10–15/W','3.6/15–30'],['6.9/15–30','29.9/75–120','19.4/45–90','0.1/5–10/W','1.4/20–30/W','1.5/20–30/W','37/75–120'],['0.2/5–10/W','3.1/15–25','0.8/10–15','0.5/10–20','1.3/10–20','5.4/45–90','6.2/40–90'],['7.5/20–35','3.6/15–30','3.4/10–20','5.5/15–30','3.8/15–30','14.7/60–120']]
const dishes=[
['06:00–22:00','15–30','Coffee and a pastry if boarding permits','3.7','131','https://www.coffeebean.com.my/#store.menu'],
['06:30–22:30','40–70','Nasi goreng Seminyak','4.9','2,528','','https://www.sevenrooms.com/explore/seminyakkitchendpssm/reservations/create/search'],
['Tea 14:00–17:00','48','Indonesian sweets with local tea','4.8','21','https://storage.guirez.com/indigo-seminyak/afternoon_tea_a4_26_mar.webp','https://api.whatsapp.com/send?phone=6281353695640'],
['10:00–23:00','45–85','Sunset tapas to share','4.5','15,041','https://laplancha-bali.com/menus/'],
[],
['Lunch by package','','A hot dish from the lunch selection','4.5','1,112'],
['Tea 12:00–17:00','40–70','Chef’s selection of eight sweet and savoury bites','4.6','999','https://bisma-eight.com/s/CKB-FLYER-AFTERNOON-TEA-2025-A6-105-x-148-cm.pdf','mailto:reservations@bisma-eight.com'],
['Dinner 17:30–22:00','65–120','Indonesian sharing dishes with rice','4.6','2,759','https://hujanlocale.com/menus/dinner-menu/','https://hujanlocale.com/booking/'],
['07:00–21:00','30–55','Eggs and fresh pastries','4.8','18,290','https://sisterfieldsbali.com/menu','https://www.sevenrooms.com/reservations/sisterfields'],
['07:30–21:00','25–45','Tropical smoothie bowl','4.6','6,304','https://cdn.shopify.com/s/files/1/0051/1685/4321/files/WEBSITE_MENU_2026.pdf?v=1796704008'],
['Tea 11:00–18:00','30–55','Scones and finger sandwiches','4.6','5,816','https://bikubali.com/#menu','https://bikubali.com/#book-now'],
['Club 11:00–00:00','65–130','Sushi platter to share','4.7','52,048','https://finnsbeachclub.com/menus/','https://bookings.finnsbeachclub.com/'],
['06:30–23:00','35–70','Balinese breakfast and coffee','4.5','179','https://storage.guirez.com/indigo-seminyak/makase-menu-20-11-26.pdf','https://booking.chope.co/booking_index?rid=makase2602bal&source=rest_seminyak.hotelindigo.com&adults=2&lang=en_US'],
['12:00–22:00','40–75','Indonesian sharing plates','4.5','1,306','https://gingermoonbali.com/menu','https://cho.pe/gingermoonbali.web'],
['09:00–21:00','18–40','Hot chocolate and cake','4.9','1,224','https://cdn.shopify.com/s/files/1/0535/7037/1770/files/KRAKAKOA_CAFE_MENU.pdf?v=1691384120'],
['05:00–23:00','30–55','Nasi goreng before boarding','4.7','4,577']]
dishes[4]=[...dishes[1]];dishes[4][1]='35–60';dishes[4][2]='Eggs Benedict'
const rain=['Extend tea at Hotel Indigo and dine indoors at Makase if the beach is wet.','Skip the palace and ask the driver to take you to Copper for tea.','Spend longer at Biku. Check FINNS event updates before ordering a car.','Swap the pool for chocolate shopping and allow extra airport time.']
const nowBali=()=>new Date(Date.now()+28800000).toISOString(),today=()=>Math.floor((Date.now()+28800000-Date.UTC(2027,1,25))/86400000)
function read(k,v){try{return JSON.parse(localStorage.getItem('bali.'+k))??v}catch{return v}}
function save(k,v){try{localStorage.setItem('bali.'+k,JSON.stringify(v))}catch{alert('Browser storage unavailable. Changes will last until you refresh.')}}
const fav=new Set(read('fav',[])),checks=read('checks',{}),bills=read('bills',[]),fx=read('rate',{rate:4437.08,date:'2026-12-30'}),forecast=read('forecast',{})
const money=x=>'RM '+x.toLocaleString('en-MY',{minimumFractionDigits:2,maximumFractionDigits:2})
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function changeScene(){let on=document.querySelector('.hero').classList.toggle('print');el('scene').textContent=on?'Photo cover':'Illustrated cover';save('cover',on)}
function clock(){
 let i=today(),t=nowBali().slice(11,16)
 el('count').textContent=i<0?(-i)+' days to go  →':i>3?'Trip complete · See itinerary':'Day '+(i+1)+' · Jump to now →'
 let j=days[day].stops.findLastIndex(a=>a[0]<=t)
 document.querySelectorAll('#list article').forEach(a=>a.classList.toggle('now',i===day&&Number(a.dataset.j)===j))
}
function todayPlan(){view(0);go(today()<0||today()>3?0:today());document.querySelector('.now')?.scrollIntoView({block:'center'})}
function leg(q){let [km,min,w]=legsInfo[day][q-1].split('/');return (w?'Walk ':'Drive ')+km+' km · '+min+' min'}
function photo(i,j){let n=mealSlots[i].indexOf(j),m=n>=0?4*i+n:({'0:6':3,'1:2':19,'2:1':16,'2:3':17,'2:5':18})[i+':'+j]
 return m===undefined?'':'<img class="venue" loading="lazy" referrerpolicy="no-referrer" alt="'+safe(days[i].stops[j][2])+' preview" src="'+photos[m]+'" onerror="this.remove()">'}
function heart(i,j){let on=fav.has(i+'-'+j);return '<button class="heart" aria-label="'+(on?'Remove favourite':'Save favourite')+'" aria-pressed="'+on+'" onclick="mark('+i+','+j+')">'+(on?'♥':'♡')+'</button>'}
function mark(i,j){let k=i+'-'+j;fav.has(k)?fav.delete(k):fav.add(k);save('fav',[...fav]);if(mode!==2)view(mode);if(panel.open)explore()}
function decorate(k){
 document.querySelectorAll('#list article').forEach((a,t)=>{
 let j=k?mealSlots[day][t]:t,m=4*day+t,b=a.lastElementChild,meta=b.querySelector('.meta'),q=ids[day][j];a.dataset.j=j
 b.insertAdjacentHTML('afterbegin',heart(day,j)+photo(day,j))
 if(k){let [hours,cost,dish,r,n,menu,book]=dishes[m]
 meta.insertAdjacentHTML('beforebegin','<div class="rating">★ '+r+' · '+n+([1,2,4].includes(m)?' Tripadvisor':' Google')+' reviews'+(m===11?' · whole club':'')+'</div><p>'+hours+' · '+(cost?'~RM '+cost+' per person':'Check package')+'</p><p><strong>Try</strong> '+dish+'</p>')
 meta.insertAdjacentHTML('beforeend',link(menu,'Menu')+link(book||(m===5?days[1].meals[1][4]:null),'Reserve'))}
 else if(mealSlots[day].includes(j))meta.insertAdjacentHTML('beforeend','<button onclick="view(1);document.querySelector(\'article[data-j=&quot;'+j+'&quot;]\').scrollIntoView({block:\'center\'})">Dining details</button>')
 if(!k&&q>0&&q!==ids[day][j-1])b.insertAdjacentHTML('beforeend','<div class="leg">'+leg(q)+(leg(q).startsWith('Drive')?' <button onclick="ride('+j+')">Grab ↗</button>':'')+'</div>')
 })
 if(k)list.insertAdjacentHTML('afterbegin','<p class="info">Review snapshots from 30 Dec 2026. Prices are estimates. Confirm current hours and menus directly.</p>')
 clock();weather()
}
function preview(q){let j=ids[day].indexOf(q),title=points[day][q][0],stop=days[day].stops[j];return '<div class="preview">'+(stop?photo(day,j):'')+'<b>'+title+'</b><br>'+(stop?stop[0]+' · '+stop[1]:'Start')+'<br>'+link(stop?.[5]||'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(title+' Bali'),'Map')+'</div>'}
function ride(j){if(Number.isInteger(j))navigator.clipboard?.writeText(days[day].stops[j][2]+', Bali').catch(()=>{});window.open('https://grab.onelink.me/2695613898?pid=organic_web&af_dp=grab%3A%2F%2Fopen%3FscreenType%3DMAIN&af_web_dp=https%3A%2F%2Fwww.grab.com%2Fid%2Fen%2Ftransport%2Fcar%2F','_blank','noopener')}
let animation,moving
function stopPlay(){cancelAnimationFrame(animation);el('play').textContent='▷ Play route';if(moving){moving.remove();moving=null}}
function animateTrip(){
 if(moving){stopPlay();return}if(!navigator.onLine){toggle(true);return}
 fit();let path=roads[day],t0=performance.now();moving=L.circleMarker(path[0],{radius:8,color:'white',weight:3,fillColor:colors[day],fillOpacity:1}).addTo(streetMap);el('play').textContent='Stop route'
 function tick(t){let f=Math.max(0,Math.min(1,(t-t0)/11000));moving.setLatLng(path[Math.floor(f*(path.length-1))]);if(f<1)animation=requestAnimationFrame(tick);else stopPlay()}animation=requestAnimationFrame(tick)
}
function weather(){let w=forecast[day],n=day-today(),msg=n<0?'Past date':w?w.low+'–'+w.high+'°C · '+w.rain+'% rain':n>15?'Forecast closer to departure':'Forecast unavailable'
 el('wx').innerHTML='<details '+(w?.rain>=50?'open':'')+'><summary>'+msg+' · Rain plan</summary>'+rain[day]+(w?'<p>Open-Meteo · '+w.place+' · '+w.stamp+'</p>':'')+'</details>'}
async function refresh(){
 if(!navigator.onLine)return
 fetch('https://api.frankfurter.dev/v2/rate/MYR/IDR').then(r=>r.json()).then(x=>{if(x.rate>0&&x.date>=fx.date){Object.assign(fx,{rate:x.rate,date:x.date});save('rate',fx);if(el('exchange'))convertMoney()}}).catch(()=>{})
 for(let i=0;i<4;i++){
 if(i-today()>15||i<today())continue
 let [place,lat,lng]=points[i][i===1?3:i===2?6:0]
 try{let d=(await (await fetch('https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lng+'&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FMakassar&forecast_days=16')).json()).daily,n=d.time.indexOf('2027-02-'+(25+i));if(n<0||[d.temperature_2m_min[n],d.temperature_2m_max[n],d.precipitation_probability_max[n]].some(x=>x==null))continue
 forecast[i]={place,low:Math.round(d.temperature_2m_min[n]),high:Math.round(d.temperature_2m_max[n]),rain:d.precipitation_probability_max[n],stamp:nowBali().slice(0,10)};save('forecast',forecast);weather()}catch{}
 }}
const paths=['M3 11L12 3l9 8v10h-7v-7h-4v7H3z','M12 21L3 12C-2 5 6 0 12 7c6-7 14-2 9 5z','M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17M15 5v17','M3 6h17v14H3zM3 6l14-4v4M21 11h-6v4h6z','M4 12h2M11 12h2M18 12h2']
el('dock').innerHTML=['Home','Explore','Map','Expenses','More'].map((v,i)=>'<button onclick="navigateTo('+i+')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="'+(i===4?3:1.8)+'"><path d="'+paths[i]+'"/></svg>'+v+'</button>').join('')
function navigateTo(i){if(i===0){view(0);scrollTo(0,0)}else if(i===2){if(innerWidth<=740)view(2);else fit();document.querySelector('figure').scrollIntoView()}else openPanel(i)}
function openPanel(i){
 if(!panel.open)panel.showModal()
 if(i===1)explore()
 if(i===2)inside.innerHTML='<h2>Day '+(day+1)+' route</h2><p>Road distances from OSRM. Walking distances and travel times are estimates. Grab opens the app. Enter or paste your destination there.</p>'+points[day].slice(1).map(([place],i)=>'<div class="item"><strong>'+points[day][i][0]+' → '+place+'</strong><p>'+leg(i+1)+'</p></div>').join('')
 if(i===3)finance()
 if(i===4)more()
 panel.scrollTop=0
}
let only=false
function explore(){
 inside.innerHTML='<h2>Explore Bali</h2><div class="row"><button class="action" onclick="only=false;explore()">All stops</button><button class="action" onclick="only=true;explore()">Saved ('+fav.size+')</button></div>'+(only&&!fav.size?'<p>Tap a heart to save a place.</p>':'')
 days.forEach((d,i)=>d.stops.forEach(([t,l,p,r,n,u],j)=>{if(only&&!fav.has(i+'-'+j))return;inside.insertAdjacentHTML('beforeend','<div class="item">'+heart(i,j)+'<small>'+labels[i]+' · '+t+'</small><h3>'+p+'</h3><p>'+n+'</p><div class="meta">'+link(u,'Map')+'<button onclick="jump('+i+','+j+')">Show in itinerary</button></div></div>')}))
}
function jump(i,j){panel.close();view(0);go(i);document.querySelectorAll('#list article')[j].scrollIntoView({block:'center'})}
function finance(){
 let v=[...fields.querySelectorAll('input')].map(e=>+e.value),[n,cap]=v,planned=v.slice(2).reduce((s,x,i)=>s+x*(costs[i][1]==='Party'?1:n),0)
 if(!Number.isInteger(n)||n<1||n>100||[...fields.querySelectorAll('input')].some(e=>!e.validity.valid)){inside.innerHTML='<p>Enter a valid budget and 1–100 travellers.</p><button onclick="panel.close();budget.showModal()">Edit budget</button>';return}
 let paid=Array(n).fill(0),spent=0
 for(let x of bills){spent+=x.rm;if(x.payer<n)paid[x.payer]+=x.rm}
 let diff=paid.map(val=>val-spent/n),settle=[]
 if(bills.some(x=>x.payer>=n))settle.push('Restore the original traveller count to see repayments.')
 else for(let i=0;i<n;i++)for(let j=0;j<n;j++){let amount=Math.min(-diff[i],diff[j]);if(amount>=.005){settle.push(person(i)+' pays '+person(j)+' '+money(amount));diff[i]+=amount;diff[j]-=amount}}
 inside.innerHTML='<h2>Shared expenses</h2><button onclick="panel.close();budget.showModal()">Edit planned budget ↗</button><output>'+money(spent)+' spent of '+money(planned)+' planned<br>'+money(spent/n)+' each · '+money(Math.abs(cap-spent/n))+(spent/n>cap?' over limit':' left each')+'</output><p>Split equally across '+n+' travellers. Saved on this browser only.</p><form id="purchase"><label>Expense<input id="what" maxlength="65" required placeholder="Taxi"></label><label>Amount<input required type="number" id="amt" min="0.01" step="0.01" value="100000"><select id="unit"><option>IDR</option><option>MYR</option><option>SGD</option></select></label><p id="exchange"></p><label>Paid by<select id="payer">'+paid.map((x,i)=>'<option value="'+i+'">Traveller '+(i+1)+'</option>').join('')+'</select></label><button class="action">Add expense</button></form><h3>Settle up</h3><p>'+(settle.join('<br>')||'No repayments due.')+'</p>'+bills.map((x,i)=>'<div class="item"><button class="remove" onclick="removeEntry('+i+')">Delete</button><strong>'+safe(x.what)+' · '+money(x.rm)+'</strong><p>'+person(x.payer)+' · '+safe(x.label)+'</p></div>').join('')
 dashboard(n,planned,spent);el('purchase').oninput=convertMoney;convertMoney()
 el('purchase').onsubmit=e=>{e.preventDefault();let amt=+el('amt').value,unit=el('unit').value;bills.push({what:el('what').value,day:+el('billDay').value,category:el('category').value,payer:+el('payer').value,rm:amountMYR(amt,unit),label:amt.toLocaleString()+' '+unit});save('bills',bills);syncToPeer();finance()}
}
function removeEntry(i){if(confirm('Delete this expense?')){bills.splice(i,1);save('bills',bills);syncToPeer();finance()}}
function oldConvertMoney(){let a=+el('amt').value;el('exchange').textContent=(el('unit').value==='IDR'?money(a/fx.rate):Math.round(a*fx.rate).toLocaleString()+' IDR')+' · 1 MYR ≈ '+fx.rate+' IDR · Frankfurter, '+fx.date}
const tasks=['Confirm flights and the KLIA terminal','Reserve three nights in Seminyak','Book Friday driver and pickup','Confirm safari lunch package','Reserve Copper and Biku tea','Book massage and check FINNS entry','Pack passport and travel documents','Pack swimwear, sandals and raincoat','Save airport transfer details']
function more(){
 inside.innerHTML='<h2>Trip checklist</h2><p id="progress"></p>'+tasks.map((v,i)=>'<label><input type="checkbox" '+(checks[i]?'checked':'')+' onchange="checks['+i+']=this.checked;save(\'checks\',checks);syncToPeer();progressCount()">'+v+'</label>').join('')+'<h3>On your phone</h3><p>In Safari, tap Share, then Add to Home Screen. Open once online and check offline status below.</p><p id="availability">Checking offline access…</p><p>Offline access covers plans, artwork, checklists and expenses. Street tiles, venue photos, navigation and current data need internet. Browser storage can be cleared by your device.</p><h3>Sources</h3><p>Routes by OSRM and OpenStreetMap contributors. Forecasts by Open-Meteo. Rates by Frankfurter. Menu links and photos from linked venues. Airport coffee uses a brand photo. The lion photo represents the park. Ratings are December 2026 snapshots, not hygiene scores.</p>'+link('https://images.unsplash.com/photo-1555400038-63f5ba517a47','Rice terraces · Unsplash')
 moreTools();progressCount();if('caches' in window)caches.match('./index.html').then(r=>{if(el('availability'))el('availability').textContent=r?'Guide saved for offline use.':'Offline copy not ready. Reload while connected.'}).catch(()=>{});else el('availability').textContent='No offline cache available.'
}
function progressCount(){el('progress').textContent=tasks.filter((t,i)=>checks[i]).length+' of '+tasks.length+' completed'}
days[0].stops[0][4]='Pack breakfast for 05:30. The café opens at 06:00. Only stop if you have time before boarding at T2.'
days[0].meals[0][2]='Gateway klia2, L2M-22. Optional from 06:00.'
let touchX,touchY
dates.ontouchstart=e=>{touchX=e.touches[0].clientX;touchY=e.touches[0].clientY}
dates.ontouchend=e=>{let dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-touchY))go(Math.max(0,Math.min(3,day-Math.sign(dx))))}
if(read('cover',false))changeScene()
if(!location.hash&&today()>=0&&today()<4)history.replaceState(null,'','#day'+(today()+1))
refresh();setInterval(()=>{clock();nextUpdate()},30000)
window.addEventListener('online',()=>{refresh();fit()});window.addEventListener('offline',()=>toggle(true))
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{})
