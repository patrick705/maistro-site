const $=id=>document.getElementById(id),form=$('create'),f=form.elements,venue=$('venue'),core=TaskChecks
const params=new URLSearchParams(location.search),demo=params.get('practice')==='1'
let data={members:[],tasks:[]},ready=false,saving=false,revision=0
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const notice=(msg,bad=false,id='alert')=>{$(id).classList.toggle('bad',bad);$(id).textContent=msg}
const templates={
 'Opening checks':['Check bookings\nPrepare the service area\nBrief the team','none'],
 'Fridge temperature':['Read the fridge display\nCheck against your venue procedure','reading'],
 'Delivery check':['Match the supplier and order\nCheck items and quantities\nRecord shortages or damage','note'],
 'Closing checks':['Clean work surfaces\nCheck storage areas\nComplete shift handover','none'],
 'Shift handover':['List unfinished tasks\nName the person taking over','note']
}
for(const s of londonStores)venue.add(new Option(s.name,s.id))
if(!demo&&londonStores.some(s=>s.id===params.get('venue')))venue.value=params.get('venue')
venue.disabled=demo
$('demo').hidden=!demo
function fields(){
 $('countLabel').hidden=f.count.disabled=f.repeat.value==='0'
 $('units').hidden=f.unit.disabled=f.proof.value!=='reading'
 $('completion').hidden=f.scope.value==='person'
}
function audience(){
 const group=core.audience(data.members,f.scope.value,f.target.value)
 $('audience').textContent=!ready?'Unlock to see eligible staff.':!data.members.length?'Share this venue’s roster in Workforce → Roster → Staff mobile first.':!group.length?'No matching staff. Share the roster again to include updated departments.':group.length+' staff · '+group.map(m=>m.name).join(', ')
 $('assign').disabled=!group.length||saving||!ready
}
function targets(){
 const scope=f.scope.value,prev=f.target.value
 f.target.hidden=scope==='venue';f.target.replaceChildren(new Option('Choose '+(scope==='department'?'department':'staff member'),''))
 if(scope==='department'){
  const depts=new Map(data.members.filter(m=>m.department&&m.department!=='unassigned').map(m=>[m.department,m.departmentName||m.department]))
  depts.forEach((name,id)=>f.target.add(new Option(name,id)))
 }else if(scope==='person')for(const m of data.members)f.target.add(new Option(m.name,m.id))
 if([...f.target.options].some(o=>o.value===prev))f.target.value=prev
 fields();audience()
}
function reset(){form.reset();f.due.value=core.local(new Date(Date.now()+3600000));targets();notice('',false,'feedback')}
$('reset').onclick=reset
$('new').onclick=()=>{$('builder').scrollIntoView();f.title.focus({preventScroll:true})}
$('template').onchange=e=>{const title=e.target.value,[steps,proof]=templates[title]||['','none'];f.title.value=title;f.steps.value=steps;f.proof.value=proof;f.unit.value=proof==='reading'?'°C':'';fields()}
form.onchange=e=>{if(e.target.name==='scope')targets();else{fields();audience()}}
async function post(path,body){
 const res=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 const out=await res.json()
 if(!res.ok){if(res.status===403){$('auth').hidden=false;ready=false;data={members:[],tasks:[]};targets();board()}throw Error(out.error||'Unable to save.')}
 return out
}
function board(){
 const list=data.tasks.map(t=>({...t,...core.stats(t)})).sort((a,b)=>a.due.localeCompare(b.due))
 $('metrics').innerHTML=['Open','Overdue','Review','Done'].map(s=>{
 const n=list.filter(t=>t.status===s||s==='Review'&&t.status==='Issue').length
 return '<button class="'+(s==='Overdue'&&n?'warn':'')+'" data-filter="'+s+'"><b>'+n+'</b>'+(s==='Review'?'Review & issues':s)+'</button>'
 }).join('')
 const selected=$('filter').value,scope=$('scopeFilter').value
 const shown=list.filter(t=>(!scope||t.scope===scope)&&(selected==='All statuses'||selected===t.status||selected==='Review'&&t.status==='Issue'))
 $('list').innerHTML=shown.map(t=>{
 const active=core.latest(t)
 const names=t.audience.map(id=>data.members.find(m=>m.id===id)?.name||id)
 return `<details class="item"><summary><div class="row"><b>${esc(t.title)}</b><span class="tag ${t.status}">${t.status}</span></div><p>${esc(t.label)} · ${core.dueLabel(t.due)}</p><div class="row meta"><span>${t.steps.length} checks · ${t.done}/${t.total} complete</span><strong style="font-size:14px;letter-spacing:0">Details ↓</strong></div></summary>
 <p>${t.each?'Individual':'Shared'} · ${names.map(esc).join(', ')}</p>
 <ol>${t.steps.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>
 ${!t.records.length?`<button class="link" data-do="cancel" data-id="${t.id}">Cancel task</button>${list.some(x=>x.series===t.series&&x.due>t.due&&!x.records.length)?`<button class="link" data-do="cancel" data-series="yes" data-id="${t.id}">Cancel this and later untouched tasks</button>`:''}`:''}
 ${t.records.map((r,j)=>`<div class="record"><b>${esc(r.name)} · ${r.status}</b><p>${core.dueLabel(core.local(new Date(r.at)))} · ${r.checked.filter(Boolean).length}/${t.steps.length} checked</p>
 ${r.reading?'<b>'+esc(r.reading)+' '+esc(t.unit)+'</b>':''}<p>${esc(r.note)}</p>${t.steps.filter((s,k)=>!r.checked[k]).map(s=>'<p>Unchecked · '+esc(s)+'</p>').join('')}
 ${r.feedback?'<p>Manager · '+esc(r.feedback)+'</p>':''}
 ${active.includes(r)&&['Issue','Review'].includes(r.status)?`<textarea maxlength="300" aria-label="Manager feedback" placeholder="Instructions if returning this task"></textarea>${r.status==='Review'?`<button data-do="approve" data-id="${t.id}" data-index="${j}">Approve</button>`:''}<button class="link" data-do="return" data-id="${t.id}" data-index="${j}">Return to staff</button>`:''}</div>`).reverse().join('')}</details>`
 }).join('')||'<div class="empty">'+(!ready?'Unlock to see live tasks or try the practice board.':list.length?'No matching tasks.':'No tasks yet. Choose a template or create your own.')+'</div>'
}
async function request(payload){
 const seq=++revision
 const result=demo?core.demo(payload.action==='list'?null:payload):await post('crew/task-admin',{...payload,venue:venue.value})
 if(seq!==revision)return
 data=result;ready=true;$('auth').hidden=true;targets();board()
}
async function load(){
 notice('')
 try{await request({action:'list'})}catch(e){notice(e.message,true)}
}
$('unlock').onsubmit=async e=>{e.preventDefault();try{await post('presenter/unlock',{code:e.target.querySelector('input').value});e.target.reset();await load()}catch(e){notice(e.message,true)}}
venue.onchange=()=>{data={members:[],tasks:[]};const fetchNow=ready;ready=false;targets();board();if(fetchNow)load()}
$('refresh').onclick=()=>{if(ready&&!saving)load();else if(!ready)$('auth').scrollIntoView()}
$('filter').onchange=$('scopeFilter').onchange=board
$('metrics').onclick=e=>{const b=e.target.closest('button');if(b){$('filter').value=b.dataset.filter;$('scopeFilter').value='';board();$('list').scrollIntoView({block:'nearest'})}}
function busy(on){saving=on;venue.disabled=demo||on;$('refresh').disabled=on;audience()}
form.onsubmit=async e=>{
 e.preventDefault();if(!ready||saving)return
 const d={action:'create',id:crypto.randomUUID(),title:f.title.value,steps:f.steps.value.split('\n').map(s=>s.trim()).filter(Boolean),scope:f.scope.value,target:f.target.value,each:f.each.value==='each',due:f.due.value,proof:f.proof.value,unit:f.proof.value==='reading'?f.unit.value:'',review:f.review.checked,repeat:+f.repeat.value,count:+f.repeat.value?+f.count.value:1}
 const n=core.audience(data.members,d.scope,d.target).length
 if(!demo&&!confirm('Assign '+d.count+' task(s) to '+n+' staff at '+venue.selectedOptions[0].text+'?'))return
 busy(true)
 try{await request(d);reset();$('filter').selectedIndex=$('scopeFilter').selectedIndex=0;board();notice(d.title+' assigned to '+n+' staff.');$('metrics').scrollIntoView({block:'center'})}
 catch(err){notice(err.message,true,'feedback')}finally{busy(false)}
}
$('list').onclick=async e=>{
 const b=e.target.closest('[data-do]');if(!b||saving)return
 const {id,do:action,index,series}=b.dataset,r=data.tasks.find(t=>t.id===id).records[index]
 if(action==='cancel'&&!confirm(series?'Cancel this and later untouched occurrences?':'Cancel this task?'))return
 busy(true)
 try{await request({action,id,who:r?.who,at:r?.at,series:!!series,feedback:b.closest('.record')?.querySelector('textarea').value||''});notice(action==='cancel'?'Task cancelled.':action==='return'?'Returned to staff.':'Check approved.')}
 catch(err){notice(err.message,true)}finally{busy(false)}
}
reset();board()
if(demo)load()
else fetch('/api/presenter/session').then(r=>r.json()).then(r=>{if(r.staff)load()}).catch(()=>notice('Please unlock to load your tasks.'))
