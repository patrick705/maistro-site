const venueTiming = (() => {
  const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const modes=['Quiet','Moderate','Busy','Extreme'];
  const services=['Collection','Delivery','Order YOYO','Takeaway','Staff'];
  const departments=['Meals','Gluten Free Meals','Family Meals','Gluten Free Family Meals','Single Items','Gluten Free Single Items','Takeaway Sides'];
  const colors=['#3486bc','#d4547a','#179b79','#7369bf','#a064ae'];
  let venue, screen, data, key, filter=[], zoom=false, twelve=false, draft;
  const week=(make)=>days.map((_,i)=>make(i));
  function initial() {
    return {active:[0,0],minutes:[15,20,25,50].map(v=>[v,v,v]),occasions:[],
      external:services.map((_,i)=>week(()=>[[690,i<3?1290:1320]])),
      internal:[week(()=>[[690,1320]])],
      departments:departments.map(()=>week(()=>[[0,1439]]))};
  }
  const action=(label,js,style='')=>btn(label,'venueTiming.'+js,style);
  const time=v=>String(Math.floor(v/60)%24).padStart(2,'0')+':'+String(v%60).padStart(2,'0');
  const clock=v=>twelve?(Math.floor(v/60)%12||12)+':'+String(v%60).padStart(2,'0')+(v%1440<720?'am':'pm'):time(v);
  const number=v=>v===''?NaN:Number(v.slice(0,2))*60+Number(v.slice(3));
  const options=(names,selected)=>names.map((n,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+esc(n)+'</option>').join('');
  function save(next) {
    try { sessionStorage.setItem(key,JSON.stringify(next)); }
    catch {toast('Could not save these settings in this tab.');return false;}
    data=next;return true;
  }
  function commit(next) {if(save(next)){if($('#dialog').open)closeDialog();render();toast('Saved');}}
  function page(name,id) {
    if(venue!==id) {
      venue=id;key='maistro-venue-timing-v1/'+id;
      try {data=JSON.parse(sessionStorage.getItem(key))||initial();}catch{data=initial();}
    }
    if(screen!==name){filter=[];zoom=false;screen=name;}
    const body=name==='Workload Modes'?workload():name==='Special Occasions'?occasions():name==='Department Schedule'?matrix():timeline();
    return '<section class="vt">'+body+'</section>';
  }
  function workload() {
    const fields=['Venue workload mode','Venue delivery workload mode'].map((n,i)=>'<label class="field">'+n+'<select id="vt-mode-'+i+'">'+options(modes,data.active[i])+'</select></label>').join('');
    const cols=['Preparation time','Delivery duration','Internal cooking time'];
    return '<div class="vt-tools">'+fields+action('Save','saveModes()','primary')+'</div>'+rTable(['Workload mode',...cols.map(n=>n+' (minutes)')],modes.map((n,i)=>[n,...cols.map((c,j)=>'<input class="vt-num" aria-label="'+n+' '+c+'" type="number" min="0" step="1" required id="vt-min-'+i+'-'+j+'" value="'+data.minutes[i][j]+'">')]));
  }
  function saveModes() {
    const next=structuredClone(data);
    for(let i=0;i<4;i++) for(let j=0;j<3;j++){
      const el=$('#vt-min-'+i+'-'+j);
      if(!el.reportValidity())return;
      next.minutes[i][j]=el.valueAsNumber;
    }
    next.active=[0,1].map(i=>Number($('#vt-mode-'+i).value));commit(next);
  }
  function occasions() {
    return '<div class="vt-tools">'+action('Create Special Occasion','occasion(-1)','primary')+'</div>'+rTable(['Description','Date','Sales impact',''],data.occasions.length?data.occasions.map((o,i)=>[esc(o.name),esc(o.date),esc(o.impact)+'%',action('Edit','occasion('+i+')','small')]):[['No special occasions','','','']]);
  }
  function occasion(i) {
    const o=data.occasions[i]||{name:'',date:'',impact:0};
    openDialog(i<0?'New special occasion':'Edit special occasion','',
      mxInput('vt-desc','Description',o.name,'text','required maxlength="100"')+mxInput('vt-date','Date',o.date,'date','required')+mxInput('vt-impact','Percentage sales impact',o.impact,'number','required step="any"'),
      btn('Cancel','closeDialog()')+action('Save','saveOccasion('+i+')','primary'));
  }
  function saveOccasion(i) {
    const inputs=['#vt-desc','#vt-date','#vt-impact'].map(s=>$(s));
    if(inputs.some(el=>!el.reportValidity())||!inputs[0].value.trim())return;
    const next=structuredClone(data);next.occasions[i<0?next.occasions.length:i]={name:inputs[0].value.trim(),date:inputs[1].value,impact:inputs[2].valueAsNumber};commit(next);
  }
  const kind=()=>screen==='Department Schedule'?'departments':screen==='Internal Schedule'?'internal':'external';
  const labels=()=>kind()==='departments'?departments:kind()==='internal'?['Staff']:services;
  const intervals=(s,d)=>data[kind()][s][d];
  function visibility(i){return !filter.length||filter.includes(i);}
  function toggle(i){if(i<0)filter=[];else if(filter.includes(i))filter=filter.filter(x=>x!==i);else filter.push(i);render();}
  function matrix() {
    return '<div class="vt-tools"><label class="field">Department<select onchange="venueTiming.department(this.value)"><option value="-1">All</option>'+options(departments,filter[0])+'</select></label></div>'+rTable(['Department',...days.map(d=>d.slice(0,3))],departments.flatMap((n,s)=>visibility(s)?[[n,...days.map((_,d)=>intervals(s,d).map(([a,b],i)=>action(time(a)+'–'+time(b),'edit('+[s,d,i]+')','small')).join(' ')+action('+','edit('+[s,d,-1]+')','small'))]]:[]));
  }
  function domain() {
    if(!zoom)return [0,1440];
    const all=data[kind()].filter((_,s)=>visibility(s)).flat(2);
    return all.length?[Math.floor(Math.min(...all.map(r=>r[0]))/60)*60,Math.min(1440,Math.ceil(Math.max(...all.map(r=>r[1]))/60)*60)]:[0,1440];
  }
  function timeline() {
    const ext=kind()==='external', names=labels(),[lo,hi]=domain();
    const tools=(ext?action('All','toggle(-1)',filter.length?'small':'small primary')+names.map((n,i)=>action(n,'toggle('+i+')',filter.includes(i)?'small primary':'small')).join(''):'')+
      action(zoom?'Full day':'Zoom','zoom()','small')+action(twelve?'12h':'24h','clock()','small')+action('Add hours','edit('+[filter[0]||0,0,-1]+')','primary');
    const rows=days.flatMap((day,d)=>names.flatMap((n,s)=>visibility(s)?[[day,n,'<div class="vt-track">'+intervals(s,d).map(([a,b],i)=>'<button type="button" class="vt-block" data-s="'+s+'" data-d="'+d+'" data-i="'+i+'" style="left:'+((a-lo)*100/(hi-lo))+'%;width:'+((b-a)*100/(hi-lo))+'%;--vt-color:'+colors[s%5]+'" aria-label="'+day+' '+n+' '+clock(a)+' to '+clock(b)+'">'+clock(a)+'–'+clock(b)+'</button>').join('')+'</div>',action('+','edit('+[s,d,-1]+')','small')]]:[]));
    return '<div class="vt-tools">'+tools+'</div><div class="vt-calendar">'+rTable(['Day',ext?'Service':'Team','<div class="vt-axis">'+[0,.25,.5,.75,1].map(t=>'<span>'+clock(Math.round(lo+(hi-lo)*t))+'</span>').join('')+'</div>',''],rows)+'</div>';
  }
  function edit(s,d,i) {
    const range=intervals(s,d)[i]||[540,1020];draft={s,d,i};
    const repeat=i<0&&kind()!=='departments';
    const chooseService=kind()==='external'&&i<0;
    openDialog(i<0?'Add hours':'Edit time interval',labels()[s]+' · '+days[d],
      (chooseService?'<label class="field">Service<select id="vt-service">'+options(labels(),s)+'</select></label>':'')+
      (repeat?'<fieldset><legend>Days</legend>'+days.map((n,j)=>'<label><input type="checkbox" data-vt-day="'+j+'" '+(j===d?'checked':'')+'>'+n.slice(0,3)+'</label>').join(' ')+'<div>'+['Mon–Fri','Weekend','Every day'].map((label,j)=>action(label,'preset('+j+')','small')).join(' ')+'</div></fieldset>':'')+
      mxInput('vt-start','Opens',time(range[0]),'time','required')+mxInput('vt-end','Closes',time(range[1]),'time','required')+action('Open all day','allDay()','small'),
      (i>=0?action('Remove interval','remove()','small'):'')+btn('Cancel','closeDialog()')+action('Save','saveHours()','primary'));
  }
  function put(next,s,d,i,a,b) {
    const list=next[kind()][s][d];
    if(list.some(([x,y],j)=>i!==j&&x<b&&a<y))return false;
    list[i<0?list.length:i]=[a,b];list.sort((x,y)=>x[0]-y[0]);return true;
  }
  function saveHours() {
    const a=number($('#vt-start').value),raw=number($('#vt-end').value),b=raw===0?1440:raw;
    if(!(b>a))return toast('Enter opening and closing times in order.');
    const selected=document.querySelector('[data-vt-day]')?[...document.querySelectorAll('[data-vt-day]:checked')].map(e=>Number(e.dataset.vtDay)):[draft.d];
    if(!selected.length)return toast('Choose at least one day.');
    const next=structuredClone(data),s=Number($('#vt-service')?.value??draft.s);
    if(selected.some(d=>!put(next,s,d,draft.i,a,b)))return toast('These hours overlap an existing interval.');
    commit(next);
  }
  function remove(){const next=structuredClone(data);next[kind()][draft.s][draft.d].splice(draft.i,1);commit(next);}
  document.addEventListener('click',e=>{const el=e.target.closest?.('.vt-block');if(el)edit(...['s','d','i'].map(k=>Number(el.dataset[k])));});
  document.addEventListener('pointerdown',e=>{
    const el=e.target.closest?.('.vt-block');if(!el||e.button!==0)return;
    const {s,d,i}=el.dataset,[a,b]=intervals(s,d)[i], track=el.parentElement.getBoundingClientRect(),rect=el.getBoundingClientRect(),start=e.clientX;
    const [lo,hi]=domain(), edge=start-rect.left<8?'start':rect.right-start<8?'end':'move';
    let left=a,right=b,moved=false;
    el.setPointerCapture(e.pointerId);
    function move(ev){
      if(Math.abs(ev.clientX-start)<5&&!moved)return;
      moved=true;const delta=Math.round((ev.clientX-start)/track.width*(hi-lo)/5)*5;
      if(edge==='start')left=Math.min(b-5,Math.max(lo,a+delta));
      else if(edge==='end')right=Math.max(a+5,Math.min(hi,b+delta));
      else {left=Math.min(hi-(b-a),Math.max(lo,a+delta));right=left+b-a;}
      el.style.left=(left-lo)*100/(hi-lo)+'%';el.style.width=(right-left)*100/(hi-lo)+'%';el.textContent=clock(left)+'–'+clock(right);
    }
    function end(ev){
      el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',end);el.removeEventListener('pointercancel',end);
      if(!moved)return;
      el.addEventListener('click',ev=>ev.stopPropagation(),{once:true});
      const next=structuredClone(data);
      if(ev.type!=='pointercancel'){
        if(put(next,+s,+d,+i,left,right))save(next);else toast('Hours overlap an existing interval.');
      }
      render();
    }
    el.addEventListener('pointermove',move);el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  });
  return {page,saveModes,occasion,saveOccasion,toggle,edit,saveHours,remove,zoom(){zoom=!zoom;render();},clock(){twelve=!twelve;render();},
    preset(n){document.querySelectorAll('[data-vt-day]').forEach(el=>{const day=Number(el.dataset.vtDay);el.checked=n===2||(n===0?day<5:day>=5);});},
    department(v){filter=+v<0?[]:[+v];render();},allDay(){$('#vt-start').value='00:00';$('#vt-end').value='00:00';}};
})();
