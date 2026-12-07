function rosterCostTable(i,paid){
  const rate=wxLoadedRate(i);
  return '<table class="roster-cost-table"><thead><tr><th>Type</th><th>Paid hours</th><th>Loaded rate</th><th>Total cost</th></tr></thead><tbody><tr><td>Standard</td><td>'+mxNum(paid)+' h</td><td>'+money(rate)+'/h</td><td><strong>'+money(paid*rate)+'</strong></td></tr></tbody></table>';
}
function rosterHideCost(){document.getElementById('roster-cost-tip')?.remove();}
function rosterCostPreview(button){
  rosterHideCost();
  const tip=document.createElement('div'),rect=button.getBoundingClientRect();
  tip.id='roster-cost-tip';tip.setAttribute('role','tooltip');
  tip.innerHTML=rosterCostTable(+button.dataset.staff,shHours(shWeek(),+button.dataset.staff,+button.dataset.day));
  document.body.append(tip);
  tip.style.left=Math.max(4,Math.min(rect.left,innerWidth-tip.offsetWidth-4))+'px';
  tip.style.top=(rect.top>=tip.offsetHeight+6?rect.top-tip.offsetHeight-4:rect.bottom+4)+'px';
}
document.addEventListener('scroll',rosterHideCost,true);
window.addEventListener('resize',rosterHideCost);
function rosterQuickEdit(button){
  rosterHideCost();
  document.querySelectorAll('.roster-quick-form').forEach(form=>form.remove());
  const i=+button.dataset.staff,d=+button.dataset.day,w=shWeek(),shift=w.shifts[i][d];
  const form=document.createElement('form');
  form.className='roster-quick-form';
  form.innerHTML='<label>Shift time<input aria-label="Shift time" placeholder="09:00-17:00" autocomplete="off"></label><div class="roster-quick-cost"></div><button class="btn small primary">Save</button> <button type="button" class="btn small">Cancel</button> <button type="button" class="textbtn">Full editor</button>';
  button.after(form);
  const input=form.querySelector('input'),buttons=form.querySelectorAll('button');
  input.value=shift==='Off'?'':shift;
  function cancel(){form.remove();button.focus();rosterHideCost();}
  buttons[1].onclick=cancel;
  buttons[2].onclick=()=>{form.remove();shEdit(i,d);};
  input.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel();}};
  const breakMinutes=w.breaks[i+'-'+d]||0;
  function parse(){
    const match=input.value.trim().match(/^(\d{1,2}):([0-5]\d)\s*[-–—]\s*(\d{1,2}):([0-5]\d)$/);
    if(!match||+match[1]>23||+match[3]>23)return null;
    const start=match[1].padStart(2,'0')+':'+match[2],end=match[3].padStart(2,'0')+':'+match[4];
    return start===end?null:{start,end,breakMinutes};
  }
  function update(){
    input.setCustomValidity('');
    const v=parse(),paid=v?hoursOf(v.start+'-'+v.end)-breakMinutes/60:0;
    form.querySelector('.roster-quick-cost').textContent=paid>0?mxNum(paid)+' paid h · '+money(wxLoadedRate(i))+'/h · '+money(paid*wxLoadedRate(i))+(v.end<v.start?' · Overnight':''):'';
  }
  input.oninput=update;update();
  form.onsubmit=e=>{
    e.preventDefault();
    const v=parse();
    if(!v){input.setCustomValidity('Enter a time range such as 09:00-17:00.');input.reportValidity();return;}
    if(sh.week===0)saveShift(i,d,v);else shSaveShift(i,d,false,v);
  };
  input.focus();input.select();
}
