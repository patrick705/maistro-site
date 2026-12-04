// Use the same forms and collections as the module's own Create buttons.
const workspaceForms=[
  ['Menu product',()=>{mxGo('menu','Products');mxCreateProduct();}],
  ['Menu category',()=>{mxGo('menu','Categories');mxCategoryDialog();}],
  ['Ingredient',()=>{mxGo('stock','Inventory');stockItemDialog('Ingredients');}],
  ['Supplier',()=>{mxGo('stock','Suppliers');ssSupplier();}],
  ['Purchase order',()=>{mxGo('stock','Purchasing');sxOrderDialog();}],
  ['Team member',()=>{mxGo('staff','Team & permissions');teamMemberDialog();}],
  ['Absence',()=>{mxGo('staff','Holidays');addHolidayDialog();}],
  ['Customer',()=>entryCustomer()],
  ['Customer segment',()=>{navigate('crm');gxSegmentDialog();}],
  ['Reward',()=>{navigate('loyalty');gxRewardDialog(-1);}],
  ['Campaign',()=>{navigate('marketing');mkGo('Campaigns');mkCampaignEdit();}],
  ['Device',()=>{navigate('devices');oxDeviceDialog(-1);}],
  ['Delivery',()=>entryDelivery()],
  ['Sale',()=>entrySale()]
];
function workspaceDataMenu(){
  toggleNav(false);
  openDialog('Add data','Choose a record to create.','<div class="entry-choices">'+workspaceForms.filter(([name])=>name!=='Sale'||wall.applyEntry).map(([name])=>btn(name,'workspaceFormOpen('+workspaceForms.findIndex(f=>f[0]===name)+')','','plus')).join('')+'</div>');
}
function workspaceFormOpen(i){closeDialog();workspaceForms[i][1]();}
function entryVenueOptions(){return londonStores.map((s,i)=>[String(i),s.name]).filter(([i])=>wall.venue==='all'||!storeCurrent()||londonStores[i].id===wall.venue);}
function entryEditor(title,fields,save){
  openDialog(title,'','<form id="entry-form" class="formgrid">'+fields+'</form>',
    btn('Cancel','closeDialog()')+'<button class="btn primary" type="submit" form="entry-form">Save</button>');
  document.querySelector('#entry-form').onsubmit=e=>{e.preventDefault();save();};
}
function entrySale(){
  entryEditor('Record a sale',mxSelect('entry-store','Store',entryVenueOptions(),entryVenueOptions()[0][0])+mxSelect('entry-channel','Channel',wall.channels.map(c=>c.name),wall.channel)+mxSelect('entry-recipe','Basket',wall.recipes.map((r,i)=>[i,r.name+' · '+wallMoney(r.amount)]),0),()=>{
    const venue=londonStores[Number($('#entry-store').value)],channel=$('#entry-channel').value,recipe=Number($('#entry-recipe').value);
    const amount=wall.recipes[recipe].amount, rate=wall.venues.find(v=>v.id===venue.id).costRate;
    const at=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
    const sale={id:'M-'+crypto.randomUUID().slice(0,8),venue:venue.id,recipe,channel,date:bdDate(0),at,hour:Number(at.slice(0,2)),amount,food:wallRound(amount*rate),labour:wallRound(amount*.24),fees:wallRound(amount*(wallPartner(channel)?.218:.018))};
    entryBook.sales.push(sale);
    if(!writeEntryBook()){entryBook.sales.pop();return;}
    wall.applyEntry(sale);closeDialog();navigate('home');toast('Sale '+sale.id+' recorded for '+venue.name+'.');
  });
}
function entryDelivery(){
  const number=(id,label,value,min=0)=>mxInput('entry-'+id,label,value,'number','required min="'+min+'" step="0.01" max="100000"');
  entryEditor('Record a completed delivery',mxSelect('entry-store','Store',entryVenueOptions(),entryVenueOptions()[0][0])+mxSelect('entry-driver','Driver',lgDrivers,lgState.driver)+mxSelect('entry-service','Service',lgServices,lgState.service)+mxInput('entry-date','Completion date',bdTo,'date','required max="'+bdDate(0)+'"')+number('amount','Order value (£)',24,0.01)+number('tip','Tip (£)',0)+number('km','Distance (km)',1.5)+number('cook','Cooking (min)',3)+number('wait','Waiting (min)',5)+number('road','Travel (min)',9,0.01)+number('door','At door (min)',1),()=>{
    const field=id=>$('#entry-'+id).value,num=id=>Number(field(id));
    const id='M-'+crypto.randomUUID().slice(0,8),date=field('date'),done=Math.min(Date.now(),Date.parse(date+'T18:00:00Z'));
    const cook=Math.round(num('cook')*60),wait=Math.round(num('wait')*60),road=Math.round(num('road')*60),door=Math.round(num('door')*60),completed=cook+wait+road+door;
    if(completed>=86400){toast('Completion time must be under 24 hours.');return;}
    const order={id,leg:id,date,area:num('store'),driver:field('driver'),service:field('service'),amount:Math.round(num('amount')*100),tip:Math.round(num('tip')*100),km:num('km'),cook,wait,road,door,completed,done,at:done-completed*1000,eta:1800,track:0,items:1,positive:0,negative:0,missed:0};
    (entryBook.deliveries??=[]).push(order);
    if(!writeEntryBook()){entryBook.deliveries.pop();return;}
    bdFrom=date;bdTo=date;Object.assign(lgState,{area:order.area,driver:order.driver,service:order.service,weekday:'All days',order:'Orders'});
    closeDialog();rOpenReport('order-performance');toast('Delivery '+id+' recorded.');
  });
}
// Configuration pages with their own lists keep entries separate for each venue and route.
const editableStoreLists=new Set(['Preset Notes','Printers','Featured','Upsells','Internal Requests','Screens','Cash Drawers','Floor Plan','Areas','Tables','Special Occasions','Workload Modes','External Schedule','Internal Schedule','Department Schedule']);
function entryTable(title,cols,rows,empty){
  const key=wall.venue+'/'+route;
  const additions=entryBook.tables[key]||[];
  const cells=additions.map(row=>row.map(esc));
  window.openEntryRow=()=>entryEditor('Add record',cols.map((c,i)=>{
    const id='entry-col-'+i;
    if(c==='Venue')return mxSelect(id,c,londonStores.map(s=>s.name),londonStores[0].name);
    if(c==='Date')return mxInput(id,c,bdDate(0),'date','required');
    if(c==='Rating')return mxInput(id,c,5,'number','required min="1" max="5" step="1"');
    if(['Capacity','Tables','Position'].includes(c))return mxInput(id,c,'','number','required min="1" step="1"');
    return mxInput(id,c,'','text','required maxlength="120"');
  }).join(''),()=>{
    const row=cols.map((_,i)=>$('#entry-col-'+i).value.trim());if(row.some(v=>!v)){toast('Complete each field.');return;}
    (entryBook.tables[key]??=[]).push(row);
    if(!writeEntryBook()){entryBook.tables[key].pop();return;}
    closeDialog();render();toast('Record added.');
  });
  const result=[...cells,...rows];
  return title+btn('Add record','openEntryRow()','primary','plus')+'<section class="card">'+rTable(cols,result.length?result:[[empty,...cols.slice(1).map(()=>'—')]])+'</section>';
}
// Store changed native collections together to keep related staff, roster and stock IDs aligned.
const nativeEntryState=()=>({products,customers,gxDays,stockCatalogue,ssSuppliers,employees,teamProfiles,shifts,teamLeave,departments:dc.departments,weeks:sh.weeks,breaks:wx.breaks,rewards:state.rewards,oxDevices,oxScreens,tickets,categories:mx.categories,groups:mx.groups,bundles:mx.bundles,orders:mx.orders,ledger:mx.ledger,counts:mx.counts,batches:mx.batches,segments:mx.segments,attendance:mx.attendance});
const entryBaseline=Object.fromEntries(Object.entries(nativeEntryState()).map(([k,v])=>[k,JSON.stringify(v)]));
function saveNativeEntries(){
  const changes={};
  for(const [k,v] of Object.entries(nativeEntryState()))if(JSON.stringify(v)!==entryBaseline[k])changes[k]=v;
  try{sessionStorage.setItem('maistro-workspace-native-v1',JSON.stringify({changes,nextId:mx.nextId}));}
  catch{toast('Browser storage is full. Changes are available until this page is reloaded.');}
}
try{
  const saved=JSON.parse(sessionStorage.getItem('maistro-workspace-native-v1'));
  if(saved){
    const current=nativeEntryState();
    for(const [k,v] of Object.entries(saved.changes)){
      if(!Object.hasOwn(current,k))continue;
      if(Array.isArray(current[k])&&Array.isArray(v))current[k].splice(0,current[k].length,...v);
      else if(v&&typeof v==='object'&&!Array.isArray(current[k]))Object.assign(current[k],v);
    }
    mx.nextId=Math.max(mx.nextId,saved.nextId||1);render();
  }
}catch{ /* A new tab can start with the supplied workspace data. */ }
window.addEventListener('pagehide',saveNativeEntries);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNativeEntries();});

function entryCustomer(){
  entryEditor('Add customer',mxInput('entry-name','Full name','','text','required maxlength="80"')+mxInput('entry-email','Email','','email','required maxlength="160"'),()=>{
    const name=$('#entry-name').value.trim(),email=$('#entry-email').value.trim().toLowerCase();
    if(!name||customers.some(c=>c[2].toLowerCase()===email)){toast('Enter a name and a unique email address.');return;}
    customers.push([name,teamInitials(name),email,0,0,0,'New','No consent']);gxDays.push(null);
    gx.search='';gx.segment='All guests';closeDialog();navigate('crm');toast('Customer added.');
  });
}
