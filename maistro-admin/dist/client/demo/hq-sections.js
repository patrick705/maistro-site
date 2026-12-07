// The group-level navigation is visible only in the all-venues workspace.
function isHeadOffice(){
  return new URLSearchParams(location.search).get('scope')==='group' && wall.venue==='all';
}
const hqSections={
  Analytics:['Group Home','Flash','Sales Mix','Venue Comparison','Breakdown','Tax / VAT','Product Sales','Food Cost','Platform Comparison','Group Performance','Users'],
  Stock:['Categories','Lists','Suppliers','Products','Items','Price Changes','Manufacturing Categories','Manufacturing Products','Stock raw data'],
  Consumers:[],Marketing:['Segments','Push Notifications'],
  'Product Campaigns':['Campaigns','Campaign filters','Campaigns dashboard'],
  'Reward Shop':['Reward Shop','Reward Shop Reporting'],
  Discounts:['Discounts','Analytics','Discounts Dashboard'],
  Vouchers:['Vouchers','Analytics','Venue Usage'],Points:[],Website:[],
  Reviews:['Reviews','Review Reports'],'Menu Sync':[],Finances:['Viva Payments','Online Payouts']
};
const hqRoutes=new Map();
const hqSlug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
for(const [group,children] of Object.entries(hqSections)){
  for(const name of children.length?children:[group]){
    const id='hq-'+hqSlug(group)+'-'+hqSlug(name);
    hqRoutes.set(id,{group,name});navNames[id]=name;
  }
}
const growthHqGroups=['Consumers','Marketing','Product Campaigns','Reward Shop','Discounts','Vouchers','Points','Reviews'];
function growthHqOffers(){
  if(!isHeadOffice())return '';
  return [['Points','Points','Points balances'],['Discounts','Discounts','Discount codes'],['Vouchers','Vouchers','Vouchers'],['Vouchers','Venue Usage','Voucher redemptions'],['Discounts','Discounts Dashboard','Discount performance'],['Vouchers','Analytics','Voucher performance'],['Reward Shop','Reward Shop Reporting','Reward reporting'],['Reviews','Reviews','Reviews'],['Reviews','Review Reports','Review reports']].map(([group,name,label])=>{
    const id='hq-'+hqSlug(group)+'-'+hqSlug(name);
    return '<button class="navitem '+(route===id?'active':'')+'" onclick="navigate(\''+id+'\')">'+esc(label)+'</button>';
  }).join('');
}
function hqNavigation(){
  if(!isHeadOffice())return '';
  const link=(group,name)=>{
    const id='hq-'+hqSlug(group)+'-'+hqSlug(name);
    return '<button class="navitem '+(route===id?'active':'')+'" onclick="navigate(\''+id+'\')">'+esc(name)+'</button>';
  };
  return '<p class="navlabel mx-nav-label">HEAD OFFICE</p>'+Object.entries(hqSections).filter(([group])=>group!=='Analytics'&&!growthHqGroups.includes(group)&&group!=='Website'&&group!=='Menu Sync').map(([group,names])=>group==='Stock'?
    stockNavigation(names.map(name=>link(group,name)).join(''),hqRoutes.get(route)?.group==='Stock'):names.length?
    '<details class="nav-section" '+(hqRoutes.get(route)?.group===group?'open':'')+'><summary>'+icon('list')+'<span>'+esc(group)+'</span>'+icon('down')+'</summary><div class="nav-children">'+names.map(name=>link(group,name)).join('')+'</div></details>':link(group,group)).join('');
}
const hqAnalyticsReports={'Sales Mix':'sales-mix',Breakdown:'breakdown','Tax / VAT':'tax-vat','Product Sales':'product-sales','Food Cost':'stock','Platform Comparison':'channel'};
const intelGroupReports=[
  ['flash','Flash',flashReport],['venue-comparison','Venue Comparison',venueAnalytics],
  ['food-cost','Food Cost',venueAnalytics],['platform-comparison','Platform Comparison',venueAnalytics],
  ['group-performance','Group Performance',venueAnalytics],['online-registrations','Online registrations',usersDashboard]
];
irGroups.push(['Group reporting','chart','Trading and customer comparisons across the group']);
for(const [id,title] of intelGroupReports){
  reportCatalog.push({id,title,domain:'Group reporting',desc:title,sources:[],metrics:[]});
}
const intelExistingDetail=irDetail;
irDetail=function(){
  const report=intelGroupReports.find(([id])=>id===irReportId);
  return report&&isHeadOffice()?report[2](report[1]):intelExistingDetail();
};
function hqSectionPage(){
  const {group,name}=hqRoutes.get(route);
  const title=head(name,group+' · London');
  const table=(cols,rows,empty='No records in this workspace')=>title+'<section class="card">'+rTable(cols,rows.length?rows:[[empty,...cols.slice(1).map(()=> '—')]])+'</section>';
  if(group==='Analytics'){
    if(['Food Cost','Platform Comparison','Venue Comparison','Group Performance'].includes(name))return venueAnalytics(name);
    if(name==='Flash')return flashReport();
    if(name==='Group Home')return analyticsDashboard(name);
    if(hqAnalyticsReports[name]){
      irReportId=hqAnalyticsReports[name];
      return irDetail();
    }
    if(name==='Users')return usersDashboard();
    const venues=wall.venues.map(v=>{const rows=wall.records.filter(r=>r.venue===v.id);return [v.name,rows.reduce((s,r)=>s+r.orders,0),rows.reduce((s,r)=>s+r.sales,0)]}).sort((a,b)=>b[2]-a[2]);
    return table(['Venue','Orders','Sales','Average order'],venues.map(([v,n,s])=>[esc(v),n,wallMoney(s),wallMoney(n?s/n:0)]));
  }
  if(group==='Stock'){
    if(name==='Lists')return title+btn('Open stocktake lists',"navigate('stocktake')",'primary','list');
    if(name==='Suppliers')return title+sxSuppliers();
    if(name.startsWith('Manufacturing '))return title+mfList(name==='Manufacturing Categories');
    if(name==='Products'||name==='Items')return title+sxInventory();
    if(name==='Price Changes')return table(['Product','Previous unit price','New unit price','Status'],[]);
    const rows=stockCatalogue;
    if(name==='Stock raw data')return table(['SKU','Item','Unit','Quantity','Unit cost'],rows.map(s=>[esc(s.sku),esc(s.name),esc(s.unit),s.quantity,money(s.cost)]));
    return table(['Category','Items'],[...new Set(rows.map(s=>s.type))].map(t=>[esc(t),rows.filter(s=>s.type===t).length]));
  }
  if(group==='Consumers')return crmPage();
  if(name==='Segments'||name==='Campaign filters')return table(['Audience','Eligible consumers'],mx.segments.map(s=>[esc(s.name),customers.filter(c=>gxMatches(s,c)).length]));
  if(name==='Push Notifications')return table(['Campaign','Channel','Audience','Delivered'],gx.results.filter(r=>r.channel==='App push').map(r=>[esc(r.name),esc(r.channel),r.audience,r.delivered]));
  if(group==='Product Campaigns')return name==='Campaigns dashboard'?table(['Campaign','Orders','Attributed revenue'],gx.results.map(r=>[esc(r.name),r.orders,money(r.revenue)])):table(['Campaign','Channel','Subject'],mx.campaigns.map(c=>[esc(c.name),esc(c.channel),esc(c.subject)]));
  if(group==='Reward Shop')return name==='Reward Shop'?loyaltyPage():table(['Reward','Venue','Redemptions'],[]);
  if(group==='Points')return table(['Consumer','Points balance'],customers.map(c=>[esc(c[0]),c[5]]));
  if(group==='Discounts'){
    const discounts=[['WELCOME10','10%',20,3200],['LUNCH5','£5',12,6000],...(entryBook.tables['all/hq-discounts-discounts']||[]).map(([code,offer])=>[esc(code),esc(offer),0,0])];
    if(name==='Discounts')return entryTable(title,['Code','Offer'],discounts.slice(0,2).map(r=>r.slice(0,2)),'No discounts');
    return table(['Discount code','Redemptions','Discount value'],discounts.map(([code,,qty,value])=>[code,qty,lgMoney(value)]));
  }
  if(group==='Vouchers'){
    const rows=[['LDN-1001','Soho',2500,1000],['LDN-1002','Brixton',5000,0]];
    if(name==='Venue Usage')return table(['Venue','Redeemed'],rows.map(r=>[r[1],lgMoney(r[3])]));
    if(name==='Analytics')return table(['Issued','Face value','Redeemed'],[[rows.length,lgMoney(7500),lgMoney(1000)]]);
    return table(['Voucher','Issuing venue','Face value','Remaining balance'],rows.map(([code,v,value,used])=>[code,v,lgMoney(value),lgMoney(value-used)]));
  }
  if(group==='Website')return table(['Setting','Value'],[['Workspace','London group'],['Website','yesmaistro.com'],['Ordering',btn('Open direct online',"navigate('online')")]]);
  if(group==='Reviews'){
    if(name==='Reviews')return entryTable(title,['Date','Venue','Rating','Response'],[],'No reviews');
    const venues=new Map();
    for(const [,venue,rating] of entryBook.tables['all/hq-reviews-reviews']||[]){
      const v=venues.get(venue)||{count:0,sum:0};v.count++;v.sum+=Number(rating);venues.set(venue,v);
    }
    return table(['Venue','Reviews','Average rating'],[...venues].map(([venue,v])=>[esc(venue),v.count,(v.sum/v.count).toFixed(1)]));
  }
  if(group==='Menu Sync')return title+mxSelect('hq-sync-source','Source venue',wall.venues.map(v=>[v.id,v.name]),wall.venues[0].id)+mxSelect('hq-sync-target','Destination venue',wall.venues.map(v=>[v.id,v.name]),wall.venues[1].id)+btn('Preview sync','hqSyncPreview()');
  if(group==='Finances')return table(name==='Viva Payments'?['Source','Order code','Amount','Date','Status']:['Payout date','Venue','Amount','Status'],[],'No payment provider connected');
}
function hqSyncPreview(){
  const a=document.getElementById('hq-sync-source'),b=document.getElementById('hq-sync-target');
  if(a.value===b.value){toast('Choose two different venues.');return;}
  openDialog('Menu sync preview',a.selectedOptions[0].text+' to '+b.selectedOptions[0].text,rTable(['Menu products','Mode'],[[products.length,'Preview only']]));
}
sidebar();render();
