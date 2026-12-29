(() => {
  const personal = '/staff/app/?login=1';
  const fields = () => document.querySelector('#crew-admin');
  const staff = () => teamProfiles.map((p,i)=>({id:p.id,name:employees[i][0],department:p.department||'',departmentName:dcDept(p.department)?.name||'',role:p.jobTitle||p.role,photo:dcRosterPhotos.get(p.id)||'',stock:/chef|manager|supervisor|shift lead/i.test([p.jobTitle,p.role,employees[i][1]].join(' ')),shifts:shWeek().shifts[i].flatMap((time,d)=> time && time!=='Off' && !shLeave(i,sh.week+d)?[{day:sxDate(sh.week+d),time}]:[])})).filter((_,i)=>teamProfiles[i].status!=='Paused');
  async function request(url,body){
    const res=await fetch(url,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}),r=await res.json();
    if(!res.ok)throw Error(r.error||'Please retry.');return r;
  }
  async function refresh(){
    const box=fields();if(!box)return;
    const people=staff(), venue=storeCurrent(), opts=people.map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');
    const review=await request('/api/crew/review',{venue:venue.id,id:'all'});
    box.innerHTML=`<label class="field">Staff member<select id="crew-member">${opts}</select></label><p>Share the displayed roster week, then issue a personal sign-in key for the selected member.</p><button class="btn" data-do="publish">Share roster week</button> <button class="btn" data-do="issue">Issue new staff key</button><p id="crew-result" role="status"></p><hr><h3>Team announcements</h3>
    <p>Send to everyone on the last shared roster for ${esc(venue.name)}. Acknowledging a message does not complete training.</p>
    <textarea id="venue-message" style="width:100%;padding:12px;border-radius:12px" rows="3" maxlength="1000" placeholder="What should the team know?" aria-label="Announcement"></textarea>
    <label class="field">Attach training<select id="venue-lesson"><option value="">No lesson</option><option value="stock">How to use Stock</option><option value="service">Guest service</option><option value="receiving">Receiving deliveries</option><option value="handover">Shift handover</option></select></label>
    <button class="btn" data-do="announce">Send announcement</button> <button class="btn" data-do="reload">Refresh messages</button>
    ${(review.notices||[]).slice().reverse().map(n=>`<details><summary style="overflow-wrap:anywhere">${esc(n.text)} · ${n.acks.length}/${n.audience.length} acknowledged</summary><small>${esc(new Date(n.at).toLocaleString('en-IE'))} · ${esc(n.course||'Team update')}</small>${n.audience.map(id=>`<p>${esc(people.find(p=>p.id===id)?.name||id)} · ${n.acks.includes(id)?'Acknowledged':'Waiting'}</p>`).join('')}</details>`).join('')}
    <details><summary>Team chat · latest messages</summary>${(review.chat||[]).slice().reverse().map(m=>`<p style="overflow-wrap:anywhere"><b>${esc(people.find(p=>p.id===m.staff)?.name||'Staff')}</b> · ${esc(new Date(m.at).toLocaleString('en-IE'))}<br>${esc(m.text)}</p>`).join('')||'No messages yet.'}</details>
    <h3>Holiday requests</h3>${review.holidays.slice().reverse().map(h=>`<p>${esc(people.find(p=>p.id===h.staff)?.name||'Staff')} · ${esc(h.from)} – ${esc(h.to)} · ${esc(h.status)} ${h.status==='Requested'?`<button data-review="${esc(h.id)}">Approve</button> <button data-review="${esc(h.id)}">Decline</button>`:''}</p>`).join('')||'<p>No requests yet.</p>'}<h3>Bottle stocktakes</h3><button class="btn small" data-do="reload">Refresh counts</button>
    <p>For review only. These totals do not change stock on hand.</p>
    ${(review.bottles||[]).slice().reverse().map(x=>`<details><summary>${esc(people.find(p=>p.id===x.staff)?.name||'Staff')} · ${esc(new Date(x.at).toLocaleString('en-IE'))} · ${x.lines.length} bottles · ${x.lines.reduce((a,l)=>a+l.qty,0)} ml</summary>${x.lines.map(l=>esc(l.name)+' · '+l.size+' ml · '+l.fill+'% · '+l.qty+' ml left').join('<br>')}</details>`).join('')||'<p>No bottle counts submitted.</p>'}
    <h3>Stock activity</h3>${[...review.receipts.map(x=>({...x,title:x.supplier})),...review.counts.map(x=>({...x,title:'Stocktake'}))].sort((a,b)=>b.at.localeCompare(a.at)).slice(0,20).map(x=>`<details><summary>${esc(x.title)} · ${esc(x.at.slice(0,10))}</summary>${x.lines.map(l=>esc(l.name)+' · '+l.qty+' '+esc(l.unit)).join('<br>')}</details>`).join('')||'<p>No deliveries or counts yet.</p>'}`;
    box.onclick=async e=>{
      const btn=e.target.closest('button');if(!btn)return;btn.disabled=true;const out=box.querySelector('#crew-result');
      try{
        if(btn.dataset.do==='announce'){
          const text=box.querySelector('#venue-message').value.trim(),course=box.querySelector('#venue-lesson').value
          if(!text)throw Error('Enter a message first.')
          if(!confirm('Send to the last shared roster for '+venue.name+'?'))return
          await request('/api/crew/announce',{venue:venue.id,id:crypto.randomUUID(),text,course})
          await refresh();box.querySelector('#crew-result').textContent='Announcement sent.';return
        }
        if(btn.dataset.do==='reload'){await refresh();return}
        if(btn.dataset.review){await request('/api/crew/decision',{venue:venue.id,id:btn.dataset.review,status:btn.textContent==='Approve'?'Approved':'Declined'});await refresh();return}
        if(btn.dataset.do==='publish'){await request('/api/crew/publish',{venue:venue.id,name:venue.name,week:sxDate(sh.week),people:staff(),items:stockCatalogue.map(s=>({id:s.id,name:s.name,unit:s.unit,base:s.quantity,area:ctLocation(s),category:ctCategory(s)}))});out.textContent='Week shared with staff.'}
        if(btn.dataset.do==='issue'){const r=await request('/api/crew/issue',{venue:venue.id,id:box.querySelector('select').value});out.textContent='Personal sign-in key (replaces any previous key): '+r.code}
      }catch(err){out.textContent=err.message}finally{btn.disabled=false}
    };
  }
  window.crewAdmin=async ()=>{
    openDialog('Staff mobile',storeCurrent().name,`<a class="btn" href="${personal}" target="_blank" rel="noopener">Open staff login</a><div id="crew-admin"></div>`,btn('Close','closeDialog()'));const box=fields();
    try{if((await request('/api/presenter/session')).staff){await refresh();return}
      box.innerHTML='<form><label class="field">Staff administration access code<input type="password" required autocomplete="off"></label><button class="btn">Unlock</button><p role="status"></p></form>';
      box.querySelector('form').onsubmit=async e=>{e.preventDefault();try{await request('/api/presenter/unlock',{code:box.querySelector('input').value});await refresh()}catch(err){box.querySelector('p').textContent=err.message}};
    }catch(err){box.textContent=err.message}
  };
  function decorate(root){
    if(!root.isConnected||typeof employees==='undefined'||typeof dcRosterPhotos==='undefined')return;
    if(root.closest?.('script,style,select,textarea,svg,[contenteditable=true],.dc-roster-person,.crew-name'))return;
    const names=new Map(employees.map((e,i)=>[e[0],dcRosterPhotos.get(teamProfiles[i]?.id)]));
    for(const name of [...drivers.map(x=>x[0]),...lgDrivers])if(!names.has(name))names.set(name,null);
    const pattern=new RegExp([...names.keys()].filter(Boolean).sort((a,b)=>b.length-a.length).map(n=>Array.from(n,c=>'\\u{'+c.codePointAt(0).toString(16)+'}').join('')).join('|'),'gu');
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),matches=[];
    while(walker.nextNode()){
      const node=walker.currentNode,p=node.parentElement;
      if(!p||p.closest('option,textarea,script,style,svg,.dc-roster-person,.crew-name,[contenteditable=true]'))continue;
      const found=[...node.textContent.matchAll(pattern)];
      if(found.length)matches.push([node,found]);
    }
    for(const [node,found] of matches){
      const fragment=document.createDocumentFragment(),value=node.textContent;let offset=0;
      for(const match of found){
        const name=match[0],photo=names.get(name),label=document.createElement('span');label.className='crew-name';
        const face=document.createElement('span');face.className='crew-face';face.ariaHidden='true';face.textContent=name.trim()[0];
        if(photo){const img=new Image();img.src='/demo/assets/roster/'+photo+'.webp';img.alt='';img.onerror=()=>img.remove();face.append(img)}
        label.append(face,document.createTextNode(name));fragment.append(value.slice(offset,match.index),label);offset=match.index+name.length;
      }
      const row=node.parentElement.closest('.row');const old=row?.querySelector(':scope > .avatar');if(old)old.hidden=true;
      fragment.append(value.slice(offset));node.replaceWith(fragment);
    }
    const bar=document.querySelector('.roster-week-tools');if(bar&&!bar.querySelector('.crew-launch'))bar.insertAdjacentHTML('beforeend','<button class="btn small crew-launch" onclick="crewAdmin()">Staff mobile</button>');
  }
  const pending=new Set();let waiting=false;
  function schedule(root){if(!root?.isConnected)return;pending.add(root);if(waiting)return;waiting=true;requestAnimationFrame(()=>{waiting=false;const batch=[...pending];pending.clear();for(const r of batch)if(!batch.some(o=>o!==r&&o.contains(r)))decorate(r)})}
  new MutationObserver(list=>{for(const r of list)for(const n of r.addedNodes)if(n.nodeType===1&&!n.matches('.crew-name,.crew-launch'))schedule(n);else if(n.nodeType===3)schedule(r.target)}).observe(document.body,{subtree:true,childList:true});
  schedule(document.body);
})();
