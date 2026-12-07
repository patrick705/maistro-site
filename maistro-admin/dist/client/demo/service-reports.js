// Service reports project the selected trading ledger into operational detail.
const serviceTypes = {
  'tax-vat':['Tax / VAT','Financial'], 'cooking':['Cooking','Kitchen'], 'packing':['Packing','Kitchen'],
  'device-payments':['Device Payments','Financial'], 'hourly-sales':['Hourly Sales','Financial'],
  'hourly-product-sales':['Hourly Product Sales','Menu'], 'product-sales':['Product Sales','Menu'],
  'root-products-sales':['Root Products Sales','Menu'], 'channel-payments':['Channel Payments','Financial'],
  'tags':['Tags','Financial'], 'order-value-changes':['Order Value Changes','Financial'],
  'audit-trail':['Audit Trail','Financial'], 'sales-vs-labour':['Sales vs Labour','Staff'],
  'periodic-reports':['Periodic Reports','Financial']
};
for(const [id,[title,domain]] of Object.entries(serviceTypes))
  reportCatalog.push({id,title,domain,desc:title+' for the selected trading dates.',sources:['Ledger'],metrics:[]});

const serviceOptions={quantity:true,plu:false,net:false,percent:false,period:'Month'};
const serviceSum=a=>a.reduce((s,n)=>s+n,0);
const serviceMoney=n=>bdMoney.format(n/100);
const serviceHours=Array.from({length:24},(_,i)=>(i+8)%24);
const serviceHour=h=>String(h).padStart(2,'0')+':00';
const serviceProducts=['Margherita','Pepperoni','BBQ chicken','Hot classic','Garden pizza','Create your own','Garlic bread','Chicken tenders','Loaded fries','Doughballs','Caesar wrap','Buffalo wings','Lemonade','Cola','Garlic dip','Extra mozzarella','Chilli topping','Side sauce'];
const serviceStaff=['Alex Kelly','Erin Walsh','Sam Murphy','Robin Lee','Casey Byrne','Jamie Quinn'];
let serviceCsv=[];
function serviceReport(id){
  const [title]=serviceTypes[id], opt=serviceOptions;
  const days=[];
  for(let offset=Math.round((Date.parse(bdFrom)-Date.parse(bdDate(0)))/86400000);bdDate(offset)<=bdTo;offset++){
    const ledger=bdDay(offset);
    if(!ledger)continue;
    const map=new Map(ledger.map(r=>[r.name,r]));
    const value=k=>map.get(k).value, count=k=>map.get(k).n;
    const seed=Math.floor(Date.parse(bdDate(offset))/86400000);
    const orders=count('Food & Drinks Total'), food=value('Food & Drinks Total');
    const weights=serviceHours.map((h,i)=>offset===0&&i>((Math.floor(wall.time/3600)+16)%24)?0:(h<8?1:h<11?4:h<15?12:h<17?7:h<22?20:5)*(9+(seed+i)%5));
    const hours=mixSplit(orders,weights);
    const quantities=hours.map((n,h)=>mixSplit(n*2,serviceProducts.map((_,p)=>4+(seed+h*3+p*7)%17)));
    const amounts=hours.map((_,h)=>mixSplit(mixSplit(food,weights)[h],quantities[h].map((q,p)=>q*(p<6?15:p<12?6:2))));
    days.push({date:bdDate(offset),seed,value,count,hours,weights,quantities,amounts});
  }
  serviceCsv=[];
  const dates=days.map(d=>d.date);
  let body='',controls='';
  function table(cols,rows){
    serviceCsv.push(cols,...rows,[]);
    body+='<div class="bd-scroll" tabindex="0"><table><thead><tr>'+cols.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr class="'+(r[0]==='Total'?'bd-total':'')+'"><th scope="row">'+r[0]+'</th>'+r.slice(1).map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  }
  function toggle(key,on,off){controls+='<button type="button" aria-pressed="'+opt[key]+'" onclick="serviceOptions.'+key+'=!serviceOptions.'+key+';render()">'+(opt[key]?on:off)+'</button>';}
  function daily(label,fn,fmt=serviceMoney,reduce=serviceSum){
    const vals=days.map(fn);return [label,...vals.map(fmt),fmt(vals.length?reduce(vals):0)];
  }
  const total=k=>serviceSum(days.map(d=>d.value(k)));
  const num=n=>n.toLocaleString('en-IE');
  if(id==='tax-vat'){
    toggle('percent','Hide %','Show %');
    const mix=mixData(), rows=[0,20].map(rate=>[rate+'%',...[1,2,3,4,0].map(j=>serviceSum(mix.rows.map((r,i)=>mixDepartments[i][2]===rate?r[j]:0)))]);
    const totals=rows[0].slice(1).map((v,i)=>v+rows[1][i+1]);
    table(['VAT rate','Gross before discount','Discounts','Gross sales','VAT','Net sales'],[...rows,['Total',...totals]].map(([label,...vals])=>[label,...vals.map((n,i)=>serviceMoney(n)+(opt.percent?' · '+(totals[i]?100*n/totals[i]:0).toFixed(1)+'%':''))]));
  }else if(id.includes('product-sales')||id==='root-products-sales'){
    const hourly=id.startsWith('hourly'),root=id.startsWith('root');
    toggle('quantity','Quantity · switch to value','Value · switch to quantity');toggle('plu','Hide PLU','Show PLU');
    const fmt=opt.quantity?num:serviceMoney, field=opt.quantity?'quantities':'amounts';
    const rows=serviceProducts.slice(0,root?14:undefined).map((name,p)=>{
      const values=hourly?serviceHours.map((_,h)=>serviceSum(days.map(d=>d[field][h][p]))):days.map(d=>serviceSum(d[field].map(hour=>hour[p])));
      return [name,...(opt.plu?[String(710001+p)]:[]),...values.map(fmt),fmt(serviceSum(values))];
    });
    table(['Product',...(opt.plu?['PLU']:[]),...(hourly?serviceHours.map(serviceHour):dates),'Total'],rows);
  }else if(id==='cooking'||id==='packing'){
    const cooking=id==='cooking',names=cooking?serviceProducts.slice(0,12):serviceStaff;
    const rows=[];
    names.forEach((name,i)=>{
      const stats=days.map(d=>{
        const count=cooking?serviceSum(d.quantities.map(h=>h[i])):mixSplit(d.count('Food & Drinks Total'),serviceStaff.map((_,j)=>6+(d.seed+j)%7))[i];
        const min=cooking?3+i%3:1,max=min+3+(d.seed+i)%4;
        const duration=count===1?min:Math.round(count*(min+max)/2);
        return {count,min:count?min:0,max:count===1?min:count?max:0,duration};
      });
      const n=serviceSum(stats.map(s=>s.count)),t=serviceSum(stats.map(s=>s.duration)),active=stats.filter(s=>s.count);
      rows.push([name,...dates.map(()=>''),'']);
      for(const [label,key,all] of [['Total minutes','duration',t],['Average minutes','avg',n?t/n:0],['Minimum minutes','min',active.length?Math.min(...active.map(s=>s.min)):0],['Maximum minutes','max',Math.max(0,...stats.map(s=>s.max))],['Count','count',n]])
        rows.push([label,...stats.map(s=>key==='avg'?(s.count?s.duration/s.count:0).toFixed(1):num(s[key])),key==='avg'?all.toFixed(1):num(all)]);
    });
    table([cooking?'Menu item':'Packing team',...dates,'Period'],rows);
  }else if(id==='hourly-sales'){
    toggle('net','Net · switch to gross','Gross · switch to net');
    const values=days.map(d=>mixSplit(d.value(opt.net?'Total Takings Net VAT':'Total Takings'),d.weights));
    function pair(n,v){return num(n)+' · '+serviceMoney(v);}
    function hourRow(label,counts,amounts){const n=serviceSum(counts),v=serviceSum(amounts);return [label,...counts.map((c,i)=>pair(c,amounts[i])),pair(n,v),pair(Math.round(n/(days.length||1)),v/(days.length||1))];}
    table(['Hour · orders / sales',...dates,'Total','Daily average'],[...serviceHours.map((h,i)=>hourRow(serviceHour(h),days.map(d=>d.hours[i]),values.map(row=>row[i]))),hourRow('Total',days.map(d=>serviceSum(d.hours)),values.map(serviceSum))]);
  }else if(id==='channel-payments'){
    const channels=[['POS & kiosk · card','Card'],['POS · cash','Cash'],['Direct · online','Online'],['Direct / partner · cash','Online cash'],['Deliveroo','Deliveroo'],['Just Eat','Just-Eat'],['Uber Eats','UBER']];
    function pairs(label,keys){const counts=days.map(d=>serviceSum(keys.map(k=>d.count(k)))),values=days.map(d=>serviceSum(keys.map(k=>d.value(k))));return [label,...[...values,serviceSum(values)].map((v,i)=>serviceMoney(v)+' ('+(counts[i]??serviceSum(counts))+')')];}
    table(['Channel / tender',...dates,'Total'],[...channels.map(([l,k])=>pairs(l,[k])),pairs('Total',channels.map(r=>r[1]))]);
  }else if(id==='device-payments'){
    const rows=[['Cash payments',total('Cash payments'),0],['Cash in',total('Petty cash in'),0],['Cash out',total('Petty cash out'),0],['Cash total',total('Total cash in till'),0],['Card',total('Card'),0],...['Online','Deliveroo','Just-Eat','UBER'].map(k=>[k,0,total(k)])];
    rows.push(['Total',rows[3][1]+rows[4][1],serviceSum(rows.map(r=>r[2]))]);
    table(['Payment','Till','Online device','Combined'],rows.map(([l,a,b])=>[l,serviceMoney(a),serviceMoney(b),serviceMoney(a+b)]));
  }else if(id==='tags'){
    const rows=[];for(const [label,k] of [['Promotion applied','Promotional discounts'],['Manager comp','Comp discounts'],['Customer tipped','Tip']]){
      rows.push(daily(label+' · count',d=>d.count(k),num),daily(label+' · amount',d=>Math.abs(d.value(k))));
    }table(['Order tag',...dates,'Total'],rows);
  }else if(id==='sales-vs-labour'){
    const net=total('Total Takings Net VAT'), labour=total('Actual labour cost'),pct=n=>(net?100*n/net:0).toFixed(2)+'%';
    table(['Measure','Period'],[['Net sales',serviceMoney(net)],['Total labour cost',serviceMoney(labour)],['Labour cost / net sales',pct(labour)]]);
    const names=['Kitchen','Floor','Drivers','Management'],costs=mixSplit(labour,[39,27,19,15]);
    table(['Staff department','Labour cost','% of net sales'],[...names.map((n,i)=>[n,serviceMoney(costs[i]),pct(costs[i])]),['Total',serviceMoney(labour),pct(labour)]]);
  }else if(id==='periodic-reports'){
    controls+='<label>Group by<select onchange="serviceOptions.period=this.value;render()">'+['Day','Week','Month'].map(p=>'<option '+(p===opt.period?'selected':'')+'>'+p+'</option>').join('')+'</select></label>';
    const groups=new Map();
    for(const d of days){const dt=new Date(d.date);dt.setUTCDate(dt.getUTCDate()-(dt.getUTCDay()+6)%7);
      const key=opt.period==='Month'?d.date.slice(0,7):opt.period==='Week'?dt.toISOString().slice(0,10):d.date;
      const vals=[d.count('Food & Drinks Total'),...['Food & Drinks Total','Total payments','Total service fees','Net payments','20.00%','Total Takings Net VAT'].map(d.value)];
      groups.set(key,vals.map((v,i)=>v+(groups.get(key)?.[i]||0)));
    }
    table([opt.period,'Orders','Food & drinks','Payments','Service fees','Payments after fees','VAT','Net takings','Average net','Average food & drinks'],[...groups].reverse().map(([k,[n,...v]])=>[k,num(n),...v.map(serviceMoney),serviceMoney(v[5]/(n||1)),serviceMoney(v[0]/(n||1))]));
  }else{
    const audit=id==='audit-trail',rows=[];
    for(const d of [...days].reverse()){
      const n=Math.min(12,Math.ceil(d.count('Food & Drinks Total')/80));
      for(let i=0;i<n;i++){const index=d.seed+i,order='#'+d.seed+'-'+(i+1),staff=serviceStaff[index%serviceStaff.length],item=serviceProducts[index%serviceProducts.length],before=1200+index*39%3200,after=before+(i%3===0?-250:350);
        const stamp=d.date+' '+serviceHour(8+Math.floor((i+1)*(d.date===bdDate(0)?((Math.floor(wall.time/3600)+16)%24):14)/(n+1))).slice(0,3)+'00';
        rows.push(audit?[stamp,item,1+i%2,staff,order,'POS']:[stamp,order,staff,serviceMoney(before),serviceMoney(after),serviceMoney(after-before)]);
      }
    }table(audit?['Deleted at','Item','Qty','Deleted by','Order','Source']:['Changed at','Order','Changed by','Before','After','Change'],rows);
  }
  if(['device-payments','tax-vat','sales-vs-labour'].includes(id)){
    const metrics={
      'device-payments':['Cash payments','Card','Online','Deliveroo','Just-Eat','UBER','Total payments'],
      'tax-vat':['Food & Drinks Total','Discounts','Total Takings','20.00%','Total Takings Net VAT'],
      'sales-vs-labour':['Total Takings Net VAT','Actual labour cost','Actual food cost','Gross profit']
    }[id];
    table(['Trading date',...metrics],days.map(d=>[d.date,...metrics.map(k=>serviceMoney(d.value(k)))]));
  }
  if(id==='periodic-reports'){
    controls+='<button type="button" onclick="serviceHistory(90)">Last 90 days</button><button type="button" onclick="serviceHistory(365)">Last 12 months</button>';
  }
  return reportHeader(title,'EUR',btn('Export CSV','serviceExport()','primary','list'))+bdToolbar(controls)+body;
}
function serviceHistory(days){bdFrom=bdDate(1-days);bdTo=bdDate(0);render();}
function serviceExport(){mxCsv(irReportId+'-'+bdFrom+'-'+bdTo+'.csv',serviceCsv);}
const servicePriorDetail=irDetail;
irDetail=function(){return serviceTypes[irReportId]?serviceReport(irReportId):servicePriorDetail();};
const serviceLinkedReport=new URLSearchParams(location.search).get('report');
if(serviceTypes[serviceLinkedReport])rOpenReport(serviceLinkedReport);
const serviceOpenReport=rOpenReport;
rOpenReport=function(id){
  if(id!=='periodic-reports' && Date.parse(bdTo)-Date.parse(bdFrom)>30*86400000)bdFrom=new Date(Date.parse(bdTo)-6*86400000).toISOString().slice(0,10);
  return serviceOpenReport(id);
};
