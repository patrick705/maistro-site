/* Expanded Maistro workspace. Records and changes live in this session only. */
const mx = {
  menu: 'Dashboard', stock: 'Overview', staff: 'Overview', menuSearch: '', category: '',
  stockSearch: '', stockType: 'All items', stockMode: 'closing', stockHorizon: '7 days',
  priceContext: {service:'Collection', level:'Standard', date:'2026-10-05'},
  categories: [...new Set(products.map(p=>p.category))],
  groups: [], bundles: [], ledger: [], orders: [], counts: [], batches: [],
  campaigns: [], segments: [], attendance: [], settings: {}, tools: {},
  nextId: 1
};
const mxId = prefix => prefix+'-'+(mx.nextId++);
const mxNum = n => new Intl.NumberFormat('en-IE',{maximumFractionDigits:2}).format(n);
const mxSum = (a,fn=x=>x) => a.reduce((s,x,i)=>s+fn(x,i),0);
const mxClone = poClone;
function mxAudit(text){state.audit.unshift(['Just now',text,'Workspace owner']);}
function mxTabs(key,values){return `<div class="mx-tabs" role="group" aria-label="Section views">${values.map(v=>`<button class="${mx[key]===v?'selected':''}" aria-pressed="${mx[key]===v}" onclick="mx['${key}']='${v}';render();sidebar()">${v}</button>`).join('')}</div>`;}
function mxGo(page,tab){if(tab){mx[page]=tab;tabState[page]=tab;}navigate(page);}
function mxKpis(items){return `<div class="mx-kpis">${items.map(([label,value,note])=>`<div><span>${label}</span><strong>${value}</strong><small>${note}</small></div>`).join('')}</div>`;}
function mxEmpty(title,copy){return `<div class="mx-empty"><h3>${title}</h3><p>${copy}</p></div>`;}
function mxInput(id,label,value,type='text',extra=''){return `<label class="field"><span>${label}</span><input id="${id}" type="${type}" value="${esc(value??'')}" ${extra}></label>`;}
function mxSelect(id,label,values,current,extra=''){return `<label class="field"><span>${label}</span><select id="${id}" ${extra}>${values.map(v=>{let [value,name]=Array.isArray(v)?v:[v,v];return `<option value="${esc(value)}" ${String(value)===String(current)?'selected':''}>${esc(name)}</option>`;}).join('')}</select></label>`;}
function mxCsv(name,rows){const safe=v=>{let s=String(v??'');if(/^[=+@\-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};const blob=new Blob(['\ufeff'+rows.map(r=>r.map(safe).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function mxNotes(text){return `<div class="mx-footnote">${icon('shield')}<span>${text}</span></div>`;}
function mxAction(title,copy,label,action){return `<div class="mx-action"><span class="mx-action-icon">${icon('ai')}</span><div><b>${title}</b><p>${copy}</p></div>${btn(label,action,'small')}</div>`;}
function stockNavigation(children='',scopeActive=false){
  const active=route==='stock'||route==='stocktake'||scopeActive;
  const dashboard=route==='stock' && mx.stock==='Overview';
  return `<details class="nav-section" ${active?'open':''}><summary>${icon('stock')}<span>Stock</span>${icon('down')}</summary><div class="nav-children"><button class="navitem ${dashboard?'active':''}" onclick="mxGo('stock','Overview')">${icon('chart')}<span>Dashboard</span></button>${children}</div></details>`;
}
let menuStudioExpanded;
function adminTrainingItem(){
 const active=new URLSearchParams(location.search).get('adminTraining')==='1'
 if(!active)return ''
 return `<button class="navitem" style="white-space:normal;line-height:1.28;text-align:left;min-height:44px;height:auto" onclick="openAdminTasks()">${icon('check')}<span>Tasks &amp; Checks</span></button><button class="navitem" style="white-space:normal;line-height:1.28;text-align:left;min-height:44px;height:auto" onclick="openAdminTraining()">${icon('staff')}<span>Training &amp; Procedures</span></button>`
}
function openAdminTasks(){
 const id=typeof storeCurrent==='function'?storeCurrent()?.id:null
 window.parent.location.href='/admin/tasks/'+(id?'?venue='+encodeURIComponent(id):'')
}
function openAdminTraining(){
 const id=typeof storeCurrent==='function'?storeCurrent()?.id:null
 window.parent.location.href='/admin/training/'+(id?'?venue='+encodeURIComponent(id):'')
}
decisionNavigation=function(){
  const item=(k,label,ic,tab='',extra='')=>`<button class="navitem ${route===k&&(!tab||mx[k]===tab)?'active':''}" onclick="${tab?`mxGo('${k}','${tab}')`:`navigate('${k}')`}">${icon(ic)}<span>${label}</span>${extra}</button>`;
  const group=(title,ic,html,keys)=>{
    const menuStudio=title==='Menu Studio';
    const open=menuStudio?(menuStudioExpanded??keys.includes(route)):keys.includes(route);
    const remember=menuStudio?' onclick="menuStudioExpanded=!this.parentElement.open"':'';
    return `<details class="nav-section" ${open?'open':''}><summary${remember}>${icon(ic)}<span>${title}</span>${icon('down')}</summary><div class="nav-children">${html}</div></details>`;
  };
  $('#sidebar').innerHTML=`<button class="logo" onclick="navigate('home')">M<span>ai</span>stro<sup>BUSINESS OS</sup></button><div class="workspace"><div class="initial">LK</div><div><b>The Local Kitchen</b><small>Workspace</small></div></div>
  <p class="navlabel">COMMAND CENTRE</p>${item('home','Live','home')}${adminTrainingItem()}${item('forecasts','Forecasts','trend')}${item('decisions','Plans & decisions','ai','',`<span class="count">${decisionPending().length}</span>`)}
  ${group('Intel','chart',`<button class="navitem ${route==='reports'&&(tabState.reports||'Dashboards')==='Dashboards'?'active':''}" onclick="tabState.reports='Dashboards';navigate('reports')">${icon('chart')}<span>Dashboards</span></button><button class="navitem ${route==='reports'&&tabState.reports==='Report library'||route.startsWith('intelligence_')&&!['intelligence_ask','intelligence_sources'].includes(route)?'active':''}" onclick="irReportId='';reportState.library='All reports';tabState.reports='Report library';navigate('reports')">${icon('list')}<span>Reports</span></button>`+item('intelligence_sources','Sources & definitions','channels'),['reports','intelligence_ask','intelligence_financial','intelligence_staff','intelligence_stock','intelligence_kitchen','intelligence_drivers','intelligence_sources'])}
  ${item('voice','Voice AI','voice')}
  ${typeof storeNavigation==="function"?storeNavigation():""}${typeof hqNavigation==="function"?hqNavigation():""}<p class="navlabel mx-nav-label">BACK OFFICE</p>${(typeof isHeadOffice==='function' && isHeadOffice()) || (typeof storeCurrent==='function' && storeCurrent())?'':stockNavigation()}${typeof storeCurrent==='function'&&storeCurrent()?'':group('Workforce','staff',adminTrainingItem()+[['Overview','Overview'],['Users','Team & permissions'],['Departments','Departments & areas'],['Occupations','Occupations'],['Permissions Presets','Permissions Presets'],['Public Holidays','Public Holidays'],['Absences','Holidays'],['Roster','Schedule'],['Demand forecast','Demand forecast'],['Timesheets','Timesheets']].map(([label,tab])=>item('staff',label,'staff',tab)).join(''),['staff'])}
  ${group('Menu Studio','menu',item('menu','Dashboard','chart','Dashboard')+item('menu','Products','menu','Products')+item('menu','Product Library','search','Product Library')+item('menu','Customisations','plus','Customisations')+item('menu','Meal deals','menu','Meal deals')+item('menu','Price book','billing','Price book')+item('menu','Categories','list','Categories')+(typeof isHeadOffice==='function' && isHeadOffice()?item('hq-menu-sync-menu-sync','Menu sync','menu'):''),['menu','menu_command','hq-menu-sync-menu-sync'])}
  ${group('Store Devices','signage',item('kitchen','Kitchen','kitchen')+item('pos','POS','billing')+item('kiosk','Kiosks','signage')+item('signage','Digital signage','signage')+item('devices','Devices & screens','settings'),['kitchen','pos','kiosk','signage','devices'])}
  ${group('Online & delivery','channels',item('driver','Drivers & dispatch','driver')+item('online','Direct online','channels')+item('partners','Partner channels','channels','',partnerEnabled()?'':'<span class="nav-upgrade">$49</span>'),['online','partners','channels','driver'])}
  ${group('Customers & Growth','crm',item('crm','Customers','crm')+[['Overview','Marketing'],['Campaigns','Product campaigns'],['Audiences','Audiences'],['Reports','Campaign results']].map(([tab,label])=>`<button class="navitem ${route==='marketing' && typeof mk!=='undefined' && mk.tab===tab?'active':''}" onclick="mk.tab='${tab}';mk.editor=null;navigate('marketing')">${icon('marketing')}<span>${label}</span></button>`).join('')+item('loyalty','Loyalty & rewards','loyalty')+(typeof growthHqOffers==='function'?growthHqOffers():''),['crm','loyalty','marketing',...(typeof hqRoutes==='undefined'?[]:[...hqRoutes].filter(([,r])=>growthHqGroups.includes(r.group)).map(([id])=>id))])}
  <p class="navlabel mx-nav-label">WORKSPACE</p><button id="present-switch" class="navitem" role="switch" aria-checked="${window.presentationActive?.()||false}" onclick="togglePresentation()">${icon('signage')}<span>Presentation</span><i aria-hidden="true"></i></button><button class="navitem" onclick="workspaceDataMenu()">${icon('plus')}<span>Add data</span></button>${item('settings','Settings','settings')}${item('permissions','Roles & permissions','shield')}${item('modules','Apps & upgrades','modules')}${item('billing','Plan & usage','billing')}
  ${typeof isHeadOffice==='function' && isHeadOffice()?group('Admin','settings',item('hq-website-website','Website','channels'),['hq-website-website']):''}
  <div class="navbottom"><div class="profile"><div class="avatar">DU</div><div><b>Workspace owner</b><small>Workspace owner</small></div></div></div>`;
};
navNames.menu='Menu Studio';navNames.stock='Stock';navNames.staff='Staff';navNames.decisions='Plans & decisions';
