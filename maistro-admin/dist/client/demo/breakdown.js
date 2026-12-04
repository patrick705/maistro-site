// The ledger supplies sales, orders and costs. Till, tender, VAT and fee
// allocations below are illustrative and are computed in integer cents.
reportCatalog.push({id:'breakdown',title:'Breakdown',domain:'Financial',desc:'Daily takings, costs, payments and till reconciliation.',sources:['Ledger'],metrics:[]});
const bdDate = offset => (wall.groupDate ? wall.groupDate(offset) : new Date(Date.UTC(2026,9,5+offset))).toISOString().slice(0,10);
let bdFrom=bdDate(-6), bdTo=bdDate(0);
const bdMoney = new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'});
function bdRanges(){
  const today=new Date(bdDate(0)+'T00:00:00Z');
  const monthStart=1-today.getUTCDate();
  const previousMonthEnd=new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),0));
  return [['Today',0,0],['Yesterday',-1,-1],['Last 7 days',-6,0],['This week',-(today.getUTCDay()+6)%7,0],
    ['This month',monthStart,0],['Last month',monthStart-previousMonthEnd.getUTCDate(),monthStart-1],['Last 30 days',-29,0]];
}
function bdPreset(i){const [,start,end]=bdRanges()[i];bdFrom=bdDate(start);bdTo=bdDate(end);render();}
function bdToolbar(extra=''){
  const presets=bdRanges().map(([name,start,end],i)=>`<button type="button" aria-pressed="${bdFrom===bdDate(start)&&bdTo===bdDate(end)}" onclick="bdPreset(${i})">${name}</button>`).join('');
  const active=bdRanges().find(([,start,end])=>bdFrom===bdDate(start)&&bdTo===bdDate(end));
  const short=d=>new Intl.DateTimeFormat('en-IE',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(d));
  const label=(active?active[0]+' · ':'')+short(bdFrom)+(bdFrom===bdTo?'':' – '+short(bdTo));
  const wide=document.body.classList.contains('finance-nav-closed');
  const expand=tabState.reports==='Report library'?`<button class="report-width-control" type="button" aria-pressed="${wide}" onclick="reportWidth(this)">${wide?'Show menus':'Expand view'}</button>`:'';
  return `<div class="report-actions"><details class="report-date"><summary aria-label="Change date range">${label}</summary><div class="bd-tools"><div class="bd-presets" aria-label="Trading date presets">${presets}</div><form class="bd-filters" onsubmit="bdApply(this);return false"><label>From<input required type="date" name="start" value="${bdFrom}" max="${bdDate(0)}"></label><label>To<input required type="date" name="end" value="${bdTo}" max="${bdDate(0)}"></label><button>Apply</button></form></div></details><div class="report-options">${extra}</div>${expand}</div>`;
}
function bdDay(offset){
  const old=wall.channel, channels={};
  try {
    for(const c of wall.channels){
      wall.channel=c.name;
      const records=wall.records.filter(wallMatch);
      const d=offset===0?records.reduce((a,r)=>({sales:a.sales+r.sales,orders:a.orders+r.orders,stock:a.stock+r.stock,staff:a.staff+r.staff}),{sales:0,orders:0,stock:0,staff:0}):wall.groupHistory?.(offset);
      if(!d){
        const date=new Date(bdDate(offset)),index=7+(date.getUTCDay()+6)%7;
        const sample=reportLedger.find(r=>r.day===index&&r.channel===c.name);
        if(!sample)return null;
        channels[c.name]=[sample.orders,Math.round(sample.revenue*100),Math.round(sample.food*100),Math.round(sample.revenue*24)];
        continue;
      }
      channels[c.name]=[d.orders,Math.round(d.sales*100),Math.round(d.stock*100),Math.round(d.staff*100)];
    }
  }finally{wall.channel=old;}
  const rows=[];
  const row=(name,n,value,total=false)=>{rows.push({name,n,value,total});return value;};
  const section=name=>rows.push({name,section:true});
  const all=Object.values(channels),sum=(list,i)=>list.reduce((v,r)=>v+r[i],0);
  const sale=(name,keys)=>{const rs=keys.map(k=>channels[k]);return row(name,sum(rs,0),sum(rs,1));};
  section('Food & drinks');
  row('Bar',0,0);sale('Collection',['Voice','Direct online']);sale('Delivery',['Deliveroo','Just Eat','Uber Eats']);sale('Takeaway',['Kiosk','POS']);
  const orders=sum(all,0),food=row('Food & Drinks Total',orders,sum(all,1),true);
  const deliveries=channels.Deliveroo[0]+channels['Just Eat'][0]+channels['Uber Eats'][0];
  const delivery=row('Delivery fee',deliveries,deliveries*350);
  for(const name of ['Bag fee','Driver tip','Discount','Other'])row(name,0,0);
  const tipped=Math.floor(orders/23),tips=row('Tip',tipped,tipped*200);
  for(const name of ['Surcharge','Restaurant service charge','Small order fee'])row(name,0,0);
  const pre=row('Pre-Adjustment Total',null,food+delivery+tips,true);
  section('Adjustments');
  const offers=Math.floor(orders/9),comp=Math.floor(orders/167);
  const discounts=row('Discounts',offers+comp,-offers*180-comp*800);
  rows.push({name:'Promotional discounts',n:offers,value:-offers*180,detail:true},{name:'Comp discounts',n:comp,value:-comp*800,detail:true});
  row('Driver fee',deliveries,-delivery);
  const takings=row('Total Takings',null,pre+discounts-delivery,true);
  const vat=Math.round((takings-tips)*.85/6);
  row('VAT',null,-vat);section('VAT breakdown');row('0.00%',null,0);row('20.00%',null,vat);
  const net=row('Total Takings Net VAT',null,takings-vat,true);
  const stock=row('Actual food cost',null,sum(all,2)),staff=row('Actual labour cost',null,sum(all,3));
  row('Gross profit',null,net-stock-staff,true);
  const theoryFood=row('Theoretical food cost',null,Math.round(food*.26)),theoryStaff=row('Theoretical labour cost',null,Math.round(food*.22));
  row('Theoretical gross profit',null,net-theoryFood-theoryStaff,true);
  const online=channels['Direct online'],je=channels['Just Eat'];
  const cashOnline=Math.floor(online[0]/4),cashJE=Math.floor(je[0]/10);
  section('Service charges breakdown');
  row('Just Eat · online cash',cashJE,cashJE*75);row('Direct online · online cash',cashOnline,cashOnline*70);
  const cashFees=row('Online cash service total',cashJE+cashOnline,cashJE*75+cashOnline*70,true);
  row('Direct online · online',online[0]-cashOnline,(online[0]-cashOnline)*70);
  const onlineFees=row('Online service total',online[0]-cashOnline,(online[0]-cashOnline)*70,true);
  row('Just Eat · Just-Eat',je[0]-cashJE,(je[0]-cashJE)*125);
  const jeFees=row('Just-Eat service total',je[0]-cashJE,(je[0]-cashJE)*125,true);
  const fees=cashFees+onlineFees+jeFees,paid=takings+delivery+fees;
  section('Payments breakdown');
  const tenders=['Card','Corporate','Corporate Invoiced','Deliveroo','Eat Local','Just-Eat','Legacy Online','MOTO','Online','Online cash','Tsfer Botanic','UBER','Voucher','Cash'];
  const counts={Deliveroo:channels.Deliveroo[0],'Just-Eat':je[0]-cashJE,UBER:channels['Uber Eats'][0],Online:online[0]-cashOnline,'Online cash':cashJE+cashOnline,Cash:Math.floor(channels.POS[0]*.37)};
  counts.Card=orders-Object.values(counts).reduce((a,b)=>a+b,0);
  let cumulative=0,allocated=0,cash=0;
  for(const name of tenders){const count=counts[name]||0;cumulative+=count;const amount=orders?Math.round(paid*cumulative/orders)-allocated:0;allocated+=amount;row(name,count,amount);if(name==='Cash'||name==='Online cash')cash+=amount;}
  row('Total payments',null,paid,true);row('Total service fees',null,-fees);row('Net payments',null,paid-fees,true);
  section('Till reconciliation');
  const cashCount=counts.Cash+counts['Online cash'];row('Cash payments',cashCount,cash);
  const petty=Math.floor(cashCount/12);row('Petty cash out',petty,-petty*500);row('Petty cash in',0,0);
  const till=row('Total cash in till',cashCount,cash-petty*500,true);
  row('Cash service fee collected by venue',cashJE+cashOnline,-cashFees);
  const venueCash=row('Venue cash',cashCount,till-cashFees,true);
  row('Till 1',null,venueCash);row('Manager declared cash',null,venueCash,true);
  section('Order status');
  row('Unpaid amount',null,0);row('Refunded amount',0,0);row('Open orders',0,0);row('Completed orders',orders,paid,true);
  row('Comped orders',comp,comp*800);row('Voided orders',0,0);row('Cancelled orders',0,0);
  return rows;
}
function bdReport(){
  const days=[],labels=[],today=Date.parse(bdDate(0));
  for(let t=Date.parse(bdFrom);t<=Date.parse(bdTo);t+=86400000){
    const data=bdDay(Math.round((t-today)/86400000));if(data){days.push(data);labels.push(new Date(t).toISOString().slice(0,10));}
  }
  const header=['Breakdown',...labels.flatMap(d=>[d+' count',d+' EUR']),'Total count','Total EUR'];
  const csv=[header];let body='';
  (days[0]||[]).forEach((item,i)=>{
    if(item.section){body+='<tr class="bd-section"><th colspan="'+header.length+'">'+item.name+'</th></tr>';csv.push([item.name]);return;}
    const values=days.map(d=>d[i]);values.push({n:item.n===null?null:values.reduce((s,v)=>s+v.n,0),value:values.reduce((s,v)=>s+v.value,0)});
    csv.push([item.name,...values.flatMap(v=>[v.n??'',(v.value/100).toFixed(2)])]);
    body+='<tr class="'+(item.total?'bd-total':item.detail?'bd-detail':'')+'"><th scope="row">'+(item.name==='Discounts'?'<button onclick="bdToggle(this)" aria-expanded="false">▸ Discounts</button>':item.name)+'</th>'+values.map(v=>'<td>'+(v.n??'—')+'</td><td>'+bdMoney.format(v.value/100)+'</td>').join('')+'</tr>';
  });
  bdReport.csv=csv;
  return head('Breakdown','EUR',btn('Export CSV','bdExport()','primary','list'))+
    bdToolbar()+
    '<div class="bd-scroll" tabindex="0" aria-label="Daily breakdown"><table><thead><tr><th rowspan="2">Measure</th>'+[...labels,'Total'].map(d=>'<th colspan="2">'+d+'</th>').join('')+'</tr><tr>'+[...labels,'Total'].map(()=>'<th>Count</th><th>Amount</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>';
}
function bdToggle(button){const open=button.getAttribute('aria-expanded')!=='true';button.setAttribute('aria-expanded',open);button.textContent=(open?'▾':'▸')+' Discounts';button.closest('table').classList.toggle('bd-expanded',open);}
function bdApply(form){const from=form.elements.start.value,to=form.elements.end.value;const limit=irReportId==='periodic-reports'?366:31;if(from>to||Date.parse(to)-Date.parse(from)>(limit-1)*86400000){toast('Choose a range of 1–'+limit+' days.');return;}bdFrom=from;bdTo=to;render();}
function bdExport(){mxCsv('Breakdown-'+bdFrom+'-'+bdTo+'.csv',bdReport.csv);}
const bdPreviousDetail=irDetail;
irDetail=function(){return irReportId==='breakdown'?bdReport():bdPreviousDetail();};
if(new URLSearchParams(location.search).get('report')==='breakdown')rOpenReport('breakdown');
