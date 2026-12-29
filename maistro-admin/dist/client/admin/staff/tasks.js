let taskFilter='To do'
function taskStatus(t){
 if(t.record)return t.record.status
 if(t.due.slice(0,10)>TaskChecks.local().slice(0,10))return 'Upcoming'
 return t.due<TaskChecks.local()?'Overdue':'Open'
}
function taskGroup(t){
 const s=taskStatus(t)
 return ['Open','Overdue','Returned'].includes(s)?'To do':s==='Upcoming'?s:s==='Done'?'Done':'Sent'
}
function taskBanner(){
 const todo=(model.tasks||[]).filter(t=>taskGroup(t)==='To do')
 return `<button class="task-nudge" data-page="Tasks">${icon('check')}<span><b>Tasks &amp; Checks · ${todo.length} to do</b><small>${todo.length?esc(todo[0].title)+' · '+TaskChecks.dueLabel(todo[0].due):'View your task list'}</small></span>›</button>`
}
function checksPage(){
 const all=model.tasks||[],visible=all.filter(t=>taskGroup(t)===taskFilter)
 const link=isPractice()?'/admin/tasks/?practice=1':'/admin/tasks/?venue='+encodeURIComponent(model.venueId)
 return `<section class="task-hub">${head('Tasks &amp; Checks',esc(model.venue)+' · Dublin / London time','<button class="secondary" data-task-refresh>Refresh</button>')}
 <div class="task-tabs">${['To do','Upcoming','Sent','Done'].map(s=>`<button data-task-filter="${s}" aria-pressed="${s===taskFilter}">${s} <b>${all.filter(t=>taskGroup(t)===s).length}</b></button>`).join('')}</div>
 <div class="task-cards">${visible.map(t=>{
 const status=taskStatus(t)
 return `<button class="task-card" data-task="${t.id}"><span class="task-line"><small>${esc(t.label)}</small><b class="task-badge ${status}">${status==='Review'?'Awaiting review':status}</b></span><strong>${esc(t.title)}</strong><span>${TaskChecks.dueLabel(t.due)} · ${t.each?'Individual':'Shared'}</span>
 <span class="task-foot">${t.steps.length?t.steps.length+' checks':'Task'}${t.proof==='reading'?' · Reading':t.proof==='note'?' · Note':''}<b>${taskFilter==='To do'?'Start':'View'} →</b></span></button>`
 }).join('')||`<div class="card empty"><b>${taskFilter==='To do'?'You’re up to date.':'Nothing here yet.'}</b><p>${taskFilter==='To do'?'Check Upcoming for future tasks.':'Use the tabs to see your other checks.'}</p></div>`}</div>
 <a class="task-admin-link" href="${link}">${isPractice()?'Create or review practice tasks':'Create &amp; assign tasks · Manager access'} →</a></section>`
}
function taskSheet(id){
 const t=model.tasks.find(t=>t.id===id)
 if(!t)throw Error('Refresh to see your current tasks.')
 const r=t.record,editable=taskGroup(t)==='To do'
 openSheet(esc(t.title),`<div class="task-sheet"><p>${esc(t.label)} · ${TaskChecks.dueLabel(t.due)}</p><p>${t.each?'Complete this individually.':'One submission covers the group.'} ${t.review?'Manager sign-off required.':''}</p>
 ${r?`<div class="task-reply">${esc(r.status)} · ${esc(r.name)} · ${TaskChecks.dueLabel(TaskChecks.local(new Date(r.at)))}${r.feedback?'<p>Manager · '+esc(r.feedback)+'</p>':''}</div>`:''}
 <form id="task-complete" data-id="${id}">
 ${t.steps.map((s,i)=>`<label class="task-step"><input type="checkbox" name="step${i}" ${editable?'':'disabled'} ${!editable&&(r?.checked?.[i]||r?.shared&&['Review','Done'].includes(r.status))?'checked':''}><span>${esc(s)}</span></label>`).join('')}
 ${editable?`${t.proof==='reading'?`<label>Reading ${esc(t.unit)}<input name="reading" type="number" step="any" placeholder="Enter reading"></label>`:''}
 <label>Notes ${t.proof==='note'?'(required)':'(optional)'}<textarea rows="3" maxlength="600" name="note" placeholder="Describe any issue here"></textarea></label>
 <button type="submit" class="primary lime full">${t.review?'Send for sign-off':'Complete task'}</button>
 <button type="submit" name="issue" formnovalidate class="secondary full">Report an issue</button>`:
 `<p>${r?.reading?esc(r.reading)+' '+esc(t.unit):''}</p><p>${esc(r?.note)}</p>${!r?'<p>Available on the scheduled day.</p>':''}`}</form></div>`)
}
async function sendCheck(form,values,issue){
 const t=model.tasks.find(t=>t.id===form.dataset.id)
 if(!t)throw Error('Task not available. Refresh your list.')
 const payload={action:'submit',venue:model.venueId,staff:model.me.id,id:t.id,checked:t.steps.map((_,i)=>values['step'+i]==='on'),reading:values.reading,note:values.note,issue}
 if(issue&&!values.note.trim())throw Error('Add a note explaining the issue.')
 if(!issue&&!payload.checked.every(Boolean))throw Error('Tick every check or report an issue.')
 const result=await api('tasks',payload)
 model.tasks=result.tasks
 sheet.close();taskFilter=issue||t.review?'Sent':'Done';render()
 note(issue?'Issue logged for your manager.':t.review?'Sent for manager sign-off.':'Task complete.')
}
