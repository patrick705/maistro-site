let irReportId='',pdSelected='beef';
const irGroups=[['Financial','billing','Sales, costs & contribution'],['Staff','staff','Labour, time & productivity'],['Stock','stock','Consumption, variance & purchasing'],['Kitchen','kitchen','Speed, tickets & service'],['Drivers','driver','Delivery time & reliability'],['Menu','menu','Recipes, prices & margins'],['Growth','crm','Campaigns & customer returns']];
reportCatalog.push({id:'kitchen-channels',title:'Kitchen performance by channel',domain:'Kitchen',desc:'Ticket demand, preparation time and late tickets by order source.',sources:['Kitchen','POS','Direct online','Kiosk','Marketplaces','Voice'],metrics:['prep','orders']},{id:'delivery-channels',title:'Delivery performance by channel',domain:'Drivers',desc:'Delivery volume, on-time rate and journey time by order source.',sources:['Drivers','Direct online','Marketplaces'],metrics:['delivery','ontime']});
function irGroup(group){
  const domain=group==='Drivers'?'Logistics':group;
  reportState.library=domain;
  rOpenReport((reportCatalog.find(r=>domain==='All reports'||r.domain===domain)||reportCatalog[0]).id);
}
rOpenReport=function(id){
  if(!reportCatalog.some(r=>r.id===id))return;
  irReportId=id;tabState.reports='Report library';
  const index=document.querySelector('.ir-open-index');
  if(route!=='reports'||!index){navigate('reports');return;}
  const scroll=index.scrollTop, pageY=window.scrollY;
  render();
  document.querySelector('.ir-open-index').scrollTop=scroll;
  window.scrollTo({top:pageY,behavior:'instant'});
};
function irContent(id){
 if(['menu-costs','replenishment','roster-cost','campaign-results'].includes(id)){const rows=oxReportRows(id);return rTable(rows[0],rows.slice(1).map(row=>row.map(esc)));}
 if(['kitchen-channels','delivery-channels'].includes(id)){
 const delivery=id==='delivery-channels';
 return rTable(delivery?['Channel','Delivered','On time','Average pickup to door']:['Channel','Tickets','Average preparation','Over 15 minutes'],channelDefs.map(([name])=>{
 const rows=rRows().filter(r=>r.channel===name),sum=k=>rows.reduce((s,r)=>s+r[k],0),n=sum(delivery?'delivery':'orders');if(!n)return null;
 return delivery?[name,n,(sum('onTime')/n*100).toFixed(1)+'%',(sum('deliveryMinutes')/n).toFixed(1)+' min']:[name,n,(sum('prepMinutes')/n).toFixed(1)+' min',sum('lateKitchen')];}).filter(Boolean));
 }
 return rReportContent(id);
}
function irExport(){const tables=document.querySelectorAll('#ir-report-table table');if(!tables.length)return;const rows=[...tables].flatMap(table=>[...[...table.rows].map(row=>[...row.cells].map(c=>c.textContent.trim())),[]]);mxCsv('maistro-'+irReportId+'.csv',rows);}
function irDetail(){const r=reportCatalog.find(r=>r.id===irReportId);if(!r){irReportId='';return irLibrary();}return datedReportDetail(r);}
function irLibrary(){const group=reportState.library||'All reports',groups=group==='All reports'?irGroups:irGroups.filter(g=>g[0]===group);return `<div class="ir-directory"><aside class="ir-sections"><span>REPORT SECTIONS</span><button class="${group==='All reports'?'active':''}" onclick="irGroup('All reports')">${icon('list')}All reports <small>${reportCatalog.length}</small></button>${irGroups.map(([g,i])=>`<button class="${group===g?'active':''}" onclick="irGroup('${g}')">${icon(i)}${g}<small>${reportCatalog.filter(r=>r.domain===g).length}</small></button>`).join('')}</aside><div class="ir-sections-content">${groups.map(([g,i,desc])=>`<section class="ir-section"><header>${icon(i)}<div><h2>${g}</h2><p>${desc}</p></div><small>${reportCatalog.filter(r=>r.domain===g).length} reports</small></header>${reportCatalog.filter(r=>r.domain===g).map(r=>`<button class="ir-report-link" onclick="rOpenReport('${r.id}')"><div><h3>${r.title}</h3><p>${r.desc}</p><small>${r.sources.join(' · ')}</small></div><span>Open report</span></button>`).join('')}</section>`).join('')}</div></div>`;}
rLibrary=irLibrary;
reportsPage=function(){let t=tabState.reports||'Report library';if(t==='Ask Maistro'||t==='Outlook')t=tabState.reports='Report library';if(t==='Report library'){if(!irReportId)irReportId=(reportCatalog.find(r=>r.domain===reportState.library)||reportCatalog[0]).id;return irOpenWorkspace();}return `<section class="ir-page">${head(t==='Report library'?'Reports':'Intel',t==='Report library'?'Every part of your business. A report behind every number.':'Your performance, with the evidence behind it.',t==='Dashboards'?btn('Build a dashboard','rBuildDialog()','primary','plus'):'')}<div class="ir-tabs">${[['Dashboards','Dashboards'],['Report library','Reports'],['Data sources','Sources'],['Metric definitions','Definitions']].map(([key,label])=>`<button class="${t===key?'active':''}" onclick="irReportId='';tabState.reports='${key}';render();sidebar()">${label}</button>`).join('')}</div>${t==='Report library'?irLibrary():t==='Dashboards'?rFilters()+rDashboard().replace(/<div class="card ai-panel pad">[\s\S]*?<\/small><\/div>/,''):t==='Data sources'?rSourcePage():rDefinitions()}</section>`;};
function irOpenWorkspace(){
 const groups=irGroups.filter(([name])=>name!=='Group reporting'||isHeadOffice());
 const available=reportCatalog.filter(r=>groups.some(([name])=>name===r.domain));
 const selected=available.find(r=>r.id===irReportId)||available[0];irReportId=selected.id;return `<section class="ir-page"><div class="ir-tabs"><button onclick="tabState.reports='Dashboards';navigate('reports')">Dashboards</button><button class="active" aria-current="page">Reports</button><button onclick="tabState.reports='Data sources';navigate('reports')">Sources</button></div><div class="ir-open-mobile"><label for="ir-section-select">Section</label><select id="ir-section-select" onchange="irGroup(this.value)">${groups.map(([g])=>`<option ${g===selected.domain?'selected':''}>${g}</option>`).join('')}</select><label for="ir-report-select">Report</label><select id="ir-report-select" onchange="rOpenReport(this.value)">${reportCatalog.filter(r=>r.domain===selected.domain).map(r=>`<option value="${r.id}" ${r.id===selected.id?'selected':''}>${r.title}</option>`).join('')}</select></div><div class="ir-open-workspace"><nav class="ir-open-index" aria-label="Reports by section">${groups.map(([g,i])=>`<section><button class="ir-index-group" onclick="irGroup('${g}')">${icon(i)}${g}</button>${reportCatalog.filter(r=>r.domain===g).map(r=>`<button class="ir-index-report ${r.id===selected.id?'active':''}" ${r.id===selected.id?'aria-current="page"':''} onclick="rOpenReport('${r.id}')">${r.title}</button>`).join('')}</section>`).join('')}</nav><div class="ir-open-data">${irDetail()}</div></div></section>`;}
const irPreviousSection=intelligenceSection;
intelligenceSection=function(type){if(type==='ask'){tabState.reports='Report library';irReportId='';return reportsPage();}if(type==='sources')return irPreviousSection(type);reportState.library=type;tabState.reports='Report library';irReportId='';return reportsPage();};
const pdPrevious=decisionsPage;
decisionsPage=function(){pdPrevious();const visible=decisionPlans.filter(d=>decisionFilter==='All'||decisionState(d.id)===decisionFilter),done=decisionPlans.filter(d=>decisionState(d.id)!=='Needs review').length;
return `<section class="plan-flow">${head('Plans & decisions','',btn('Explore forecasts',"navigate('forecasts')",'','trend'))}<header class="pf-intro"><p>${decisionPending().length} recommendations ready for review</p><strong class="pf-reviewed">${done} of ${decisionPlans.length} reviewed</strong></header><nav class="pf-filters" aria-label="Decision status">${['All','Needs review','Approved','Draft created','Deferred'].map(t=>`<button aria-pressed="${decisionFilter===t}" class="${decisionFilter===t?'selected':''}" onclick="decisionFilter='${t}';render()">${t}<small>${t==='All'?decisionPlans.length:decisionPlans.filter(d=>decisionState(d.id)===t).length}</small></button>`).join('')}</nav><div class="pf-stream">${visible.map((d,i)=>`<article class="pf-move"><div class="pf-step"><span>${String(i+1).padStart(2,'0')}</span></div><div class="pf-story"><div class="pf-meta"><span>${icon(d.icon)} ${d.area}</span><small>${d.urgency}</small></div><h3>${d.title}</h3><p>${d.recommendation}</p><div class="pf-facts">${d.facts.slice(0,3).map(([label,value])=>`<div><b>${esc(value)}</b><small>${esc(label)}</small></div>`).join('')}</div><details><summary>Why Maistro suggests this</summary><p>${d.reason}</p><p>${d.impactDetail}</p><small>Sources: ${d.sources.join(' · ')} · ${d.confidence}</small></details></div><div class="pf-action"><div class="pf-art">${d.id==='beef'||d.id==='pricing'?'<img src="assets/live-burger.png" alt="Menu product illustration">':icon(d.icon)}</div><small>EXPECTED IMPACT</small><h4>${d.impact}</h4>${btn(decisionState(d.id)==='Draft created'?'View draft':'Review decision',`reviewDecision('${d.id}')`,'primary','arrow')}<span>${decisionState(d.id)}</span></div></article>`).join('')||'<div class="pf-empty"><h3>Nothing waiting here.</h3><p>Choose another status to see the rest of your plan.</p></div>'}</div><footer class="pf-footer"><span>${icon('shield')} Your call, every step of the way.</span><p>Review → approve → prepare a draft. Recommendations; nothing is sent or published automatically.</p></footer></section>`;
};
sidebar();topbar();render();

async function reportExpand(button){
  const closing=document.body.classList.contains('report-expanded');
  document.body.classList.toggle('report-expanded',!closing);
  if(closing && document.fullscreenElement) await document.exitFullscreen();
  if(!closing && document.documentElement.requestFullscreen && !document.fullscreenElement){
    try{ await document.documentElement.requestFullscreen(); }catch{}
  }
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.body.classList.remove('report-expanded');});
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('report-expanded');});
