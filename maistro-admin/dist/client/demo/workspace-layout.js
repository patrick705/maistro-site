const rosterLayout={day:0,mode:matchMedia('(max-width:760px)').matches?'day':'week'};
function rosterSetMode(mode){rosterLayout.mode=mode;render();}
function rosterSetDay(day){rosterLayout.day=Number(day);render();}
function rosterExpandLabel(){return maistroScreen.active?'Restore roster':'Expand roster';}
const previousWorkforcePage=staffPage;
staffPage=function(){
  if(mx.staff!=='Schedule')return previousWorkforcePage();
  const day=rosterLayout.day,showDay=rosterLayout.mode==='day';
  const actions=btn('Add staff','teamMemberDialog()','','plus')+(sh.week>=0?btn('Publish selected week','shPublish()','primary','check'):'');
  const controls='<div class="roster-controls"><div role="group" aria-label="Schedule view">'+['week','day'].map(mode=>'<button aria-pressed="'+(rosterLayout.mode===mode)+'" onclick="rosterSetMode(\''+mode+'\')">'+(mode==='day'?'Day':'Week')+'</button>').join('')+'</div>'+(showDay?'<select aria-label="Schedule day" onchange="rosterSetDay(this.value)">'+outlookDays.map((d,i)=>'<option value="'+i+'" '+(day===i?'selected':'')+'>'+d.day+' · '+sxDay(sh.week+i)+'</option>').join('')+'</select>':'')+'<details><summary>Team filters</summary>'+dcFilters()+'</details></div>';
  const content=document.createElement('template');content.innerHTML=dcSchedule();
  const summary=content.content.querySelector('.mx-kpis');if(summary)content.content.append(summary);
  const grid=content.content.querySelector('table');
  for(const button of grid.querySelectorAll('button.shift[data-staff]')){
    const i=Number(button.dataset.staff),d=Number(button.dataset.day);
    if(sh.week>=0&&!shLeave(i,sh.week+d))button.setAttribute('onclick','rosterQuickEdit(this)');
    if(!button.classList.contains('off')&&!button.classList.contains('holiday')){
      button.setAttribute('onpointerenter','rosterCostPreview(this)');
      button.setAttribute('onfocus','rosterCostPreview(this)');
      button.setAttribute('onpointerleave','rosterHideCost()');
      button.setAttribute('onblur','rosterHideCost()');
    }
  }
  if(showDay){
    for(const row of grid.rows){
      if(row.cells.length===1){row.cells[0].colSpan=2;continue;}
      for(let index=row.cells.length-1;index>=1;index--)if(index!==day+1)row.deleteCell(index);
    }
  }
  return head('Roster','',actions)+'<section class="workforce-roster '+(showDay?'day-view':'week-view')+'">'+'<div class="roster-week-tools">'+shNav()+'<button type="button" class="btn small roster-expand" aria-pressed="'+maistroScreen.active+'" onclick="maistroToggleScreen()">'+rosterExpandLabel()+'</button></div>'+controls+content.innerHTML+'</section>';
};
const originalScreenSync=maistroScreenSync;
maistroScreenSync=function(){
  originalScreenSync();
  const rosterButton=document.querySelector('.roster-expand');
  if(rosterButton){
    rosterButton.textContent=rosterExpandLabel();
    rosterButton.setAttribute('aria-pressed',String(maistroScreen.active));
  }
  document.body.classList.toggle('finance-nav-closed',maistroScreen.active);
  document.querySelectorAll('.report-width-control').forEach(button=>{
    button.setAttribute('aria-pressed',String(maistroScreen.active));button.textContent=maistroScreen.active?'Show menus':'Expand view';
  });
  document.querySelectorAll('[onclick="financeToggle(this)"]').forEach(button=>button.setAttribute('aria-expanded',String(!maistroScreen.active)));
  document.querySelectorAll('.report-expand').forEach(button=>{
    button.setAttribute('aria-pressed',String(maistroScreen.active));
    button.textContent=maistroScreen.active?'Restore view':'Expand report';
  });
  try{sessionStorage.setItem('workspace-expanded',String(maistroScreen.active));sessionStorage.setItem('finance-menu',maistroScreen.active?'closed':'open');}catch{}
};
reportWidth=maistroToggleScreen;
reportExpand=maistroToggleScreen;
financeToggle=maistroToggleScreen;
try{maistroScreen.active=sessionStorage.getItem('workspace-expanded')==='true'||sessionStorage.getItem('finance-menu')==='closed';}catch{}
const scopeBar=document.querySelector('.hq-scope');
if(scopeBar){
  scopeBar.querySelector('label').insertAdjacentHTML('beforebegin',maistroScreenButton());
  const workspaceHeader=document.createElement('div');
  workspaceHeader.className='workspace-header';
  scopeBar.before(workspaceHeader);
  workspaceHeader.append(scopeBar,document.getElementById('topbar'));
}
maistroScreenSync();
render();
