const TaskChecks=(()=>{
 const ensure=(ok,message,status=400)=>{if(!ok)throw Object.assign(Error(message),{status})}
 function text(s,n){return typeof s==='string'&&s.trim().length<=n?s.trim():''}
 function local(value=new Date()){
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Dublin',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(value)
  const p=Object.fromEntries(parts.map(x=>[x.type,x.value]))
  return p.year+'-'+p.month+'-'+p.day+'T'+p.hour+':'+p.minute
 }
 const stamp=s=>new Date(s+'Z')
 function dueLabel(s){return stamp(s).toLocaleDateString('en-IE',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short'})+' · '+s.slice(11)}
 function audience(members,scope,target){
  return members.filter(m=>scope==='venue'||scope==='department'&&target&&m.department===target||scope==='person'&&m.id===target)
 }
 function create(state,d,members){
  const title=text(d.title,100),scope=d.scope,target=text(d.target,100),people=audience(members,scope,target)
  ensure(people.length,'No matching staff on this roster. Check the venue and assignment.')
  ensure(title&&['venue','department','person'].includes(scope),'Enter a task title and choose an audience.')
  ensure(typeof d.id==='string'&&/^[a-zA-Z0-9_-]{1,60}$/.test(d.id),'Missing task reference.')
  ensure(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(d.due)&&Number.isFinite(+stamp(d.due))&&stamp(d.due).toISOString().slice(0,16)===d.due,'Choose a valid date and time.')
  ensure([0,1,7].includes(d.repeat)&&Number.isInteger(d.count)&&d.count>=1&&d.count<=28&&(d.repeat||d.count===1),'Choose up to 28 occurrences.')
  ensure(Array.isArray(d.steps)&&d.steps.length<=20&&d.steps.every(s=>text(s,160)),'Use up to 20 checks, each under 161 characters.')
  ensure(['none','note','reading'].includes(d.proof),'Choose an evidence type.')
  const names=people.map(m=>m.id), label=scope==='venue'?'Whole venue':scope==='department'?people[0].departmentName:people[0].name
  state.tasks??=[]
  if(state.tasks.some(t=>t.series===d.id))return state
  const created=new Date().toISOString()
  for(let n=0;n<d.count;n++){
   const due=new Date(+stamp(d.due)+86400000*n*d.repeat).toISOString().slice(0,16)
   state.tasks.push({id:d.id+'-'+n,series:d.id,title,scope,target,label,created,due,steps:d.steps.map(s=>s.trim()),proof:d.proof,unit:text(d.unit,16),review:d.review===true,each:scope==='person'||d.each===true,audience:names,records:[]})
  }
  return state
 }
 function current(t,who){return t.records.findLast(r=>!t.each||r.who===who)}
 function mine(state,who){
  return (state.tasks||[]).filter(t=>!t.cancelled&&t.audience.includes(who)).map(t=>{
   const {records,audience,...rest}=t,r=current(t,who)
   return {...rest,record:r&&r.who===who?r:r?{status:r.status,name:r.name,at:r.at,feedback:r.feedback,shared:true}:null}
  }).sort((a,b)=>a.due.localeCompare(b.due))
 }
 function submit(state,d,who,name){
  const t=state.tasks?.find(t=>t.id===d.id&&!t.cancelled&&t.audience.includes(who))
  ensure(t,'Task unavailable. Refresh your list.',404)
  const prev=current(t,who)
  ensure(!prev||prev.status==='Returned','Already submitted. Refresh your list.',409)
  ensure(t.due.slice(0,10)<=local().slice(0,10),'This check is scheduled for a future day.')
  const note=text(d.note,600),reading=text(d.reading,20),issue=d.issue===true
  ensure(!issue||note,'Explain the issue for your manager.')
  ensure(issue||t.proof!=='note'||note,'Add a note first.')
  ensure(issue||t.proof!=='reading'||/^-?\d+(\.\d+)?$/.test(reading),'Enter a numerical reading.')
  ensure(Array.isArray(d.checked)&&d.checked.length===t.steps.length&&d.checked.every(x=>typeof x==='boolean')&&(issue||d.checked.every(Boolean)),'Complete all checks or report an issue.')
  t.records.push({who,name,checked:d.checked,note,reading,at:new Date().toISOString(),status:issue?'Issue':t.review?'Review':'Done'})
  return state
 }
 function manage(state,d){
  const t=state.tasks?.find(t=>t.id===d.id&&!t.cancelled)
  ensure(t,'Task unavailable.',404)
  if(d.action==='cancel'){
   ensure(!t.records.length,'A submitted task cannot be cancelled.')
   t.cancelled=true
   if(d.series)for(const x of state.tasks)if(x.series===t.series&&x.due>=t.due&&!x.records.length)x.cancelled=true
  }else{
   const r=current(t,d.who)
   ensure(r&&r.at===d.at&&['Issue','Review'].includes(r.status),'This submission has changed. Refresh first.',409)
   ensure(d.action==='return'||d.action==='approve'&&r.status==='Review','Return a reported issue for a fresh check.')
   r.feedback=text(d.feedback,300)
   ensure(d.action!=='return'||r.feedback,'Add instructions for the staff member.')
   r.original=r.status;r.status=d.action==='approve'?'Done':'Returned';r.reviewedAt=new Date().toISOString()
  }
  return state
 }
 function latest(t){return t.each?t.audience.map(w=>current(t,w)).filter(Boolean):t.records.slice(-1)}
 function stats(t){
  const all=latest(t),total=t.each?t.audience.length:1,done=all.filter(r=>r.status==='Done').length
  return {total,done,status:all.some(r=>r.status==='Issue')?'Issue':all.some(r=>r.status==='Review')?'Review':done===total?'Done':t.due<local()?'Overdue':'Open'}
 }
 const demoMembers=[['practice-manager','Aoife Byrne','floor','Floor'],['mia','Mia Santos','floor','Floor'],['chef','Daniel Murphy','kitchen','Kitchen'],['james','James Wilson','bar','Bar']].map(([id,name,department,departmentName])=>({id,name,department,departmentName}))
 function demo(data){
  const key='maistro.taskPractice.1',members=demoMembers
  let state=JSON.parse(sessionStorage.getItem(key)||'null')
  if(!state){
   state={tasks:[]}
   const seed=(id,title,scope,target,steps,proof,hour,unit='')=>create(state,{id,title,scope,target,steps,proof,due:local().slice(0,10)+'T'+hour,unit,repeat:0,count:1,review:true},members)
   seed('open','Get the floor ready','department','floor',['Check the booking list','Set tables and check menus','Brief the team on today’s specials'],'none','10:00')
   seed('temp','Record the fridge temperature','person','practice-manager',['Read the display','Check the venue procedure'],'reading','14:00','°C')
   seed('close','End-of-shift handover','venue','',['List unfinished work','Confirm who is taking over'],'note','22:00')
  }
  if(data?.action==='create')create(state,data,members)
  else if(data?.action==='submit')submit(state,data,members[0].id,members[0].name)
  else if(data)manage(state,data)
  sessionStorage.setItem(key,JSON.stringify(state))
  return {members,tasks:state.tasks.filter(t=>!t.cancelled)}
 }
 return {local,dueLabel,audience,create,mine,submit,manage,current,latest,stats,demo}
})()
