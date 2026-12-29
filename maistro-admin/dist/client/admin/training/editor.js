const el=id=>document.getElementById(id)
const venue=el('venue'),editor=el('editor'),preview=el('preview'),file=el('file'),list=el('list')
let video=true,unlocked=false,objectURL='',loading=0
for(const store of londonStores)venue.add(new Option(store.name,store.id))
const preset=new URLSearchParams(location.search).get('venue')
if(londonStores.some(s=>s.id===preset))venue.value=preset
function status(message,error=false){el('status').className=error?'error':'';el('status').textContent=message}
function lock(value){unlocked=!value;el('auth').hidden=unlocked;el('save').disabled=value;el('reload').hidden=value;if(value)list.textContent='Unlock training to view this venue’s library.'}
async function request(path,body){
 const json=body&&!(body instanceof FormData)
 const r=await fetch(path,{method:body?'POST':'GET',headers:json?{'Content-Type':'application/json'}:{},body:json?JSON.stringify(body):body})
 const data=await r.json().catch(()=>({error:'Request failed. Check your connection and file size.'}))
 if(!r.ok||data.error){if(r.status===403)lock(true);throw Error(data.error||'Access denied.')}
 return data
}
const endpoint=()=>'/api/crew/academy?venue='+encodeURIComponent(venue.value)
async function load(){
 const seq=++loading
 list.textContent='Loading…'
 try{
 const {members,lessons}=await request(endpoint())
 if(seq!==loading)return
 lock(false);list.replaceChildren()
 function add(parent,tag,text){const node=document.createElement(tag);node.textContent=text;parent.append(node);return node}
 if(!members.length)add(list,'p','To assign training, first share this venue’s roster in Workforce → Roster → Staff mobile. You can save drafts now.')
 if(!lessons.length)add(list,'p','No custom lessons yet. Your first saved draft will appear here.')
 for(const item of lessons){
 const row=add(list,'article','')
 add(row,'small',(item.video?'VIDEO + QUIZ':'PROCEDURE')+' · '+(item.audience.length?item.audience.length+' assigned':'Draft'))
 add(row,'h3',item.title)
 if(item.audience.length)add(row,'p',members.filter(m=>item.audience.includes(m.id)).map(m=>m.name).join(', '))
 const pending=members.filter(m=>!item.audience.includes(m.id))
 if(!pending.length)continue
 const select=add(row,'select','');select.setAttribute('aria-label','Assign '+item.title)
 select.add(new Option('Choose staff…',''));select.add(new Option('All remaining staff ('+pending.length+')','all'))
 for(const m of pending)select.add(new Option(m.name+' · '+m.role,m.id))
 const assign=add(row,'button','Assign to staff');assign.disabled=true;select.onchange=()=>assign.disabled=!select.value
 assign.onclick=async()=>{
 if(!confirm('Assign “'+item.title+'” to '+select.selectedOptions[0].text+' at '+venue.selectedOptions[0].text+'?'))return
 assign.disabled=true;venue.disabled=true
 try{await request(endpoint(),{id:item.id,recipient:select.value});status('Assigned. Staff can open Learn after refreshing their app.');await load()}catch(e){status(e.message,true)}finally{assign.disabled=false;venue.disabled=false}
 }
 }
 }catch(e){if(seq===loading){lock(true);status(e.message,true)}}
}
function mode(on){
 video=on;el('media').hidden=file.disabled=el('quiz').hidden=el('quiz').disabled=!on
 el('videoMode').classList.toggle('active',on);el('bookMode').classList.toggle('active',!on)
 el('heading').textContent=on?'Add training video':'Add procedure';preview.pause()
}
el('videoMode').onclick=()=>mode(true);el('bookMode').onclick=()=>mode(false)
function clearFilm(){preview.removeAttribute('src');preview.load();preview.hidden=true;if(objectURL)URL.revokeObjectURL(objectURL);objectURL=''}
file.onchange=()=>{
 clearFilm();const f=file.files[0];if(!f)return
 if(f.size>20000000||f.type!=='video/mp4'){file.value='';return status('Choose an MP4 up to 20 MB.',true)}
 status('');preview.hidden=false;preview.src=objectURL=URL.createObjectURL(f)
}
preview.onerror=()=>{if(objectURL)status('This video cannot be played. Try an H.264 MP4.',true)}
venue.onchange=()=>{status('Selected '+venue.selectedOptions[0].text+'.');if(unlocked)load()}
el('reload').onclick=load
el('unlock').onsubmit=async e=>{
 e.preventDefault()
 try{await request('/api/presenter/unlock',{code:e.target.querySelector('input').value});e.target.reset();status('');await load()}catch(err){status(err.message,true)}
}
editor.onsubmit=async e=>{
 e.preventDefault();if(!unlocked)return
 if(video&&(!Number.isFinite(preview.duration)||preview.duration<1||preview.duration>3600||preview.error))return status('Choose a playable video between 1 second and 60 minutes.',true)
 const data=new FormData(editor);data.set('kind',video?'video':'procedure');data.set('duration',preview.duration)
 el('save').disabled=venue.disabled=true;status('Saving draft…')
 try{await request(endpoint(),data);editor.reset();clearFilm();status('Draft saved. Select staff in Drafts & assignments.');await load();list.scrollIntoView({block:'nearest'})}
 catch(err){status(err.message,true)}finally{el('save').disabled=!unlocked;venue.disabled=false}
}
request('/api/presenter/session').then(r=>r.staff?load():lock(true)).catch(e=>status(e.message,true))
