function reportWidth(button){
  const closed=document.body.classList.toggle('finance-nav-closed');
  button.setAttribute('aria-pressed',String(closed));
  button.textContent=closed?'Show menus':'Expand view';
  try{sessionStorage.setItem('finance-menu',closed?'closed':'open');}catch{}
}
// Repeat complete trading days by weekday for the older operations ledger.
function datedRows(prior=false){
  const rows=[],first=Date.parse(bdFrom),last=Date.parse(bdTo),day=86400000;
  for(let t=first;t<=last;t+=day){
    const stamp=t-(prior?last-first+day:0),date=new Date(stamp);
    const index=7+(date.getUTCDay()+6)%7;
    const factor=.88+((Math.floor(stamp/day)*13)%27)/100;
    for(const source of reportLedger.filter(r=>r.day===index&&(reportState.channel==='All channels'||reportState.channel===r.channel))){
      const row={...source,date:date.toISOString().slice(0,10)};
      for(const field of ['orders','delivery','lateKitchen','onTime'])row[field]=Math.round(source[field]*factor);
      for(const field of ['revenue','food','fees','discounts','refunds','prepMinutes','deliveryMinutes'])row[field]=source[field]*factor;
      for(const sale of (typeof entryBook==='undefined'?[]:entryBook.sales).filter(o=>o.date===row.date&&o.channel===row.channel&&(wall.venue==='all'||o.venue===wall.venue))){
        row.orders++;row.revenue+=sale.amount;row.food+=sale.food;row.fees+=sale.fees;
      }
      rows.push(row);
    }
  }
  return rows;
}
function datedReportDetail(r){
  // The initial navigation render may run before the trading report scripts load.
  if(typeof bdToolbar!=='function')return '';
  const snapshot=!r.metrics.length;
  const previousRows=rRows;
  let content,metrics;
  try{
    rRows=datedRows;
    const c=rCalc();
    metrics=r.metrics.map(k=>'<div><span>'+reportMetrics[k].title+'</span><strong>'+rFormat(k,c[k])+'</strong></div>').join('');
    content=irContent(r.id);
  }finally{rRows=previousRows;}
  const extra=snapshot?'':'<label>Channel<select onchange="reportState.channel=this.value;render()">'+['All channels',...channelDefs.map(c=>c[0])].map(c=>'<option '+(reportState.channel===c?'selected':'')+'>'+c+'</option>').join('')+'</select></label>';
  const rows=datedRows().reduce((days,row)=>{
    const d=days.get(row.date)||[0,0,0,0];d[0]+=row.orders;d[1]+=row.revenue;d[2]+=row.food;d[3]+=row.delivery;days.set(row.date,d);return days;
  },new Map());
  return reportHeader(r.title,'EUR',btn('Export CSV','irExport()','primary','list')+(snapshot?'':btn('Add to dashboard',"rAddReport('"+r.id+"')",'','plus')))+bdToolbar(extra)+'<div class="ir-metrics">'+metrics+'</div><section class="ir-document" id="ir-report-table">'+(snapshot?'<h3>Current workspace snapshot</h3>':'')+content+'<h3>Trading activity for selected dates</h3>'+rTable(['Trading date','Orders','Sales','Recipe cost','Deliveries'],[...rows].map(([date,d])=>[date,d[0],money(d[1]),money(d[2]),d[3]]))+'</section>';
}


function reportHeader(title, currency, actions){
  const expanded=document.body.classList.contains('maistro-fullscreen');
  return `<header class="report-heading" aria-label="${esc(title)}">
    <strong class="report-name">${esc(title)}</strong><small>${esc(currency)}</small>
    <div class="report-commands">${actions}</div>
    <button type="button" class="btn report-expand" aria-pressed="${expanded}" onclick="maistroToggleScreen()">${expanded?'Restore view':'Expand report'}</button>
  </header>`;
}
