const app=document.querySelector('#app'),nav=document.querySelector('nav');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const face=p=>p?.photo&&/^staff-[0-5]$/.test(p.photo)?`<img class="face" alt="" src="/demo/assets/roster/${p.photo}.webp">`:`<span aria-hidden="true" class="face">${esc(p?.name?.[0]||'•')}</span>`;
let model,page='Schedule',stockTab='Count',area='',category='',groupBy='area',noticeTimer,ocrBusy=false,busy=false;
const staffKey=()=> 'maistro.staff.count.'+model.venue+'.'+model.me.id;
let draft={},receipt;
function newReceipt(){return {id:crypto.randomUUID(),lines:[{id:model?.items[0]?.id||'',qty:''}],supplier:'',invoice:'',image:''}}
function note(msg){const p=document.querySelector('#status');p.textContent=msg;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>p.textContent='',5500)}
async function api(path,body){
  if((path==='login' && body?.code==='0000') || (path!=='login' && practiceStaff.active()))return practiceStaff.request(path,body);
  const res=await fetch('/api/crew/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
  const o=await res.json();if(!res.ok){const e=Error(o.error||'Please try again.');e.status=res.status;throw e}return o;
}
function login(){model=null;draft={};receipt=null;page='Schedule';nav.hidden=true;document.querySelector('#venue').textContent='Staff workspace';app.innerHTML=`<section class="login"><div class="hero"><h1>Staff sign in</h1><p>Your shifts, team and time off.</p></div><form id="login"><label>Staff key or PIN<input name="code" type="password" autocomplete="current-password" required></label><button class="primary">Sign in</button><small>Your manager can issue your key from Workforce → Roster → Staff mobile.</small></form></section>`}
async function refresh(){model=await api('home');document.querySelector('#venue').textContent=model.venue}
const friendly=s=>new Date(s+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
const person=id=>model.team[id]||{name:'Staff'};
function schedule(){
  const cards=model.shifts.map(s=>{const accepted=model.accepted[s.day]===s.time;return `<article class="card row"><span class="days">${esc(friendly(s.day).split(' ')[0])}<b>${s.day.slice(-2)}</b></span><div><b>${esc(s.time)}</b><small>${friendly(s.day)}</small></div>${accepted?'<span class="done">✓ Accepted</span>':`<button data-accept="${s.day}" data-time="${esc(s.time)}">Accept</button>`}</article>`});
  return `<div class="hero row">${face(model.me)}<div><h1>${esc(model.me.name)}</h1><p>${esc(model.me.role)} · ${esc(model.venue)}</p></div></div><h2>My schedule</h2>${cards.join('')||'<p class="card">No shifts shared yet.</p>'}<button data-logout>Sign out</button>`;
}
function chat(){return `<div class="hero"><h1>Team chat</h1><p>${esc(model.venue)}</p></div><div id="thread">${messages()}</div><form id="chat"><label>Message<textarea name="text" maxlength="1500" required></textarea></label><button class="primary">Send message</button></form>`}
function messages(){return model.chat.map(m=>`<article class="row card">${face(person(m.staff))}<div><b>${esc(person(m.staff).name)}</b><small>${esc(new Date(m.at).toLocaleString())}</small><p class="chat-text">${esc(m.text)}</p></div></article>`).join('')||'<p class="card">Start a conversation with your team.</p>'}
function leave(){return `<div class="hero"><h1>Time off</h1><p>Request holidays and track approval.</p></div><form id="holiday"><label>First day<input name="from" type="date" required></label><label>Last day<input name="to" type="date" required></label><button class="primary">Request holiday</button></form><h2>My requests</h2>${model.holidays.slice().reverse().map(h=>`<article class="card"><b>${friendly(h.from)} – ${friendly(h.to)}</b><small>${esc(h.status)}</small></article>`).join('')||'<p class="card">No requests yet.</p>'}`}
function options(values,sel){return values.map(x=>`<option value="${esc(x)}" ${sel===x?'selected':''}>${esc(x||'All')}</option>`).join('')}
function visibleItems(){return model.items.filter(x=>(!area||x.area===area)&&(!category||x.category===category))}
function progress(){const rows=visibleItems(),n=rows.filter(x=>draft[x.id]!=null&&draft[x.id]!=='').length;return `<div class="top"><b>${n} of ${rows.length} counted</b></div><div class="progress"><i style="width:${rows.length?100*n/rows.length:0}%"></i></div>`}
function countView(){const rows=visibleItems(),groups=[...new Set(rows.map(x=>x[groupBy]))];return `<div class="card"><div class="tools"><button data-group="area" class="${groupBy==='area'?'selected':''}">By area</button><button data-group="category" class="${groupBy==='category'?'selected':''}">By category</button></div><label>Area<select id="area">${options(['',...new Set(model.items.map(x=>x.area))],area)}</select></label><label>Category<select id="category">${options(['',...new Set(model.items.map(x=>x.category))],category)}</select></label><div id="progress">${progress()}</div></div>${groups.map(g=>`<details open><summary><b>${esc(g||'Other')}</b></summary>${rows.filter(x=>x[groupBy]===g).map(x=>`<div class="count-row"><label for="q-${x.id}">${esc(x.name)}<small>${esc(x.unit)} · ${esc(x[groupBy==='area'?'category':'area'])}</small></label><input id="q-${x.id}" aria-label="Count ${esc(x.name)}" data-qty="${x.id}" type="number" step="any" min="0" max="10000000" inputmode="decimal" placeholder="—" value="${esc(draft[x.id]??'')}"></div>`).join('')}</details>`).join('')}<button class="primary" data-submit-count>Submit visible counts</button>`}
function receiveView(){return `<form id="receipt"><label>Supplier<input name="supplier" required maxlength="120" value="${esc(receipt.supplier)}"></label><label>Delivery or invoice photo<input id="photo" type="file" accept="image/*" capture="environment"></label>${receipt.image?`<img class="invoice-photo" alt="Delivery attachment" src="${receipt.image}"><button type="button" data-scan>Scan invoice text</button>`:''}<label>Invoice text<textarea name="invoice" maxlength="10000">${esc(receipt.invoice)}</textarea></label><h2>Items received</h2>${receipt.lines.map((l,i)=>`<div class="receipt-line"><select aria-label="Item ${i+1}" data-line="${i}">${model.items.map(x=>`<option value="${x.id}" ${x.id===l.id?'selected':''}>${esc(x.name)} (${esc(x.unit)})</option>`).join('')}</select><input aria-label="Quantity ${i+1}" type="number" min=".000001" step="any" required data-rqty="${i}" value="${esc(l.qty)}"><button type="button" data-remove="${i}" aria-label="Remove item">×</button></div>`).join('')}<button type="button" data-line-add>Add item</button><button class="primary">Receive stock</button></form>`}
function history(){return [...model.counts.map(x=>({...x,title:'Stocktake'})),...model.receipts.map(x=>({...x,title:x.supplier}))].sort((a,b)=>b.at.localeCompare(a.at)).map(e=>`<details><summary>${esc(e.title)} · ${esc(new Date(e.at).toLocaleDateString())}</summary><small>${esc(person(e.staff).name)}</small>${e.lines.map(l=>`<p>${esc(l.name)} · ${l.qty} ${esc(l.unit)}</p>`).join('')}${e.practicePhoto?`<img class="invoice-photo" alt="Delivery photo" src="${esc(e.practicePhoto)}">`:''}${e.image?`<a href="/api/crew/image?id=${e.image}" target="_blank" rel="noopener">View photo</a>`:''}${e.invoice?`<p class="chat-text">${esc(e.invoice)}</p>`:''}</details>`).join('')||'<p class="card">No stock activity yet.</p>'}
function stock(){return `<div class="hero"><h1>Stock room</h1><p>${esc(model.venue)}</p></div><div class="tools" style="margin:14px 0">${['Count','Receive','History'].map(x=>`<button data-stock="${x}" class="${x===stockTab?'selected':''}">${x}</button>`).join('')}</div>${stockTab==='Count'?countView():stockTab==='Receive'?receiveView():history()}`}
function render(){const tabs=[['Schedule','◷'],['Chat','◌'],['Holidays','☼'],...(model.me.stock?[['Stock','▦']]:[])];nav.hidden=false;nav.innerHTML=tabs.map(([x,i])=>`<button data-page="${x}" class="${x===page?'selected':''}" aria-current="${page===x?'page':'false'}"><i aria-hidden="true">${i}</i>${x}</button>`).join('');app.innerHTML=({Schedule:schedule,Chat:chat,Holidays:leave,Stock:stock})[page]()}
async function action(data){await api('action',{id:crypto.randomUUID(),...data});await refresh()}
async function photo(file){if(!file)return;const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();const ratio=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*ratio);c.height=Math.round(img.height*ratio);c.getContext('2d').drawImage(img,0,0,c.width,c.height);receipt.image=c.toDataURL('image/jpeg',.78);render()}finally{URL.revokeObjectURL(url)}}
async function scan(){
  ocrBusy=true;
  const frame=document.createElement('iframe');frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');
  try{
    note('Reading invoice…');
    const text=await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>finish(null,'Scanner timed out. Keep the photo or enter the invoice text.'),90000);
      function finish(value,err){clearTimeout(timer);window.removeEventListener('message',onMessage);err?reject(Error(err)):resolve(value)}
      function onMessage(e){if(e.source!==frame.contentWindow)return;
        if(e.data?.ready)frame.contentWindow.postMessage({image:receipt.image},'*');
        else if(typeof e.data?.text==='string')finish(e.data.text);
        else if(e.data?.error)finish(null,'Scanner unavailable. Keep the photo or enter the invoice text.');
      }
      window.addEventListener('message',onMessage);
      frame.src='scan.html';document.body.append(frame);
    });
    receipt.invoice=text.trim().slice(0,10000);render();note(receipt.invoice?'Review the scanned text and confirm the items.':'No text detected. Try a clearer photo.');
  }finally{frame.remove();ocrBusy=false}
}
function persist(){try{localStorage.setItem(staffKey(),JSON.stringify(draft))}catch{note('Device storage unavailable. Keep this page open until submitted.')}}
async function start(){await refresh();try{draft=JSON.parse(localStorage.getItem(staffKey())||'{}')}catch{draft={}}receipt=newReceipt();render()}
function error(e){if(e.status===401)login();note(e.message||'Please retry.')}
document.addEventListener('input',e=>{const x=e.target,d=x.dataset;if(d.qty){draft[d.qty]=x.value;persist();document.querySelector('#progress').innerHTML=progress()}if(x.closest('#receipt')){if(x.name)receipt[x.name]=x.value;if(d.line!=null)receipt.lines[+d.line].id=x.value;if(d.rqty!=null)receipt.lines[+d.rqty].qty=x.value}});
document.addEventListener('change',async e=>{try{if(e.target.id==='photo')await photo(e.target.files[0]);if(e.target.id==='area'){area=e.target.value;render()}if(e.target.id==='category'){category=e.target.value;render()}}catch(err){error(err)}});
document.addEventListener('submit',async e=>{e.preventDefault();if(busy||ocrBusy)return;busy=true;const f=e.target,v=Object.fromEntries(new FormData(f));try{
  if(f.id==='login'){await api('login',{code:v.code.trim()});await start()}
  if(f.id==='chat'){await action({type:'chat',text:v.text});render()}
  if(f.id==='holiday'){await action({type:'holiday',from:v.from,to:v.to});render();note('Holiday requested.')}
  if(f.id==='receipt'){await action({...receipt,type:'receipt',lines:receipt.lines.map(l=>({id:l.id,qty:Number(l.qty)}))});receipt=newReceipt();stockTab='History';render();note('Delivery received.')}
}catch(err){error(err)}finally{busy=false}});
document.addEventListener('click',async e=>{const button=e.target.closest('button');if(!button||busy||ocrBusy)return;const d=button.dataset;busy=true;try{
  if(d.page){page=d.page;await refresh();render();scrollTo(0,0)}
  if(d.logout!=null){if(practiceStaff.active())localStorage.removeItem(staffKey());await api('logout',{});login()}
  if(d.accept){await action({type:'accept',day:d.accept,time:d.time});render()}
  if(d.stock){stockTab=d.stock;render()}if(d.group){groupBy=d.group;render()}
  if(d.lineAdd!=null){receipt.lines.push({id:model.items[0]?.id||'',qty:''});render()}
  if(d.remove!=null){receipt.lines.splice(+d.remove,1);render()}
  if(d.scan!=null)await scan();
  if(d.submitCount!=null){const lines=visibleItems().filter(x=>draft[x.id]!=null&&draft[x.id]!=='').map(x=>({id:x.id,qty:Number(draft[x.id])}));if(!lines.length)throw Error('Enter a count first.');await action({type:'count',lines});for(const l of lines)delete draft[l.id];persist();render();note('Stock count saved.')}
}catch(err){error(err)}finally{busy=false}});
setInterval(async()=>{if(model&&page==='Chat'&&!busy&&!document.hidden)try{await refresh();const thread=document.querySelector('#thread');if(thread)thread.innerHTML=messages()}catch(e){if(e.status===401)error(e)}},12000);
start().catch(e=>{login();if(e.status!==401)error(e)});
