function financeToggle(button){
  const closed=document.body.classList.toggle('finance-nav-closed');
  if(!closed && matchMedia('(max-width:850px)').matches)toggleNav(true);
  button.setAttribute('aria-expanded',String(!closed));
  try{sessionStorage.setItem('finance-menu',closed?'closed':'open');}catch{}
}
try{
  const saved=sessionStorage.getItem('finance-menu');
  document.body.classList.toggle('finance-nav-closed',saved?saved==='closed':matchMedia('(max-width:760px)').matches);
}catch{}
const financePreviousPage=reportsPage;
let intelDashboardView='business';
function intelDashboardTabs(){
  const tabs=[['business','Business performance']];
  if(typeof wall.analyticsRecords==='function')tabs.push(['home',wall.venue==='all'?'Group Home':'Venue Home']);
  tabs.push(['custom','Custom dashboards']);
  return '<nav class="ir-tabs" aria-label="Intel dashboards">'+tabs.map(([id,label])=>
    `<button aria-pressed="${intelDashboardView===id}" class="${intelDashboardView===id?'active':''}" onclick="intelDashboardView='${id}';render()">${label}</button>`
  ).join('')+'</nav>';
}
function intelTrend(days, money){
  if(!days.length)return '<p>No trading days in this period.</p>';
  const values=days.map(day=>day.values.get('Total Takings Net VAT').value);
  const ceiling=Math.max(1,...values);
  const points=values.map((v,i)=>[days.length===1?150:8+i*284/(days.length-1),88-78*v/ceiling]);
  const path=points.map(p=>p.join(',')).join(' ');
  const peak=values.indexOf(Math.max(...values));
  const label=i=>new Date(days[i].date+'T12:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short'});
  return `<strong class="intel-hero-value">${money(values[peak])}</strong> <small>Peak day · ${label(peak)}</small>
    <svg viewBox="0 0 300 96" class="intel-trend" role="img" aria-label="Daily net takings from ${label(0)} to ${label(days.length-1)}">
    <path d="M8 88H292 M8 50H292 M8 12H292" fill="none" stroke="currentColor" opacity=".14"/>
    <polygon points="${points[0][0]},88 ${path} ${points.at(-1)[0]},88" fill="#429fe2" opacity=".18"/>
    <polyline points="${path}" fill="none" stroke="#429fe2" stroke-width="2.5"/>
    ${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="2.5" fill="#429fe2"><title>${days[i].date} · ${money(values[i])}</title></circle>`).join('')}</svg>
    <div class="intel-axis"><span>${label(0)}</span><span>${label(days.length-1)}</span></div>`;
}
function financeDashboard(){
  const days=[];
  for(let offset=Math.round((Date.parse(bdFrom)-Date.parse(bdDate(0)))/86400000);bdDate(offset)<=bdTo;offset++){
    const ledger=bdDay(offset);
    if(ledger)days.push({date:bdDate(offset),values:new Map(ledger.map(row=>[row.name,row]))});
  }
  const total=(key,field='value')=>days.reduce((sum,d)=>sum+d.values.get(key)[field],0);
  const net=total('Total Takings Net VAT'),profit=total('Gross profit'),orders=total('Completed orders','n');
  const percent=(n,d)=>d?(100*n/d).toFixed(1)+'%':'—';
  const money=n=>bdMoney.format(n/100);
  const deliveries=typeof lgRecords==='function'?lgRecords({driver:'All drivers',service:'All services',weekday:'All days'}).orders:[];
  const onTime=deliveries.filter(o=>o.completed<=o.eta).length;
  const mix=['Collection','Delivery','Takeaway'].map(k=>[k,total(k,'n')]);
  const costs=[['Food cost',total('Actual food cost')],['Labour',total('Actual labour cost')],['Gross profit',profit]];
  const palette=['#3c9de1','#a07be0','#18a99a','#e59443'];
  function link(label,id){return `<button class="textbtn" onclick="rOpenReport('${id}')">${label}</button>`;}
  function bars(rows,base,format){
    return rows.map(([label,value],i)=>`<div class="intel-bar"><span>${label}</span><b>${format(value)}</b><small>${percent(value,base)}</small><div><i style="width:${base?Math.max(0,Math.min(100,100*value/base)):0}%;background:${palette[i]}"></i></div></div>`).join('');
  }
  const recipes=oxReportRows('menu-costs').slice(1);
  const roster=oxReportRows('roster-cost').slice(1);
  const campaigns=oxReportRows('campaign-results').slice(1);
  const snapshot=[
    ['Menu',recipes.length+' products','Recipe costing','menu-costs'],
    ['Stock',sxRiskItems().length+' items','At risk in the stock plan','replenishment'],
    ['Workforce',roster.reduce((n,r)=>n+Number(r[2]),0).toFixed(1)+' h','Planned paid hours','roster-cost'],
    ['Growth',bdMoney.format(campaigns.reduce((n,r)=>n+Number(r[4]),0)),'Campaign-attributed sales','campaign-results']
  ];
  const kpis=[['Net takings',money(net),'breakdown'],['Completed orders',orders.toLocaleString(),'breakdown'],['Margin after food & labour',percent(profit,net),'breakdown'],['Average net order',orders?money(net/orders):'—','periodic-reports']];
  const measures=['Food & Drinks Total','Discounts','Total Takings','VAT','Total Takings Net VAT','Actual food cost','Actual labour cost','Gross profit'];
  return `<section class="ir-page finance-page intel-overview">${intelDashboardTabs()}
    <header class="finance-head"><h1>Business performance</h1>${bdToolbar()}</header>
    <div class="finance-kpis">${kpis.map(([name,value,id],i)=>`<button style="border-top:3px solid ${palette[i]}" onclick="rOpenReport('${id}')"><small>${name}</small><strong>${value}</strong></button>`).join('')}</div>
    <div class="finance-panels">
    <section><header><h2>Daily net takings</h2>${link('Breakdown','breakdown')}</header>${intelTrend(days,money)}</section>
    <section><header><h2>Orders by fulfilment</h2>${link('Channel report','channel')}</header>${bars(mix,orders,v=>v.toLocaleString())}</section>
    <section><header><h2>Where net takings go</h2>${link('Sales vs labour','sales-vs-labour')}</header>${bars(costs,net,money)}</section>
    <section><header><h2>Kitchen &amp; delivery</h2>${link('Order performance','order-performance')}</header>
    <div class="intel-service"><div class="intel-ring" style="--share:${deliveries.length?100*onTime/deliveries.length:0}%"><b>${percent(onTime,deliveries.length)}</b></div><div><strong>Within ETA</strong><small>${onTime.toLocaleString()} of ${deliveries.length.toLocaleString()} tracked orders</small></div></div>
    ${[['Cooking time','cook'],['Venue wait','wait'],['Order completion','completed']].map(([label,key])=>`<div class="finance-line"><span>${label} · avg</span><b>${deliveries.length?lgTime(deliveries.reduce((n,o)=>n+o[key],0)/deliveries.length):'—'}</b></div>`).join('')}</section>
    </div><section class="intel-operations"><header><h2>Operational snapshot</h2><small>Latest catalogue, plans and campaign results · independent of trading dates</small></header>
    <div class="finance-kpis">${snapshot.map(([name,value,caption,id],i)=>`<button onclick="rOpenReport('${id}')" style="border-top:3px solid ${palette[i]}"><small>${name}</small><strong>${value}</strong><span>${caption}</span></button>`).join('')}</div></section><details class="intel-summary"><summary>Trading summary · EUR</summary>${measures.map(k=>`<div class="finance-line"><span>${k}</span><b>${money(total(k))}</b></div>`).join('')}</details></section>`;
}
reportsPage=function(){
  if(tabState.reports!=='Dashboards')return financePreviousPage();
  if(intelDashboardView==='home'&&typeof wall.analyticsRecords==='function')
    return '<section class="ir-page">'+intelDashboardTabs()+analyticsDashboard(wall.venue==='all'?'Group Home':'Venue Home')+'</section>';
  if(intelDashboardView==='custom')return '<section class="ir-page">'+intelDashboardTabs()+rFilters()+rDashboard().replace(/<div class="card ai-panel pad">[\s\S]*?<\/small><\/div>/,'')+'</section>';
  return financeDashboard();
};
if(new URLSearchParams(location.search).get('dashboard')==='financial'){
  tabState.reports='Dashboards';navigate('reports');
}
