const storeWorkforce = (() => {
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  let durationUnit = 'Hours';
  let department = '';
  const hours = value => Number(value.toFixed(2)) + ' h';
  const date = day => sxDate(sh.week + day);
  const scope = () => 'maistro-coverage-v1-' + storeCurrent().id;
  const initialRules = [
    {days:[4,5], job:'Chef', start:'17:00', end:'21:00', min:1, max:2},
    {days:[4,5], job:'Driver', start:'17:00', end:'21:00', min:1, max:3}
  ];
  function rules() {
    const saved = localStorage.getItem(scope());
    return saved ? JSON.parse(saved) : structuredClone(initialRules);
  }
  function save(list) {
    try { localStorage.setItem(scope(), JSON.stringify(list)); }
    catch { toast('Could not save coverage in this browser.'); return; }
    closeDialog(); render();
  }
  function edit(index) {
    const rule = rules()[index] || {days:[0],job:'',start:'09:00',end:'17:00',min:1,max:2};
    const jobs = [...new Set(dc.departments.flatMap(d=>d.jobs).concat(rule.job || []).filter(Boolean))];
    const fields = '<fieldset><legend>Weekdays</legend>'+days.map((day,d)=>`<label><input type="checkbox" class="wf-day" value="${d}" ${rule.days.includes(d)?'checked':''}> ${day}</label>`).join(' ')+'</fieldset>'+
      '<label class="field">Occupation<select id="wf-job">'+jobs.map(j=>`<option ${rule.job===j?'selected':''}>${esc(j)}</option>`).join('')+'</select></label>'+
      '<div class="formgrid">'+mxInput('wf-start','Start',rule.start,'time')+mxInput('wf-end','End',rule.end,'time')+
      mxInput('wf-min','Minimum staff',rule.min,'number','min="0" step="1"')+mxInput('wf-max','Maximum staff',rule.max,'number','min="1" step="1"')+'</div>';
    openDialog(index<0?'Add coverage requirement':'Edit coverage requirement',storeCurrent().name,fields,
      (index<0?'':btn('Remove',`storeWorkforce.remove(${index})`))+btn('Cancel','closeDialog()')+btn('Save requirement',`storeWorkforce.submit(${index})`,'primary'));
  }
  function submit(index) {
    const get=id=>document.getElementById('wf-'+id).value;
    const rule={days:[...document.querySelectorAll('.wf-day:checked')].map(e=>Number(e.value)),job:get('job'),start:get('start'),end:get('end'),min:Number(get('min')),max:Number(get('max'))};
    if(!rule.days.length||!rule.job||!rule.start||!rule.end||rule.start===rule.end||!get('min')||!get('max')||!Number.isInteger(rule.min)||!Number.isInteger(rule.max)||rule.min<0||rule.max<Math.max(1,rule.min)){
      toast('Choose weekdays, a time range and valid staffing limits.');return;
    }
    const list=rules();list[index<0?list.length:index]=rule;save(list);
  }
  function remove(index){const list=rules();list.splice(index,1);save(list);}
  function shiftAt(i,offset){
    const week=shMonday(offset),d=offset-week;
    return (week===0?shifts:sh.weeks[week]?.shifts)?.[i]?.[d];
  }
  function cover(rule,d){
    const offset=sh.week+d,target=wxSpan(rule.start+'-'+rule.end,offset),events=new Map([[target.start,0],[target.end,0]]);
    const add=(time,delta)=>events.set(time,(events.get(time)||0)+delta);
    teamProfiles.forEach((p,i)=>{
      if(p.jobTitle!==rule.job||p.status==='Paused')return;
      for(let day=offset-1;day<=offset+1;day++){
        if(shLeave(i,day))continue;
        const s=wxSpan(shiftAt(i,day),day);if(!s)continue;
        const a=Math.max(s.start,target.start),b=Math.min(s.end,target.end);
        if(a<b){add(a,1);add(b,-1);}
      }
    });
    let count=0,low=Infinity,high=0;
    for(const t of [...events.keys()].sort((a,b)=>a-b)){
      if(t===target.end)break;count+=events.get(t);low=Math.min(low,count);high=Math.max(high,count);
    }
    return (low===high?low:low+'–'+high)+' scheduled · '+[low<rule.min?'Under minimum':'',high>rule.max?'Over maximum':''].filter(Boolean).join(' / ').replace(/^$/,'Covered');
  }
  function coverage(){
    const list=rules();
    const rows=list.flatMap((rule,index)=>rule.days.map(d=>[days[d],esc(rule.job),rule.start+'–'+rule.end,rule.min+'–'+rule.max,cover(rule,d),btn('Edit',`storeWorkforce.edit(${index})`,'small')]));
    return head('Coverage',storeCurrent().name,btn('Add requirement','storeWorkforce.edit(-1)','primary'))+shNav()+
      (rows.length?rTable(['Day','Occupation','Time','Staff required','Roster coverage',''],rows):'<p>No coverage requirements for this store.</p>');
  }
  function dayRecord(i,d){
    const records=mx.attendance.filter(r=>r.staff===i&&r.date===date(d));
    const shift=shiftAt(i,sh.week+d);
    const scheduled=shift?Math.max(0,hoursOf(shift)-((sh.week===0?wx.breaks:sh.weeks[sh.week]?.breaks)?.[i+'-'+d]||0)/60):0;
    const planned=scheduled || (!shift||sh.week<0&&shift==='Off'?Math.max(0,...records.map(r=>r.planned||0)):0);
    const worked=records.reduce((n,r)=>n+wxAttendanceHours(r),0);
    const lastCapture=mx.attendance.reduce((last,r)=>r.date>last?r.date:last,'');
    const status=records.some(r=>!r.start||!r.end)?'Incomplete clock pair':shLeave(i,sh.week+d)&&!worked?'Approved leave':!records.length&&planned?(date(d)<lastCapture?'Missed shift':'Scheduled'):records.length&&!planned?'Unscheduled':null;
    return {planned,worked,status,records,shift};
  }
  function detail(i,d){
    const v=dayRecord(i,d);
    const table=v.records.length?rTable(['Clock in','Clock out','Break','Review'],v.records.map(r=>[esc(r.start||'Missing'),esc(r.end||'Missing'),r.break+' min',btn('Review',`wxAttendanceDialog(${mx.attendance.indexOf(r)})`,'small')])):'<p>No clock events recorded.</p>';
    openDialog(esc(employees[i][0]),shDate(date(d)),`<p>Scheduled ${hours(v.planned)} · Worked ${hours(v.worked)} · Difference ${hours(v.worked-v.planned)}</p>`+table,btn('Close','closeDialog()'));
  }
  function matrix(name){
    const duration=name==='Duration Report';
    const format=(h,i)=>duration&&durationUnit==='Money'?money(h*wxLoadedRate(i)):hours(h);
    const options=dc.departments.map(dep=>`<option value="${esc(dep.id)}" ${dep.id===department?'selected':''}>${esc(dep.name)}</option>`).join('');
    const filter='<label>Department <select onchange="storeWorkforce.filter(this.value)"><option value="">All departments</option>'+options+'</select></label>';
    const controls=duration?['Hours','Money'].map(u=>`<button class="btn small ${durationUnit===u?'primary':''}" aria-pressed="${durationUnit===u}" onclick="storeWorkforce.unit('${u}')">${u}</button>`).join(''):'';
    const rows=teamProfiles.flatMap((p,i)=>{
      if(department&&p.department!==department)return [];
      let planned=0,worked=0;
      const cells=days.map((_,d)=>{
        const v=dayRecord(i,d);planned+=v.planned;worked+=v.worked;
        if(!v.planned&&!v.records.length&&!v.status)return '—';
        const label=duration?format(v.worked,i):format(v.planned,i)+' / '+format(v.worked,i);
        return `<button class="btn small" onclick="storeWorkforce.detail(${i},${d})">${label}</button>`+(v.status?'<small style="display:block">'+v.status+'</small>':'');
      });
      return [[esc(employees[i][0]),...cells,duration?format(worked,i):hours(planned)+' / '+hours(worked),...(duration?[]:[hours(worked-planned)])]];
    });
    const extra=name==='Attendance'?btn('Review timesheets',"mxGo('staff','Timesheets')",'small'):'';
    return head(name,duration?(durationUnit==='Money'?'Worked hours × loaded hourly rate':'Worked hours after unpaid breaks'):'Scheduled / worked hours',extra)+shNav()+
      '<div class="actions">'+filter+controls+'</div>'+rTable(['Employee',...days.map((d,i)=>d+' '+date(i).slice(8)),'Week total',...(duration?[]:['Difference'])],rows);
  }
  return {coverage,matrix,edit,remove,submit,detail,filter(value){department=value;render();},unit(value){durationUnit=value;render();}};
})();
