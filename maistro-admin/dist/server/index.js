// STAFF_LEARNING_START
// Generated from scripts/staff-learning.json and staff-learning-core.js
const staffLearning={"courses":[{"id":"service","version":"1.0","title":"Make every guest feel welcome","category":"Guest experience","description":"The small moments that turn a good shift into a great experience.","required":true,"passScore":75,"duration":30.64,"video":"media/service.mp4","poster":"media/service.jpg","captions":"media/service.vtt","colour":"lime","scenes":[{"title":"Make the first moment count","text":"Acknowledge every guest with a warm hello. If you are busy, let them know you will be with them shortly.","label":"A warm welcome"},{"title":"Confirm. Don’t assume.","text":"Repeat the important details of an order. If a guest asks something you cannot confirm, check with your manager.","label":"Clear communication"},{"title":"Own the next step","text":"Tell the guest what happens next. Give a clear update if a wait changes, and keep the team informed.","label":"Stay one step ahead"},{"title":"Close the loop","text":"Check back after service. Share anything unfinished with the next team member so the guest does not need to start again.","label":"A thoughtful handover"}],"questions":[{"prompt":"A guest arrives while you are busy. What comes first?","options":["Wait until every other task is finished","Acknowledge them and explain you will be with them shortly","Ask another guest to help"],"correct":1,"explanation":"A quick, warm acknowledgement lets the guest know they have been seen."},{"prompt":"A guest asks something you cannot confirm. What should you do?","options":["Check with your manager","Guess from a previous shift","Promise that it will be fine"],"correct":0,"explanation":"Check information you cannot confirm. A confident guess can create a problem for the guest and the team."},{"prompt":"The expected wait changes. What is the right response?","options":["Keep the original estimate","Wait for the guest to complain","Give the guest a clear update and tell the team"],"correct":2,"explanation":"Clear updates help the guest understand what happens next."},{"prompt":"Something is unfinished when you hand over. What should you do?","options":["Leave it for the next person to discover","Tell the next team member what is outstanding","Delete the original note"],"correct":1,"explanation":"Share unfinished work so the next team member can continue without making the guest start again."}]},{"id":"receiving","version":"1.0","title":"From delivery to stockroom","category":"Stock essentials","description":"Check what arrived, capture the invoice and accept the right quantities.","required":true,"passScore":75,"duration":30.36,"video":"media/receiving.mp4","poster":"media/receiving.jpg","captions":"media/receiving.vtt","colour":"cyan","scenes":[{"title":"Match the delivery","text":"Compare the supplier and delivery reference with the expected order before accepting the delivery.","label":"Start with the order"},{"title":"Check what actually arrived","text":"Count each item. Record shortages or damaged packaging and ask your manager before accepting affected items.","label":"Check every line"},{"title":"Capture the proof","text":"Photograph or scan the invoice. Scanned text is a draft. Confirm the item, unit and quantity yourself.","label":"Scan. Then review."},{"title":"Accept confirmed quantities","text":"Accept only confirmed quantities. Stock updates after you submit. Review the saved delivery in Activity.","label":"A clear stock record"}],"questions":[{"prompt":"Which quantity should you accept into stock?","options":["The amount originally ordered, every time","The largest number on the invoice","The quantity you checked and confirmed actually arrived"],"correct":2,"explanation":"Accept confirmed quantities, with discrepancies handled by your manager."},{"prompt":"The invoice scanner has read the text. What happens next?","options":["Submit without checking","Review the item, unit and quantity","Assume every scanned number is correct"],"correct":1,"explanation":"Scanned text is a draft and must be checked before stock is accepted."},{"prompt":"You find damaged packaging. What should you do?","options":["Record it and ask your manager before accepting the affected item","Ignore it if the invoice total matches","Add extra stock to make up the difference"],"correct":0,"explanation":"Record the issue and follow the manager’s decision for affected items."},{"prompt":"When do the confirmed quantities update stock in the app?","options":["When you open the camera","When you choose a supplier","After you submit Accept delivery"],"correct":2,"explanation":"The app updates stock after the confirmed delivery is submitted."}]},{"id":"handover","version":"1.0","title":"Leave the next shift ready","category":"Teamwork","description":"A short, clear handover keeps the next team moving.","required":false,"passScore":75,"duration":31.17,"video":"media/handover.mp4","poster":"media/handover.jpg","captions":"media/handover.vtt","colour":"violet","scenes":[{"title":"Start with what is open","text":"List work that is still outstanding. Include the guest, order, stock or equipment issue the next shift needs to know.","label":"Nothing left guessing"},{"title":"Keep it factual","text":"Write what happened, what has been done and what is still needed. Use clear details instead of vague messages.","label":"Details beat guesswork"},{"title":"Give every task an owner","text":"Tell the next shift who is taking each open task. If ownership is unclear, ask the shift manager to confirm.","label":"Make the next step clear"},{"title":"Confirm the handover","text":"Make sure the next person has received the important information. Keep the note available in team chat for reference.","label":"Close the loop"}],"questions":[{"prompt":"What belongs in a useful handover?","options":["Only the work you finished","A general message saying all is fine","Open work and what the next shift needs to know"],"correct":2,"explanation":"The next shift needs to know what is still open and what to do next."},{"prompt":"Which note is clearer?","options":["Delivery issue. Supplier contacted; replacement expected tomorrow; Daniel will follow up.","Something happened with stock.","Someone will sort it."],"correct":0,"explanation":"Specific facts and a clear next step make the handover useful."},{"prompt":"No one knows who owns an open task. What should happen?","options":["Leave it unassigned","Ask the shift manager to confirm an owner","Assume the next person will notice"],"correct":1,"explanation":"Every open task needs clear ownership."},{"prompt":"Why keep the handover note in team chat?","options":["To replace every conversation","To hide unfinished tasks","So the team can refer back to the details"],"correct":2,"explanation":"A saved note gives the next shift a useful reference."}]},{"id":"stock","title":"How to use Stock","version":"1.0","category":"Stock","colour":"cyan","required":false,"duration":64,"passScore":75,"description":"Receive deliveries, check a stocktake and scan open bottles.","video":"media/stock.mp4","poster":"media/stock.jpg","captions":"media/stock.vtt","scenes":[{"title":"What’s really here?","label":"What’s really here?","text":"Forty-eight bottles on the record. Forty-six on the shelf. What do you enter?"},{"title":"Receive a delivery","label":"Receive a delivery","text":"In Maistro Staff, tap Stock. For a new delivery, choose Deliveries."},{"title":"Check the invoice","label":"Check the invoice","text":"Add an invoice photo and tap Scan text. Check the supplier, item and unit."},{"title":"Confirm the quantity","label":"Confirm the quantity","text":"If twelve were ordered but ten arrived, flag the shortage with your manager. Only accept the ten you checked."},{"title":"Count one area","label":"Count one area","text":"Now for the evening count. Open Stocktake and choose the bar under Area."},{"title":"Enter what you see","label":"Enter what you see","text":"Count the sparkling water again. Still forty-six? Enter forty-six bottles."},{"title":"Review the difference","label":"Review the difference","text":"Tap Review stocktake. Two fewer than recorded. Check the difference, then submit."},{"title":"Scan open bottles","label":"Scan open bottles","text":"For open bottles, tap Bottle scanner. Line up the shelf and select Scan shelf."},{"title":"Check each estimate","label":"Check each estimate","text":"Check each label, size and fill level before tapping Add to stocktake."},{"title":"Send for review","label":"Send for review","text":"Signed in with your staff key? Open Stocktake and send the list for manager review."},{"title":"Shift recap","label":"Shift recap","text":"Remember, delivery adds stock. A stocktake records what's there. Bottle estimates wait for review."}],"questions":[{"prompt":"Maistro shows 48 bottles. You count 46 twice. What do you enter?","options":["48, to match the record","46, the number you counted","2, the difference"],"correct":1,"explanation":"Enter the physical count. Review the difference of two bottles before submitting."},{"prompt":"You ordered 12 bottles but only 10 arrived. What should you do?","options":["Flag the shortage and accept the 10 confirmed bottles","Accept 12 and fix it later","Accept the two missing bottles"],"correct":0,"explanation":"Tell your manager about the shortage. Only the quantity received should be added to stock."},{"prompt":"What do you check before adding a shelf scan?","options":["Only the number of labels","Only the bottle size","Each label, bottle size and fill level"],"correct":2,"explanation":"Check every estimate. Reflections, dark glass and labels can hide the liquid."},{"prompt":"What happens when you send bottle estimates to Admin?","options":["Stock on hand changes immediately","The manager receives the list for review","A supplier order is placed"],"correct":1,"explanation":"Bottle submissions go to the manager for review. They do not update stock on hand automatically."}]}],"procedures":[{"id":"opening","version":"1.2","title":"Opening the floor","category":"Daily service","description":"Your opening checklist, from arrival to the first guest.","required":true,"readMinutes":3,"colour":"lime","sections":[{"id":"arrive","title":"Arrive ready for the shift","body":["Check your schedule and the area you are working in. Sign in using the method your venue has provided and let the shift manager know you have arrived.","Read the latest team messages before service. Check whether there are changes to the menu, unavailable items, bookings or responsibilities for the day."],"checklist":["Confirm your shift and working area","Check team updates","Ask the manager about anything unclear"]},{"id":"space","title":"Prepare your working area","body":["Walk through the area you will be responsible for. Check that the space is tidy, the furniture is arranged for the planned service and the tools you need are available.","Follow your venue’s approved cleaning and opening checklists. Report anything missing, damaged or not ready. Do not mark an incomplete task as complete."],"checklist":["Check the planned layout","Complete the venue’s opening checks","Report anything that needs attention"]},{"id":"briefing","title":"Join the service briefing","body":["Confirm sections, breaks and the person managing the shift. Ask about expected busy periods and the handover arrangement.","Repeat back any responsibility you are unsure about. The briefing is the time to make sure the team has the same plan."],"checklist":["Know your section and manager","Confirm any changes","Ask questions before service starts"]},{"id":"ready","title":"Confirm you are ready","body":["Tell the shift manager when your opening tasks are complete. Flag outstanding work and agree who will handle it.","Keep this procedure available in the handbook. If your manager issues a new version, read and acknowledge that version before following the updated process."],"checklist":["Confirm completed checks","Hand over outstanding tasks","Use the current version of this procedure"]}]},{"id":"deliveries","version":"2.0","title":"Receiving & accepting deliveries","category":"Stock room","description":"A consistent record of every delivery and every discrepancy.","required":true,"readMinutes":4,"colour":"cyan","sections":[{"id":"match","title":"Match the order and supplier","body":["Identify the supplier and compare the delivery reference with the expected order. If the delivery is unexpected or the supplier does not match, ask the manager before accepting it.","Use the stock receiving area of Maistro Staff to record the delivery. Keep one item per line and use the correct unit shown in the stock catalogue."],"checklist":["Check the supplier and order reference","Use the right stock item and unit"]},{"id":"inspect","title":"Inspect and record discrepancies","body":["Check what actually arrived against the delivery paperwork. Count the items and record shortages, overages or visible damage.","For storage, food handling, temperature checks and acceptance decisions, follow your venue’s approved food safety procedures and the manager’s instructions. This example handbook does not replace those procedures."],"checklist":["Count actual quantities","Record discrepancies","Follow the venue’s approved checks"]},{"id":"capture","title":"Photograph, scan and review","body":["Take a clear photo of the invoice or delivery note. Make sure the item names and quantities are legible.","If you use Scan text, review the extracted text. The scanner can make mistakes. Check every stock item, unit and quantity before you submit the delivery."],"checklist":["Keep a clear invoice photo","Review scanned text","Confirm all item quantities"]},{"id":"accept","title":"Accept and keep the record","body":["Enter the supplier and the confirmed quantities. Ask the manager how to handle any affected item before accepting it.","Select Accept delivery once the record is correct. The confirmed quantities are added to stock. Open Activity to review the saved record and its attachment."],"checklist":["Resolve discrepancies with the manager","Accept only confirmed quantities","Review the delivery in Activity"]}]},{"id":"handover-notes","version":"1.0","title":"End-of-shift handover","category":"Teamwork","description":"A calm finish for you. A clear start for the next person.","required":true,"readMinutes":3,"colour":"violet","sections":[{"id":"open","title":"List anything outstanding","body":["Before finishing, note any unfinished guest requests, order questions, stock issues or equipment concerns that affect the next shift.","Use factual language. Include the reference or location, the action already taken and the next step required."],"checklist":["List open issues","Include useful references","Explain the next step"]},{"id":"owner","title":"Agree an owner","body":["Speak with the shift manager about anything that still needs attention. Confirm who will take responsibility on the next shift.","Do not assume that a message has been read. For important handovers, get a clear acknowledgement from the person taking over."],"checklist":["Confirm the responsible person","Explain outstanding work","Check the message has been received"]},{"id":"record","title":"Leave a useful reference","body":["Save the handover note in the team’s agreed place. In this example app, use team chat so the details are easy to find.","Check your working area using the venue’s closing checklist. Tell the manager when the handover and your assigned closing tasks are complete."],"checklist":["Save the handover note","Complete assigned closing checks","Confirm completion with the manager"]}]},{"id":"staff-app","version":"1.0","title":"Your Maistro Staff guide","category":"Getting started","description":"Find your shifts, receive stock, check tips and stay in the loop.","required":false,"readMinutes":2,"colour":"peach","sections":[{"id":"daily","title":"Your day in one place","body":["Home highlights your next shift, tips and things that need your attention. My shifts shows your schedule and lets you accept a shared shift.","Use More for team chat, time off and your profile. The phone and full screen controls change how the app is displayed; they do not reset your work."]},{"id":"stock","title":"Stock and tips","body":["Stock contains receiving, stocktakes and activity. Stocktake drafts are saved on the current device until you submit them. Check your counts before submitting.","Tips separates cleared and pending amounts. In practice mode, every withdrawal is a simulation. No bank payment is made."]},{"id":"learning","title":"Your learning and handbook","body":["Watch the full course video to unlock its quiz. A score of 75% or more passes the course. If you do not pass, review the feedback and try again.","Read each section of a required procedure and acknowledge it when you understand it. The handbook stays available after acknowledgement, so you can return whenever you need a reminder."]}]},{"id":"stock-guide","version":"1.0","title":"Stock quick guide","category":"Stock","colour":"cyan","required":false,"readMinutes":2,"description":"Delivery quantities, physical counts and bottle estimates.","sections":[{"id":"receive","title":"Receive a delivery","body":["Open Stock → Deliveries. Add the invoice photo and choose Scan text. Check the supplier, item and unit against the delivery. If 12 were ordered and only 10 arrived, tell your manager and accept only the 10 you verified. Accept delivery adds that quantity to stock."]},{"id":"count","title":"Count one area","body":["Open Stocktake and choose an area. Recount any unexpected quantity. If the record says 48 but you find 46, enter 46. Leave uncounted items blank. Enter zero only if you checked and found none."]},{"id":"submit","title":"Review before submitting","body":["Tap Review stocktake. Check the visible items, units and differences. Submit stocktake sets the listed items to your counts. Open Activity to review what you submitted."]},{"id":"bottles","title":"Check open bottles","body":["Open Bottle scanner → Scan shelf. Include the caps and bases. Check each label, size and fill estimate. A 700 ml bottle at 65% holds about 455 ml. Add to stocktake, then open Stocktake in the scanner. Signed-in staff with stock access can choose Review for Maistro Admin and confirm the full list. Practice counts stay on the device. Manager review does not change stock automatically."]}]}]};
// Shared practice/venue learning rules. Inputs are validated before persistence.
function applyStaffLearning(input,data,now=Date.now(),library=staffLearning){
  const state=JSON.parse(JSON.stringify(input||{}));
  state.courses??={};state.procedures??={};state.acknowledgements??=[];
  const fail=message=>{throw Object.assign(Error(message),{status:400});};
  const at=new Date(now).toISOString();
  if(data.type?.startsWith('course-')){
    const course=library.courses.find(c=>c.id===data.courseId);
    if(!course||data.version!==course.version)fail('This course changed. Reopen the current version.');
    const previous=state.courses[course.id];
    const progress=previous?.version===course.version?previous:{version:course.version,watched:0,attempts:[]};
    let result={};
    if(data.type==='course-start'){
      progress.startedAt??=at;progress.watchAt=now;
    }else if(data.type==='course-watch'){
      if(!progress.startedAt)fail('Start the video before saving progress.');
      const seconds=data.seconds;
      if(!Number.isFinite(seconds)||seconds<0||seconds>course.duration+1)fail('Invalid video position.');
      const allowance=Math.max(0,(now-progress.watchAt)/1000)*2+1.25;
      if(seconds>progress.watched+allowance)fail('Watch the video in order before taking the quiz.');
      progress.watched=Math.min(course.duration,Math.max(progress.watched,seconds));progress.watchAt=now;
      if(progress.watched>=course.duration-.8)progress.videoCompletedAt??=at;
    }else if(data.type==='course-quiz'){
      if(!progress.videoCompletedAt||progress.watched<course.duration-.8)fail('Watch the complete video to unlock this quiz.');
      if(!Array.isArray(data.answers)||data.answers.length!==course.questions.length||data.answers.some((answer,i)=>!Number.isInteger(answer)||answer<0||answer>=course.questions[i].options.length))fail('Answer every question before submitting.');
      const feedback=course.questions.map((q,i)=>({correct:data.answers[i]===q.correct,answer:q.correct,explanation:q.explanation}));
      const score=Math.round(feedback.filter(q=>q.correct).length/course.questions.length*100),passed=score>=course.passScore;
      const attempt={at,score,passed,answers:data.answers};progress.attempts=[...progress.attempts,attempt].slice(-30);
      if(passed)progress.passedAt??=at;
      result={score,passed,feedback,attempts:progress.attempts.length};
    }else fail('Unknown course action.');
    state.courses[course.id]=progress;return {state,result};
  }
  if(data.type?.startsWith('procedure-')){
    const doc=library.procedures.find(p=>p.id===data.procedureId);
    if(!doc||data.version!==doc.version)fail('This procedure changed. Read the current version.');
    const old=state.procedures[doc.id];
    const progress=old?.version===doc.version?old:{version:doc.version,sections:[]};
    if(data.type==='procedure-read'){
      if(!doc.sections.some(s=>s.id===data.sectionId))fail('Choose a valid section.');
      if(!progress.sections.includes(data.sectionId))progress.sections.push(data.sectionId);
      progress.lastReadAt=at;
    }else if(data.type==='procedure-accept'){
      if(data.confirmed!==true)fail('Confirm that you have read and understood the procedure.');
      if(!doc.sections.every(s=>progress.sections.includes(s.id)))fail('Read every section before acknowledging the procedure.');
      progress.acceptedAt??=at;
      if(!state.acknowledgements.some(a=>a.id===doc.id&&a.version===doc.version))state.acknowledgements.push({id:doc.id,version:doc.version,at:progress.acceptedAt});
    }else fail('Unknown procedure action.');
    state.procedures[doc.id]=progress;return {state,result:{acceptedAt:progress.acceptedAt||null}};
  }
  fail('Unknown learning action.');
}
// STAFF_LEARNING_END
// TASK_CORE_START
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
// TASK_CORE_END
const crewApi=(()=>{
const reply = (body,status=200,headers={}) => Response.json(body,{status,headers:{'Cache-Control':'private, no-store',...headers}});
const fail = (message,status=400) => { throw Object.assign(new Error(message),{status}); };
const clean = (s,max=120) => typeof s==='string' && s.trim().length<=max ? s.trim() : '';
const ident = s => /^[A-Za-z0-9_-]{1,80}$/.test(s||'');
const date = s => /^\d{4}-\d{2}-\d{2}$/.test(s||'') && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s;
const token = () => crypto.randomUUID().replaceAll('-','');
async function hash(text){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),n=>n.toString(16).padStart(2,'0')).join('')}
const get = async (bucket,key) => (await bucket.get('crew/v1/'+key))?.json();
const put = (bucket,key,value) => bucket.put('crew/v1/'+key,JSON.stringify(value));
async function change(bucket,key,update){
  for(let n=0;n<6;n++){
    const obj=await bucket.get('crew/v1/'+key), current=obj?await obj.json():{};
    const next=update(current);
    if(await bucket.put('crew/v1/'+key,JSON.stringify(next),{onlyIf:obj?{etagMatches:obj.etag}:{etagDoesNotMatch:'*'}}))return next;
  }
  fail('Another update arrived. Please retry.',409);
}
const cookie='__Host-maistro-crew';
const cookieHeader=(value,age)=>({'Set-Cookie':cookie+'='+value+'; Path=/; Max-Age='+age+'; Secure; HttpOnly; SameSite=Strict'});
async function crewApi(req,env,url,admin){
  try{
    const b=env.BUCKET, op=url.pathname.slice('/api/crew/'.length);
    if(!['GET','POST'].includes(req.method))return reply({},405);
    const post=req.method==='POST';
    if(op==='academy'){
      if(!admin)return reply({error:'Unlock staff administration first.'},403)
      const venue=url.searchParams.get('venue')
      if(!venue||!ident(venue))fail('Choose a venue.')
      const root='venues/'+venue+'/', key=root+'academy'
      const roster=await get(b,root+'roster'), members=roster?.members||{}
      if(!post){
        const {lessons=[]}=await get(b,key)||{}
        return reply({members:Object.entries(members).map(([id,m])=>({id,name:m.name,role:m.role})),lessons:lessons.map(({id,title,audience,video,at})=>({id,title,audience,video,at}))})
      }
      if(req.headers.get('Origin')!==url.origin)return reply({},403)
      if(req.headers.get('Content-Type')?.startsWith('application/json')){
        const {id,recipient}=await req.json()
        if(!id||!ident(id)||!recipient||recipient!=='all'&&!Object.hasOwn(members,recipient))fail('Choose a recipient.')
        const audience=recipient==='all'?Object.keys(members):[recipient]
        if(!audience.length)fail('Share the roster from Staff mobile first.')
        await change(b,key,v=>{
          const lesson=v.lessons?.find(x=>x.id===id)
          if(!lesson)fail('Lesson not found.',404)
          lesson.audience=[...new Set([...lesson.audience,...audience])]
          return v
        })
        return reply({ok:true})
      }
      if(!req.headers.get('Content-Type')?.startsWith('multipart/form-data')||Number(req.headers.get('Content-Length')||Infinity)>22000000)fail('Use an MP4 up to 20 MB.')
      const f=await req.formData(),title=clean(f.get('title'),100),reference=clean(f.get('reference'),8000)
      if(!title||!reference)fail('Enter a title and reference notes.')
      const id='lesson-'+token(),video=f.get('kind')==='video'
      const entry={id,title,reference,video,at:new Date().toISOString(),audience:[]}
      if(video){
        const file=f.get('file'),duration=Number(f.get('duration'))
        if(!file?.size||file.size>20000000||file.type!=='video/mp4'||await file.slice(4,8).text()!=='ftyp'||!Number.isFinite(duration)||duration<1||duration>3600)fail('Choose a playable MP4, 1 second to 60 minutes and up to 20 MB.')
        const prompt=clean(f.get('question'),300),options=[clean(f.get('a'),200),clean(f.get('b'),200)],answer=f.get('answer')
        if(!prompt||options.some(x=>!x)||options[0]===options[1]||!['0','1'].includes(answer))fail('Enter a question, two distinct answers and select the correct one.')
        entry.duration=duration
        entry.questions=[{prompt,options,correct:Number(answer),explanation:clean(f.get('why'),300)||options[Number(answer)]}]
        await b.put('crew/v1/'+root+'films/'+id,await file.arrayBuffer(),{httpMetadata:{contentType:'video/mp4'}})
      }
      await change(b,key,v=>{v.lessons??=[];v.lessons.unshift(entry);return v})
      return reply({id})
    }
    if(post&&(req.headers.get('Origin')!==url.origin||!req.headers.get('Content-Type')?.startsWith('application/json')))return reply({},403);
    let data={};
    if(post){const text=await req.text();if(text.length>2200000)return reply({},413);try{data=JSON.parse(text)}catch{return reply({},400)}}
    if(op==='task-admin'&&post){
      if(!admin)return reply({error:'Unlock staff administration first.'},403)
      if(!data.venue||!ident(data.venue))fail('Choose a venue.')
      const root='venues/'+data.venue+'/', key=root+'checks',roster=await get(b,root+'roster')
      const members=Object.entries(roster?.members||{}).map(([id,m])=>({id,name:m.name,department:m.department,departmentName:m.departmentName}))
      const state=data.action==='list'?await get(b,key)||{}:await change(b,key,v=>data.action==='create'?TaskChecks.create(v,data,members):TaskChecks.manage(v,data))
      return reply({members,tasks:(state.tasks||[]).filter(t=>!t.cancelled)})
    }
    if(op==='publish'&&post){
      if(!admin)return reply({error:'Unlock staff administration first.'},403);
      const {venue,week,people,items}=data;
      if(!ident(venue)||!date(week)||!Array.isArray(people)||!people.length||people.length>500||!Array.isArray(items)||items.length>3000)fail('Invalid roster.');
      const members={};
      for(const p of people){
        if(!ident(p.id)||!clean(p.name)||!Array.isArray(p.shifts)||p.shifts.some(s=>!date(s.day)||!/^\d{2}:\d{2}-\d{2}:\d{2}$/.test(s.time)))fail('Invalid staff shift.');
        members[p.id]={name:p.name,department:clean(p.department,100),departmentName:clean(p.departmentName,100),role:clean(p.role),photo:/^staff-[0-5]$/.test(p.photo)?p.photo:'',stock:p.stock===true,shifts:p.shifts.map(s=>({day:s.day,time:s.time}))};
      }
      const catalogue=items.map(x=>{if(!ident(x.id)||!clean(x.name))fail('Invalid stock item.');return {id:x.id,name:x.name,area:clean(x.area),category:clean(x.category),unit:clean(x.unit),base:Number(x.base)||0}});
      await change(b,'venues/'+venue+'/roster',v=>({...v,name:clean(data.name)||venue,members,items:catalogue,weeks:{...v.weeks,[week]:Object.fromEntries(Object.entries(members).map(([id,p])=>[id,p.shifts]))}}));
      return reply({ok:true});
    }
    if(['issue','review','decision','announce'].includes(op)&&post){
      if(!admin)return reply({error:'Unlock staff administration first.'},403);
      const {venue,id}=data;if(!ident(venue)||!ident(id))fail('Invalid selection.');
      if(op==='announce'){
        const roster=await get(b,'venues/'+venue+'/roster')
        if(!roster?.members)fail('Share the roster first.')
        const text=clean(data.text,1000),course=data.course||''
        if(!text||(course&&!staffLearning.courses.some(c=>c.id===course)))fail('Check your announcement and lesson.')
        const post={id,text,course,at:new Date().toISOString(),audience:Object.keys(roster.members),acks:[]}
        await change(b,'venues/'+venue+'/activity',v=>{
          v.notices??=[]
          if(!v.notices.some(n=>n.id===id))v.notices.push(post)
          return v
        })
        return reply({ok:true})
      }
      if(op==='decision'){if(!['Approved','Declined'].includes(data.status))fail('Choose a decision.');await change(b,'venues/'+venue+'/activity',v=>{const h=v.holidays?.find(h=>h.id===id);if(!h)fail('Request missing.',404);h.status=data.status;return v});return reply({ok:true})}
      if(op==='review'){const ops=await get(b,'venues/'+venue+'/activity')||{};return reply({notices:ops.notices||[],chat:(ops.chat||[]).slice(-50),holidays:ops.holidays||[],receipts:ops.receipts||[],counts:ops.counts||[],bottles:ops.bottles||[]})}
      if(!(await get(b,'venues/'+venue+'/roster'))?.members?.[id])fail('Share this week first.');
      const code=token(),digest=await hash(code);
      await put(b,'keys/'+digest,{venue,id});
      await put(b,'active/'+venue+'/'+id,{digest});
      return reply({code});
    }
    if(op==='login'&&post){
      const code=clean(data.code,40);if(!/^[a-f0-9]{32}$/.test(code))fail('Check your personal staff key.',401);
      const digest=await hash(code), record=await get(b,'keys/'+digest);
      if(!record||(await get(b,'active/'+record.venue+'/'+record.id))?.digest!==digest)fail('Check your personal staff key.',401);
      const key=token();await put(b,'sessions/'+await hash(key),{...record,digest,until:Date.now()+7*864e5});
      return reply({ok:true},200,cookieHeader(key,7*86400));
    }
    const key=(req.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1);
    const sk=key&&/^[a-f0-9]{32}$/.test(key)?'sessions/'+await hash(key):'';
    if(op==='logout'&&post){if(sk)await b.delete('crew/v1/'+sk);return reply({},200,cookieHeader('',0))}
    const user=sk&&await get(b,sk);
    if(!user||user.until<Date.now()||(await get(b,'active/'+user.venue+'/'+user.id))?.digest!==user.digest)fail('Sign in with your staff key.',401);
    const prefix='venues/'+user.venue+'/', roster=await get(b,prefix+'roster'),me=roster?.members[user.id];
    if(!me)fail('Staff access has ended.',403);
    const shifts=Object.values(roster.weeks).flatMap(w=>w[user.id]||[]).sort((a,b)=>a.day.localeCompare(b.day));
    if(op==='tasks'){
      if(post&&(data.venue!==user.venue||data.staff!==user.id||data.action!=='submit'))fail('Refresh your staff session.',409)
      const store=post?await change(b,prefix+'checks',v=>TaskChecks.submit(v,data,user.id,me.name)):await get(b,prefix+'checks')||{}
      return reply({tasks:TaskChecks.mine(store,user.id)})
    }
    async function assigned(){
      const {lessons=[]}=await get(b,prefix+'academy')||{}
      const courses=[],procedures=[]
      for(const row of lessons.filter(x=>x.audience.includes(user.id))){
        const {id,title,reference,duration,questions}=row
        const base={id,title,category:'Venue training',colour:'cyan',version:'1.0',required:true,description:reference.slice(0,110)}
        procedures.push({...base,readMinutes:Math.max(1,Math.ceil(reference.split(/\s+/).length/200)),sections:[{id:'reference',title:'Procedure',body:reference.split(/\n+/)}]})
        if(row.video)courses.push({...base,questions,duration,passScore:100,video:'/api/crew/film?id='+id,poster:'media/team-hero.webp',scenes:[{title:'Reference',text:reference}]})
      }
      return {courses,procedures}
    }
    if(op==='film'&&!post){
      const id=url.searchParams.get('id')
      if(!(await assigned()).courses.some(c=>c.id===id))return reply({},403)
      const key='crew/v1/'+prefix+'films/'+id
      const info=await b.head(key)
      if(!info)return reply({},404)
      const range=req.headers.get('Range'),match=/^bytes=(\d+)-(\d*)$/.exec(range||'')
      const start=match?Number(match[1]):0,end=match?.[2]?Math.min(info.size-1,Number(match[2])):info.size-1
      if(start>end||start>=info.size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+info.size}})
      const obj=await b.get(key,{range:{offset:start,length:end-start+1}})
      return new Response(obj.body,{status:match?206:200,headers:{'Content-Type':'video/mp4','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes','Content-Length':String(end-start+1),'Cache-Control':'private, no-store',...(match?{'Content-Range':'bytes '+start+'-'+end+'/'+info.size}:{})}})
    }
    if(op==='home'&&!post){
      const v=await get(b,prefix+'activity')||{},learning=await get(b,prefix+'learning/'+user.id)||{};
      return reply({tasks:TaskChecks.mine(await get(b,prefix+'checks')||{},user.id),academy:await assigned(),notices:(v.notices||[]).filter(n=>n.audience.includes(user.id)).map(({id,at,text,course,acks})=>({id,at,text,course,seen:acks.includes(user.id)})),venueId:user.venue,bottles:me.stock?(v.bottles||[]).filter(x=>x.staff===user.id).slice(-20):[],learning,me:{...me,id:user.id},venue:roster.name,team:Object.fromEntries(Object.entries(roster.members).map(([k,p])=>[k,{name:p.name,photo:p.photo}])),shifts,accepted:v.accepted?.[user.id]||{},holidays:(v.holidays||[]).filter(h=>h.staff===user.id),chat:(v.chat||[]).slice(-100),items:me.stock?roster.items.map(x=>({...x,base:v.onhand?.[x.id]??x.base})):[],receipts:me.stock?(v.receipts||[]).slice(-20):[],counts:me.stock?(v.counts||[]).slice(-20):[]});
    }
    if(op==='learning'&&post){
      const extra=await assigned(),library={courses:[...extra.courses,...staffLearning.courses],procedures:[...extra.procedures,...staffLearning.procedures]}
      let result={};
      const learning=await change(b,prefix+'learning/'+user.id,state=>{const out=applyStaffLearning(state,data,Date.now(),library);result=out.result;return out.state});
      return reply({learning,...result});
    }
    if(op==='image'&&!post){if(!me.stock||!ident(url.searchParams.get('id')))return reply({},403);const obj=await b.get('crew/v1/'+prefix+'images/'+url.searchParams.get('id'));return obj?new Response(obj.body,{headers:{'Content-Type':'image/jpeg','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}}):reply({},404)}
    if(op!=='action'||!post)return reply({},404);
    const {type,id}=data;if(!ident(id))fail('Invalid action.');
    const event={id,staff:user.id,at:new Date().toISOString()};
    if(type==='ack'){
      await change(b,prefix+'activity',v=>{
        const n=v.notices?.find(n=>n.id===data.notice&&n.audience.includes(user.id))
        if(!n)fail('Announcement unavailable.',404)
        if(!n.acks.includes(user.id))n.acks.push(user.id)
        return v
      })
      return reply({ok:true})
    }
    if(type==='bottles'){
      if(!me.stock)fail('Stock access required.',403);
      if(data.venue!==user.venue||data.staff!==user.id)fail('Your staff session changed. Refresh and retry.',409);
      if(!Array.isArray(data.lines)||!data.lines.length||data.lines.length>1000)fail('Submit between 1 and 1,000 bottles.');
      event.lines=data.lines.map(row=>{
        const name=clean(row?.product,100),size=row?.size,fill=row?.fill;
        if(!name||!Number.isInteger(size)||size<1||size>50000||!Number.isFinite(fill)||fill<0||fill>100)fail('Check the bottle name, size and fill.');
        const calc=Math.round(size*fill/100);
        const qty=Number.isInteger(row.ml)&&row.ml>=0&&row.ml<=size&&Math.abs(row.ml-calc)<=Math.ceil(size/2000)?row.ml:calc;
        return {name,size,fill,qty,unit:'ml'};
      });
      await change(b,prefix+'activity',v=>{
        v.bottles??=[];
        const prior=v.bottles.find(e=>e.id===id&&e.staff===user.id);
        if(prior&&JSON.stringify(prior.lines)!==JSON.stringify(event.lines))fail('Count already submitted with other values.',409);
        if(!prior)v.bottles.push(event);
        return v;
      });
      return reply({ok:true});
    }
    if(type==='receipt'||type==='count'){
      if(!me.stock)fail('Stock access required.',403);
      if(!Array.isArray(data.lines)||!data.lines.length||data.lines.length>3000)fail('Enter at least one quantity.');
      const seen=new Set();
      event.lines=data.lines.map(l=>{const item=roster.items.find(x=>x.id===l.id);if(!item||!Number.isFinite(l.qty)||l.qty<0||l.qty>1e7||(type==='receipt'&&!l.qty))fail('Check the item and quantity.');if(seen.has(l.id))fail('Each item should appear once. Combine its quantities.');seen.add(l.id);return {id:item.id,name:item.name,unit:item.unit,qty:l.qty}});
      if(type==='receipt'){
        event.supplier=clean(data.supplier);event.invoice=clean(data.invoice,10000);
        if(!event.supplier)fail('Enter a supplier.');
        if(data.image){if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data.image))fail('Choose a JPEG photo.');const bytes=Uint8Array.from(atob(data.image.split(',')[1]),c=>c.charCodeAt(0));if(bytes[0]!==255||bytes[1]!==216)fail('Invalid image.');event.image=token();await b.put('crew/v1/'+prefix+'images/'+event.image,bytes)}
      }
    }else if(type==='chat'){event.text=clean(data.text,1500);if(!event.text)fail('Enter a message.')}
    else if(type==='holiday'){if(!date(data.from)||!date(data.to)||data.from>data.to)fail('Check the holiday dates.');Object.assign(event,{from:data.from,to:data.to,note:clean(data.note,500),status:'Requested'})}
    else if(type==='accept'){if(!shifts.some(s=>s.day===data.day&&s.time===data.time))fail('This shift changed. Refresh your schedule.',409)}
    else fail('Unknown action.');
    await change(b,prefix+'activity',v=>{
      if(type==='accept'){v.accepted??={};v.accepted[user.id]??={};v.accepted[user.id][data.day]=data.time;return v}
      const list={chat:'chat',holiday:'holidays',receipt:'receipts',count:'counts'}[type];v[list]??=[];
      if(v[list].some(e=>e.id===id&&e.staff===user.id))return v;
      v[list].push(event);
      if(event.lines){v.onhand??={};for(const l of event.lines){const prior=v.onhand[l.id]??roster.items.find(x=>x.id===l.id).base;v.onhand[l.id]=type==='count'?l.qty:prior+l.qty}}
      return v;
    });
    return reply({ok:true});
  }catch(e){return reply({error:e.status?e.message:'Staff workspace unavailable. Please retry.'},e.status||503)}
}

return crewApi;
})();
const prefix='maistro.presenter.note.';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const group=route=>typeof route==='string' && /^[a-z0-9_-]{1,140}$/i.test(route);
function validAnchor(key,route){
  if(typeof key!=='string'||key.length>3000||!key.startsWith(prefix))return false;
  try{
    const a=JSON.parse(key.slice(prefix.length));
    return Array.isArray(a)&&a.length===4&&a[0]===route&&typeof a[1]==='string'&&Number.isInteger(a[2])&&Array.isArray(a[3])&&a[3].every(s=>typeof s==='string');
  }catch{return false;}
}
const storageKey=(route,kind)=>'presentation/v1/'+kind+'/'+route+'.json';
async function load(bucket,key){
  const object=await bucket.get(key);
  return {notes:object?await object.json():{},etag:object?.etag};
}
// Record the two starter notes once. Keep edits and deletions across releases.
async function initialiseGroupNotes(bucket,key){
  for(let tries=0;tries<3;tries++){
    const {notes,etag}=await load(bucket,key);
    if(notes.__groupLiveExamples)return;
    const examples={
      'Group Live':'Start with the group view. Ask which venue the customer would check first, then use the venue selector to show that store.',
      'Data sources':'Open Data sources and explain where the figures on screen come from before discussing sales performance.'
    };
    for(const [heading,text] of Object.entries(examples)){
      const anchor=prefix+JSON.stringify(['home',heading,0,['@group']]);
      if(!Object.hasOwn(notes,anchor))notes[anchor]=text;
    }
    notes.__groupLiveExamples=true;
    if(await bucket.put(key,JSON.stringify(notes),{onlyIf:etag?{etagMatches:etag}:{etagDoesNotMatch:'*'}}))return;
  }
  throw Error('Concurrent note update');
}
const encoder=new TextEncoder();
const sessionName='__Host-maistro-presenter';
const sessionSeconds=8*3600;
const hex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
async function signingKey(secret){
  return crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}
async function staffSession(req,secret){
  if(!secret)return false;
  const token=(req.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(sessionName+'='))?.slice(sessionName.length+1);
  const match=/^(\d{10})\.([a-f0-9]{32})\.([a-f0-9]{64})$/.exec(token||'');
  if(!match || Number(match[1])<=Date.now()/1000)return false;
  return crypto.subtle.verify('HMAC',await signingKey(secret),Uint8Array.from(match[3].match(/../g),p=>parseInt(p,16)),encoder.encode(match[1]+'.'+match[2]));
}
async function unlock(req,secret,url){
  if(req.method!=='POST')return json({},405);
  if(req.headers.get('Origin')!==url.origin || !req.headers.get('Content-Type')?.startsWith('application/json'))return json({},403);
  if(!secret)return json({error:'Staff access is unavailable.'},503);
  let code;try{code=(await req.json()).code;}catch{return json({},400);}
  if(typeof code!=='string' || code.length>100)return json({error:'Incorrect access code.'},403);
  const normalized=code.trim().toUpperCase().replace(/[-\s]/g,'');
  const actual=new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(normalized)));
  const expected=new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(secret)));
  let diff=0;for(let i=0;i<actual.length;i++)diff|=actual[i]^expected[i];
  if(diff)return json({error:'Incorrect access code.'},403);
  const payload=(Math.floor(Date.now()/1000)+sessionSeconds)+'.'+hex(crypto.getRandomValues(new Uint8Array(16)));
  const sig=hex(await crypto.subtle.sign('HMAC',await signingKey(secret),encoder.encode(payload)));
  const response=json({staff:true});
  response.headers.set('Set-Cookie',sessionName+'='+payload+'.'+sig+'; Path=/; Max-Age='+sessionSeconds+'; HttpOnly; Secure; SameSite=Strict');
  return response;
}
async function notesApi(req,env,url){
  if(url.pathname==='/api/presenter/unlock')return unlock(req,env.PRESENTER_ACCESS_CODE,url);
  const staff=await staffSession(req,env.PRESENTER_ACCESS_CODE);
  const route=url.searchParams.get('section'),kind=url.searchParams.get('kind');
  if(url.pathname==='/api/presenter/session')return json({staff});
  if(url.pathname!=='/api/presenter/notes')return json({},404);
  if(!group(route)||!['audience','staff'].includes(kind))return json({error:'Invalid section or note type.'},400);
  if((kind==='staff'||req.method!=='GET')&&!staff)return json({error:'Enter the staff access code.'},403);
  const key=storageKey(route,kind);
  if(route==='home' && kind==='staff')await initialiseGroupNotes(env.BUCKET,key);
  if(req.method==='GET'){
    const {notes}=await load(env.BUCKET,key);
    delete notes.__groupLiveExamples;
    return json({notes});
  }
  if(req.method!=='PUT')return json({},405);
  if(req.headers.get('Origin')!==url.origin || !req.headers.get('Content-Type')?.startsWith('application/json'))return json({},403);
  const raw=await req.text();
  if(raw.length>15000)return json({},413);
  let body;try{body=JSON.parse(raw);}catch{return json({},400);}
  if(!body||!validAnchor(body.key,route)||typeof body.text!=='string'||body.text.length>1600||typeof body.previous!=='string')return json({error:'Invalid note.'},400);
  for(let attempt=0;attempt<3;attempt++){
    const {notes,etag}=await load(env.BUCKET,key);
    if((notes[body.key]||'')!==body.previous)return json({error:'This note changed. Reload the saved note before editing.'},409);
    if(body.text.trim())notes[body.key]=body.text.trim();else delete notes[body.key];
    const saved=await env.BUCKET.put(key,JSON.stringify(notes),{onlyIf:etag?{etagMatches:etag}:{etagDoesNotMatch:'*'}});
    if(saved)return json({saved:true});
  }
  return json({error:'Another save is in progress. Try again.'},409);
}
const solutionRedirects={"/solutions": "/maistro-site-explore/", "/solutions/restaurant-management-software": "/maistro-site-explore/", "/solutions/restaurant-pos": "/maistro-site-explore/pos-kiosks/", "/solutions/delivery-integrations": "/maistro-site-explore/menus-heart/", "/solutions/online-ordering": "/maistro-site-explore/online-crm-marketing/", "/solutions/ai-phone-ordering": "/maistro-site-explore/ai-voice/", "/solutions/restaurant-stock-management": "/maistro-site-explore/ai-stock-margins/", "/solutions/restaurant-staff-scheduling": "/maistro-site-explore/ai-staff-scheduling/", "/solutions/restaurant-forecasting": "/maistro-site-explore/ai-stock-margins/", "/solutions/multi-site-restaurant-management": "/maistro-site-explore/maistro-for-hq/", "/solutions/restaurant-ai": "/maistro-site-explore/maistro-for-hq/"};
export default {async fetch(request,env){
  const url=new URL(request.url);
  if(['/staff','/staff/app'].includes(url.pathname)&&['GET','HEAD'].includes(request.method)){
    url.pathname+='/';
    return Response.redirect(url.href,308);
  }
  if(url.pathname.startsWith('/api/crew/'))return crewApi(request,env,url,await staffSession(request,env.PRESENTER_ACCESS_CODE));
  if(url.pathname.startsWith('/api/presenter/')){
    try{return await notesApi(request,env,url);}catch{return json({error:'Notes storage is unavailable.'},503);}
  }
  if (['GET','HEAD'].includes(request.method) && /^\/solutions(?:\/[a-z0-9-]+)?\/?$/.test(url.pathname)) {
    const clean=url.pathname.replace(/\/$/,'');
    if(!Object.hasOwn(solutionRedirects,clean))return new Response('Not found',{status:404});
    url.pathname=solutionRedirects[clean];
    return Response.redirect(url.href,301);
  }
  return env.ASSETS.fetch(request);
}};
