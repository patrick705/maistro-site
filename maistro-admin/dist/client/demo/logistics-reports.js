const logisticsTitles={
 'delivery-map':'Map','cashout-history':'Cashout History','order-performance':'Order Performance',
 'driver-performance':'Driver Performance','hours-vs-runs':'Hours vs Runs','driver-tips':'Driver Tips'
};
// Bring the original driver reports into the same section as the map.
irGroups.splice(irGroups.findIndex(([name])=>name==='Drivers'),1,['Logistics','driver','Delivery areas, driver shifts and order performance']);
const originalDriverReports=reportCatalog.filter(r=>r.domain==='Drivers');
originalDriverReports.forEach(r=>{r.domain='Logistics';reportCatalog.splice(reportCatalog.indexOf(r),1);});
for(const [id,title] of Object.entries(logisticsTitles)){
  reportCatalog.push({id,title,domain:'Logistics',desc:title,sources:['Dispatch ledger'],metrics:[]});
}
reportCatalog.push(...originalDriverReports);
const lgDrivers=['Alex Flynn','Casey Ward','Erin Kelly','Jamie Lee','Robin Shaw','Sam Byrne'];
const lgAreas=londonStores.map(store=>store.name);
const lgServices=['Direct','Just Eat','Uber Eats','Deliveroo'];
const lgDays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const lgState={driver:'All drivers',service:'All services',weekday:'All days',map:'Heatmap',metric:'Orders',area:0,order:'Stats',shift:'Hours',tips:'Summary'};
let lgCsv=[];
function lgSelect(key,options){
  return '<select aria-label="'+options[0]+'" onchange="lgState.'+key+'=this.value;render()">'+options.map(x=>'<option '+(x===lgState[key]?'selected':'')+'>'+x+'</option>').join('')+'</select>';
}
function lgTabs(key,options){
  return '<div class="lg-tabs">'+options.map(x=>'<button aria-pressed="'+(x===lgState[key])+'" onclick="lgState.'+key+'=\''+x+'\';render()">'+x+'</button>').join('')+'</div>';
}
const lgCurrency=new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'});
const lgMoney=cents=>lgCurrency.format(cents/100);
const lgTime=s=>{const n=Math.round(Math.abs(s));return (s<0?'−':'')+Math.floor(n/60)+'m '+String(n%60).padStart(2,'0')+'s';};
const lgStamp=t=>new Date(t).toISOString().slice(0,16).replace('T',' ');
function lgRecords(filters=lgState){
  const orders=[],shifts=[];
  for(let day=Date.parse(bdFrom);day<=Date.parse(bdTo);day+=86400000){
    const seed=day/86400000, weekday=new Date(day).getUTCDay();
    if(filters.weekday!=='All days'&&filters.weekday!==lgDays[weekday])continue;
    for(let d=0;d<lgDrivers.length;d++){
      const driver=lgDrivers[d];
      if(filters.driver!=='All drivers'&&filters.driver!==driver)continue;
      const start=day+(8+d*1.1)*3600000,shiftOrders=[];
      const n=8+(seed+d*3)%10;
      let departure=start;
      for(let j=0;j<n;j++){
        const key=seed*31+d*47+j*17,area=(key+Math.floor(j/3))%10;
        const service=lgServices[(key+d+j)%4],cook=150+key%390,wait=90+key%760,track=35+key%95,road=210+key%680,door=20+key%100;
        const completed=cook+wait+track+road+door;
        const o={id:'#'+seed+'-'+d+'-'+(j+1),driver,service,area,at:departure,done:departure+completed*1000,cook,wait,track,road,door,completed,eta:1500+key%600,km:(50+key%390)/100,items:1+key%7,amount:950+key%3200,tip:key%3?0:100+key%430,positive:key%9===0,negative:key%41===0,missed:key%67===0,leg:seed+'-'+d+'-'+Math.floor(j/2)};
        departure=o.done+120000;
        if(o.done>Date.now())break;
        if(londonStores.some(store=>store.id===wall.venue)&&londonStores[area].id!==wall.venue)continue;
        shiftOrders.push(o);
        if(filters.service==='All services'||service===filters.service)orders.push(o);
      }
      if(shiftOrders.length)shifts.push({driver,start,end:shiftOrders.at(-1).done,weekday,orders:shiftOrders});
    }
  }
  for(const o of (typeof entryBook==='undefined'?[]:entryBook.deliveries||[])){
    const weekday=new Date(o.date+'T12:00:00Z').getUTCDay();
    if(o.date<bdFrom||o.date>bdTo||(wall.venue!=='all'&&londonStores.some(s=>s.id===wall.venue)&&londonStores[o.area].id!==wall.venue)||(filters.weekday!=='All days'&&lgDays[weekday]!==filters.weekday)||(filters.driver!=='All drivers'&&o.driver!==filters.driver))continue;
    const shift=shifts.find(s=>s.driver===o.driver&&lgStamp(s.start).slice(0,10)===o.date);
    if(shift){shift.orders.push(o);shift.start=Math.min(shift.start,o.at);shift.end=Math.max(shift.end,o.done);}
    else shifts.push({driver:o.driver,start:o.at,end:o.done,weekday,orders:[o]});
    if(filters.service==='All services'||filters.service===o.service)orders.unshift(o);
  }
  return {orders,shifts};
}
function lgReport(id){
  const money=lgMoney, state=lgState;
  const {orders,shifts}=lgRecords();
  const sum=(rows,k)=>rows.reduce((n,r)=>n+Number(r[k]),0);
  const mean=(rows,k)=>sum(rows,k)/(rows.length||1);
  const legs=rows=>new Set(rows.map(r=>r.leg)).size;
  lgCsv=[];
  function table(title,cols,rows){
    lgCsv.push([title],cols,...rows,[]);
    return '<section class="lg-section"><h3>'+title+'</h3><div class="bd-scroll" tabindex="0"><table><thead><tr>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>i?'<td>'+v+'</td>':'<th scope="row">'+v+'</th>').join('')+'</tr>').join('')+'</tbody></table></div></section>';
  }
  const filters=lgSelect('driver',['All drivers',...lgDrivers])+lgSelect('weekday',['All days',...lgDays]);
  const allFilters=filters+lgSelect('service',['All services',...lgServices]);
  let body='',controls=allFilters;
  const orderRows=rows=>rows.map(o=>[o.id,lgStamp(o.at),o.driver,o.service,lgAreas[o.area],money(o.amount),lgTime(o.completed),lgTime(o.completed-o.eta)]);
  const orderCols=['Order','Placed (UTC)','Driver','Service','Area','Value','Completion','ETA delta'];
  if(id==='delivery-map'){
    const areas=lgAreas.map((name,i)=>{const a=orders.filter(o=>o.area===i);return {name,i,n:a.length,value:sum(a,'amount')};}).filter(a=>!londonStores.some(s=>s.id===wall.venue)||londonStores[a.i].id===wall.venue);
    if(!areas.some(a=>a.i===state.area))state.area=areas[0].i;
    const revenue=state.metric==='Revenue',key=revenue?'value':'n';
    const peak=Math.max(1,...areas.map(a=>a[key])),total=sum(areas,key);
    body=lgTabs('map',['Heatmap','Order pins','Delivery configuration']);
    const config=state.map==='Delivery configuration';
    body+=londonMap(areas,key,config,orders);
    const a=areas.find(a=>a.i===state.area);
    if(state.map==='Order pins')body+=table(a.name+' orders',orderCols,orderRows(orders.filter(o=>o.area===state.area)));
    else table(config?'Delivery configuration':'Busiest areas',config?['Area','Delivery area','Surcharge']:['Area','Orders','Revenue','Share'],areas.sort((a,b)=>b[key]-a[key]).map(a=>config?[a.name,'Within delivery area',money([2,7,9].includes(a.i)?150:0)]:[a.name,a.n,money(a.value),(total?100*a[key]/total:0).toFixed(1)+'%']));
  }else if(id==='order-performance'){
    body=lgTabs('order',['Stats','Orders']);
    if(state.order==='Orders')body+=table('Delivery orders',orderCols,orderRows(orders));
    else{
      const times=[['Cooking','cook'],['Waiting in venue','wait'],['Wait to tracked delivery','track'],['Tracked delivery','road'],['Waiting on customer','door'],['Order completion','completed']];
      body+=table('Time metrics',['Stage','Average'],[...times.map(([name,k])=>[name,lgTime(mean(orders,k))]),['Delivery time',lgTime(mean(orders,'track')+mean(orders,'road')+mean(orders,'door'))]]);
      body+=table('Statistics',['Measure','Total','Average per order'],[['Orders',orders.length,'—'],['Drivers',new Set(orders.map(o=>o.driver)).size,'—'],['Distance',sum(orders,'km').toFixed(2)+' km',mean(orders,'km').toFixed(2)+' km'],['Significant items',sum(orders,'items'),mean(orders,'items').toFixed(1)],['Delivery legs',legs(orders),'—']]);
      const on=orders.filter(o=>o.completed<=1800).length,early=orders.filter(o=>o.completed<=o.eta).length;
      body+=table('Target and ETA fulfilment',['Result','Orders','Share'],[['Within 30 minutes',on],['Missed 30 minutes',orders.length-on],['By ETA',early],['After ETA',orders.length-early]].map(([l,n])=>[l,n,(100*n/(orders.length||1)).toFixed(1)+'%']));
    }
  }else if(id==='driver-performance'){
    body=table('Driver comparisons',['Driver','Legs','Orders','Avg items','Avg ETA delta','Late orders','Avg late time','Driver waits on kitchen','Kitchen waits on driver','Assigned to left','Left to tracking','Tracking to customer','At door','Delivery time','Forgotten events','Positive reviews','Negative reviews'],lgDrivers.flatMap(driver=>{
      const a=orders.filter(o=>o.driver===driver);if(!a.length)return [];
      const late=a.filter(o=>o.completed>o.eta);
      return [[driver,legs(a),a.length,mean(a,'items').toFixed(1),lgTime(mean(a,'completed')-mean(a,'eta')),late.length,lgTime(mean(late,'completed')-mean(late,'eta')),lgTime(mean(a,'wait')*.35),lgTime(mean(a,'wait')*.65),lgTime(mean(a,'wait')),lgTime(mean(a,'track')),lgTime(mean(a,'road')),lgTime(mean(a,'door')),lgTime(mean(a,'track')+mean(a,'road')+mean(a,'door')),sum(a,'missed'),sum(a,'positive'),sum(a,'negative')]];
    }));
  }else if(id==='driver-tips'){
    body=lgTabs('tips',['Summary','Raw data']);
    const tips=orders.filter(o=>o.tip);
    body+=state.tips==='Summary'?table('Driver tips summary',['Driver','Tipped orders','Tips','Average tip'],lgDrivers.map(driver=>{const a=tips.filter(o=>o.driver===driver);return [driver,a.length,money(sum(a,'tip')),money(mean(a,'tip'))];}).filter(r=>r[1])):table('Tip transactions',['Order','Date (UTC)','Driver','Service','Tip'],tips.map(o=>[o.id,lgStamp(o.done),o.driver,o.service,money(o.tip)]));
  }else{
    controls=filters;
    const listed=[...shifts].sort((a,b)=>b.end-a.end);
    if(id==='cashout-history')body=table('Cashout history',['Date (UTC)','Driver','Orders','Total order value'],listed.filter(s=>lgStamp(s.end).slice(0,10)<bdDate(0)).map(s=>[lgStamp(s.end),s.driver,s.orders.length,money(sum(s.orders,'amount'))]));
    else{
      body=lgTabs('shift',['Hours','Runs']);
      if(state.shift==='Hours')body+=table('Driver attendance',['Driver','Start (UTC)','End (UTC)','Hours','Standard rate','Overtime rate','Sunday rate','Bank holiday rate','Pay'],listed.map(s=>{const hours=(s.end-s.start)/3600000,rate=s.weekday===0?1800:1500;return [s.driver,lgStamp(s.start),lgStamp(s.end),hours.toFixed(2),money(1500),money(2250),money(1800),money(3000),money(Math.min(hours,8)*rate+Math.max(hours-8,0)*2250)];}));
      else body+=table('Runs by shift',['Date','Driver','Runs','Orders','Hours','Runs per hour','Distance'],listed.map(s=>{const hours=(s.end-s.start)/3600000;return [lgStamp(s.start).slice(0,10),s.driver,legs(s.orders),s.orders.length,hours.toFixed(2),(legs(s.orders)/hours).toFixed(2),sum(s.orders,'km').toFixed(1)+' km'];}));
    }
  }
  return reportHeader(logisticsTitles[id],'London · GBP',btn('Export CSV','lgExport()','primary','list'))+bdToolbar(controls)+body;
}
function lgExport(){mxCsv(irReportId+'-'+bdFrom+'-'+bdTo+'.csv',lgCsv);}
const lgPreviousDetail=irDetail;
irDetail=function(){return logisticsTitles[irReportId]?lgReport(irReportId):lgPreviousDetail();};
const lgLink=new URLSearchParams(location.search).get('report');
if(logisticsTitles[lgLink])rOpenReport(lgLink);
