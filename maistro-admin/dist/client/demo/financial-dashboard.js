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
let financeCustom=false;
function financeDashboard(){
  const days=[];
  for(let offset=Math.round((Date.parse(bdFrom)-Date.parse(bdDate(0)))/86400000);bdDate(offset)<=bdTo;offset++){
    const ledger=bdDay(offset);
    if(ledger)days.push({date:bdDate(offset),values:new Map(ledger.map(row=>[row.name,row]))});
  }
  const total=(key,field='value')=>days.reduce((sum,d)=>sum+d.values.get(key)[field],0);
  const net=total('Total Takings Net VAT'), labour=total('Actual labour cost'),profit=total('Gross profit');
  const percent=v=>net?(100*v/net).toFixed(1)+'%':'—';
  const money=n=>bdMoney.format(n/100);
  const kpis=[['Net takings',money(net),'breakdown'],['Gross profit',money(profit),'breakdown'],['Gross margin',percent(profit),'breakdown'],['Labour / net sales',percent(labour),'sales-vs-labour']];
  const measures=['Food & Drinks Total','Discounts','Total Takings','VAT','Total Takings Net VAT','Actual food cost','Actual labour cost','Gross profit'];
  const nav='<div class="ir-tabs"><button type="button" aria-expanded="'+!document.body.classList.contains('finance-nav-closed')+'" onclick="financeToggle(this)">Side menu</button><button onclick="tabState.reports=\'Report library\';navigate(\'reports\')">Reports</button><button onclick="financeCustom=true;render()">My dashboards</button></div>';
  const trend=days.map(d=>d.values.get('Total Takings Net VAT').value),peak=Math.max(1,...trend);
  return '<section class="ir-page finance-page">'+nav+'<header class="finance-head"><h1>Financial dashboard</h1><small>EUR</small><details><summary>'+bdFrom+' – '+bdTo+'</summary>'+bdToolbar()+'</details></header><div class="finance-kpis">'+kpis.map(([name,value,report])=>'<button onclick="rOpenReport(\''+report+'\')"><small>'+name+'</small><strong>'+value+'</strong></button>').join('')+'</div><div class="finance-panels"><section><h2>Daily net takings</h2><div class="finance-bars">'+days.map((d,i)=>'<div><span>'+d.date.slice(5)+'</span><i style="width:'+100*trend[i]/peak+'%"></i><b>'+money(trend[i])+'</b></div>').join('')+'</div></section><section><h2>Trading summary</h2>'+measures.map(k=>'<div class="finance-line"><span>'+k+'</span><b>'+money(total(k))+'</b></div>').join('')+'</section></div></section>';
}
reportsPage=function(){
  if(tabState.reports!=='Dashboards')return financePreviousPage();
  if(financeCustom)return '<button onclick="financeCustom=false;render()">Financial dashboard</button>'+financePreviousPage();
  return financeDashboard();
};
if(new URLSearchParams(location.search).get('dashboard')==='financial'){
  tabState.reports='Dashboards';navigate('reports');
}
