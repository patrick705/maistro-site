const storeSections={
  Orders:['History','Transfers'],Customers:[],
  Venue:['Details','End of Day','Config','Kiosk','Preset Notes','Devices','Printers','Integrations'],
  Analytics:['Venue Home','Breakdown','Sales Mix',...Object.values(serviceTypes).map(([title])=>title)],
  Menu:['Home','Categories','Departments','Products','Customisations','Allergens','Featured','Upsells','Price Schedules','Sync History','Menu Analysis','Product Reporting'],
  Channels:['Services','Brand Providers','Providers'],
  Stock:['Shipments','Ledger','Counts','Manual Transfers','Supplier Orders','Internal Orders','Internal Requests','Manufacturing','Daily Balances','Demand Forecast','Reconciliation Report','Snapshot Report','Daily Report','Uncounted Stock','Products','Stock Order Data','Stock Item History'],
  Workforce:['Users','Roster','Attendance','Coverage','Screens','Clock In / Out Events','Scheduled vs Worked Report','Duration Report'],
  Finances:['Physical Card','Online','Tenders','Cash Drawers'],
  Logistics:['Map','Cashout History','Order Performance','Driver Performance','Hours vs Runs Report','Driver tips report'],
  Layout:['Floor Plan','Areas','Tables','Kitchen Stations'],
  Timing:['Workload Modes','Special Occasions','External Schedule','Internal Schedule','Department Schedule']
};
function storeCurrent(){return londonStores.find(s=>s.id===wall.venue);}
let storeMenuGroup;
const storeRoutes=new Map();
for(const [group,children] of Object.entries(storeSections)){
  for(const name of children.length?children:[group]){
    const id='store-'+hqSlug(group)+'-'+hqSlug(name);
    storeRoutes.set(id,{group,name});navNames[id]=name;
  }
}
// Preserve links saved before End of Day moved into Venue.
storeRoutes.set('store-end-of-day-end-of-day',{group:'Venue',name:'End of Day'});
navNames['store-end-of-day-end-of-day']='End of Day';
function storeNavigation(){
  const store=storeCurrent();
  if(!store)return '';
  const teamLinks=[['Overview','Overview'],['Departments','Departments & areas'],['Occupations','Occupations'],['Permissions Presets','Permissions Presets'],['Public Holidays','Public Holidays'],['Absences','Holidays'],['Demand forecast','Demand forecast'],['Timesheets','Timesheets']];
  const teamLink=(label,tab)=>`<button class="navitem ${route==='staff'&&mx.staff===tab?'active':''}" onclick="mxGo('staff','${tab}')">${label}</button>`;
  const link=(group,name)=>{
    const id='store-'+hqSlug(group)+'-'+hqSlug(name);
    return '<button class="navitem '+(route===id?'active':'')+'" onclick="navigate(\''+id+'\')">'+esc(name)+'</button>';
  };
  return '<p class="navlabel mx-nav-label">'+esc(store.name)+' · Store</p>'+Object.entries(storeSections).filter(([group])=>group!=='Analytics'&&group!=='Customers').map(([group,names])=>group==='Stock'?
    stockNavigation(names.map(name=>link(group,name)).join(''),storeRoutes.get(route)?.group==='Stock'):names.length?
    '<details class="nav-section" '+((route==='staff'?'Workforce':storeRoutes.get(route)?.group||storeMenuGroup)===group?'open':'')+'><summary>'+icon('list')+'<span>'+esc(group)+'</span>'+icon('down')+'</summary><div class="nav-children">'+names.map(name=>group==='Workforce'&&storeLinks.Workforce[name]?teamLink(name,storeLinks.Workforce[name][1]):link(group,name)).join('')+(group==='Workforce'?adminTrainingItem()+teamLinks.map(pair=>teamLink(...pair)).join(''):'')+'</div></details>':link(group,group)).join('');
}
const storeLinks={
  Menu:{Home:['menu','Dashboard'],Categories:['menu','Categories'],Products:['menu','Products'],Customisations:['menu','Customisations'],'Price Schedules':['menu','Price book'],'Menu Analysis':['menu','Dashboard']},
  Stock:{Shipments:['stock','Inbound stock'],Counts:['stocktake'],'Supplier Orders':['stock','Purchasing'],Manufacturing:['stock','Prep recipes'],'Demand Forecast':['stock','Forecast'],Products:['stock','Inventory']},
  Workforce:{Users:['staff','Team & permissions'],Roster:['staff','Schedule']}
};
function storeOpen(id){
  const {group,name}=storeRoutes.get(id);
  if(group==='Logistics'||name==='Product Reporting'){
    const report=({ 'Hours vs Runs Report':'hours-vs-runs','Driver tips report':'driver-tips','Product Reporting':'product-sales'})[name]||reportCatalog.find(r=>r.title===name)?.id;
    if(report){rOpenReport(report);return true;}
  }
  if(name==='Customers'){navigate('crm');return true;}
  const dest=storeLinks[group]?.[name];
  if(dest){if(dest[1])mxGo(...dest);else navigate(dest[0]);return true;}
  return false;
}
function storeSectionPage(){
  const {group,name}=storeRoutes.get(route),store=storeCurrent();
  if(name==='End of Day')return venueClose.page(store);
  if(group==='Venue')return venueSettings.page(name,store);
  if(group==='Analytics'){
    if(name==='Venue Home')return analyticsDashboard(name);
    const reportId=hqAnalyticsReports[name] || Object.keys(serviceTypes).find(id=>serviceTypes[id][0]===name);
    if(reportId){irReportId=reportId;return irDetail();}
  }
  if(group==='Workforce'&&name==='Coverage')return storeWorkforce.coverage();
  if(group==='Workforce'&&['Attendance','Scheduled vs Worked Report','Duration Report'].includes(name))return storeWorkforce.matrix(name);
  const header=head(name,store.name+' · Store preview');
  const table=(cols,rows,empty='No records for this store')=>typeof editableStoreLists!=='undefined'&&editableStoreLists.has(name)?entryTable(header,cols,rows,empty):header+'<section class="card">'+rTable(cols,rows.length?rows:[[empty,...cols.slice(1).map(()=> '—')]])+'</section>';
  const list=wall.latest.filter(o=>o.venue===store.id);
  if(name==='History')return table(['Order','Time','Channel','Value'],list.map(o=>['#'+o.id,o.at,o.channel,wallMoney(o.amount)]));
  if(name==='Departments'||name==='Kitchen Stations'){
    const label=name==='Departments'?'Department':'Station',values=products.map(p=>name==='Departments'?p.meta.department:p.kitchen.station);
    return table([label,'Products'],[...new Set(values)].map(v=>[esc(v),values.filter(x=>x===v).length]));
  }
  if(name==='Allergens')return table(['Menu allergen'],mxAllergens.map(a=>[a]));
  if(group==='Channels')return name==='Services'?table(['Service'],mxServices.map(s=>[s])):table(['Provider','Source'],wall.channels.map(c=>[c.name,'Catalogue']));
  if(['Ledger','Stock Item History','Daily Report'].includes(name))return table(['Movement','Item','Change','Balance'],recentStockMovements().map(r=>[esc(r.type),esc(stockCatalogue.find(s=>s.id===r.item)?.name||r.item),r.delta,r.balance]));
  if(['Daily Balances','Snapshot Report','Uncounted Stock'].includes(name)){
    const counted=new Set(mx.counts.flatMap(c=>(c.rows||[]).map(r=>r.id)));
    return table(['Stock item','On hand','Unit'],stockCatalogue.filter(s=>name!=='Uncounted Stock'||!counted.has(s.id)).map(s=>[esc(s.name),s.quantity,esc(s.unit)]));
  }
  if(name==='Stock Order Data')return table(['Order','Supplier','Status'],mx.orders.map(o=>[esc(o.id),esc(o.supplier),esc(o.status)]));
  if(name==='Reconciliation Report')return table(['Count','Status','Counted lines'],mx.counts.map(c=>[esc(c.id),esc(c.status),c.rows.length]));
  if(group==='Workforce'&&name!=='Screens'){
    const a=mx.attendance;
    if(name==='Clock In / Out Events')return table(['Staff','Date','Clock in','Clock out'],a.map(r=>[esc(employees[r.staff][0]),r.date,r.start,r.end||'Open']));
    return table(['Staff','Date','Scheduled hours','Worked hours','Break (min)'],a.map(r=>[esc(employees[r.staff][0]),r.date,r.planned,r.end?wxAttendanceHours(r).toFixed(2):'Open',r.break]));
  }
  if(group==='Finances'&&name==='Tenders')return table(['Tender'],['Cash','Card','Online'].map(x=>[x]));
  if(group==='Timing')return header+venueTiming.page(name,store.id);
  const columns={
    Transfers:['Order','From venue','To venue','Status'],Printers:['Printer','Station','Status'],Featured:['Product','Position'],Upsells:['Product','Suggested item'],'Sync History':['Date','Destination','Status'],
    'Manual Transfers':['Item','Quantity','Destination'],'Internal Orders':['Order','Supplier venue','Status'],'Internal Requests':['Request','Requesting venue','Status'],Screens:['Clock terminal','Status'],
    'Physical Card':['Transaction','Amount','Status'],Online:['Transaction','Amount','Status'],'Cash Drawers':['Drawer','Opening balance','Status'],
    'Floor Plan':['Area','Floor plan'],Areas:['Area','Tables'],Tables:['Table','Area','Capacity'],'Special Occasions':['Date','Occasion','Hours']
  };
  return table(columns[name]||['Name','Status'],[],name==='Floor Plan'?'No floor plan configured':undefined);
}
const beforeStoreNavigate=navigate;
navigate=function(id){
  const former=hqRoutes.get(id)||storeRoutes.get(id);
  if(former?.group==='Analytics'){
    if(former.name.endsWith('Home')){
      intelDashboardView='home';tabState.reports='Dashboards';return beforeStoreNavigate('reports');
    }
    const groupReport=intelGroupReports.find(([,title])=>title===former.name||(former.name==='Users'&&title==='Online registrations'));
    const reportId=groupReport?.[0]||hqAnalyticsReports[former.name]||Object.keys(serviceTypes).find(k=>serviceTypes[k][0]===former.name);
    if(reportId)return rOpenReport(reportId);
  }
  if(id==='store-end-of-day-end-of-day')id='store-venue-end-of-day';
  if(storeRoutes.has(id)&&storeCurrent()){
    const sidebarElement=document.getElementById('sidebar');
    const scroll=sidebarElement.scrollTop;
    storeMenuGroup=storeRoutes.get(id).group;
    if(!storeOpen(id))beforeStoreNavigate(id);
    sidebarElement.scrollTop=scroll;
    return;
  }
  beforeStoreNavigate(id);
};
sidebar();
