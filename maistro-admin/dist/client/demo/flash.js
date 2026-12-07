let flashVenue='all',flashCsv=[],flashExpanded=false;
const flashFees=['Delivery fee','Restaurant service charge','Tip','Surcharge','Small order fee'];
const flashColors=['#28c9b7','#f38a36','#61a7f0','#edb937','#ac82e9','#ed6d87','#58c398','#66cadd'];
const flashMoney=c=>bdMoney.format(c/100);
function flashData(){
  const days=[],fees={},sources={},payments={};
  const previous=wall.venue;
  try{
    wall.venue=flashVenue;
    for(let t=Date.parse(bdFrom);t<=Date.parse(bdTo);t+=86400000){
      const offset=Math.round((t-Date.parse(bdDate(0)))/86400000);
      const rows=bdDay(offset);
      if(!rows)continue;
      const items=new Map(rows.map(r=>[r.name,r]));
      const val=k=>items.get(k).value;
      let adjustments=0;
      for(const key of flashFees){
        const r=items.get(key),f=fees[key]||=[0,0];
        f[0]+=r.n;f[1]+=r.value;adjustments+=r.value;
      }
      const food=val('Food & Drinks Total'),discount=-val('Discounts'),vat=-val('VAT');
      const gross=food+adjustments-discount,net=gross-vat;
      days.push({date:bdDate(offset),food,adjustments,discount,gross,vat,net,paid:val('Total payments'),orders:items.get('Completed orders').n});
      const weights={};
      for(const r of wall.analyticsRecords(offset)){
        if(flashVenue==='all'||r.venue===flashVenue)weights[r.channel]=(weights[r.channel]||0)+Math.round(r.sales*100);
      }
      const portions=mixSplit(net,Object.values(weights));
      Object.keys(weights).forEach((k,i)=>sources[k]=(sources[k]||0)+portions[i]);
      for(const r of rows.slice(rows.findIndex(r=>r.name==='Payments breakdown')+1,rows.findIndex(r=>r.name==='Total payments')))
        payments[r.name]=(payments[r.name]||0)+r.value;
    }
  }finally{wall.venue=previous;}
  return {days,fees,sources,payments};
}
function flashMix(title,values){
  const sorted=Object.entries(values).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  const total=sorted.reduce((s,[,v])=>s+v,0);let end=0;
  const stops=[],legend=sorted.map(([label,value],i)=>{
    const color=flashColors[i%flashColors.length],start=end;end+=100*value/total;
    stops.push(color+' '+start+'% '+end+'%');
    flashCsv.push([title,label,flashMoney(value),(end-start).toFixed(1)+'%']);
    return '<li><i style="background:'+color+'"></i><span>'+esc(label)+'</span><b>'+flashMoney(value)+'</b><small>'+Math.round(end-start)+'%</small></li>';
  }).join('');
  return '<section class="card"><h3>'+title+'</h3><div class="fl-mix"><div aria-hidden="true" class="fl-ring" style="background:'+(stops.length?'conic-gradient('+stops.join(',')+')':'#8997a0')+'"></div><ul>'+ (legend||'No sales in this period')+'</ul></div></section>';
}
function flashTrend(days){
  const keys=[['food','Food & Drinks'],['gross','Gross'],['net','Net']];
  const max=Math.max(1,...days.flatMap(d=>keys.map(([k])=>d[k])));
  const x=i=>days.length===1?500:8+984*i/Math.max(1,days.length-1);
  const y=v=>150-140*v/max;
  const series=keys.map(([k],j)=>{
    const color=flashColors[j],points=days.map((d,i)=>x(i)+','+y(d[k])).join(' ');
    return '<polyline fill="none" stroke="'+color+'" stroke-width="3" vector-effect="non-scaling-stroke" points="'+points+'"/>'+days.map((d,i)=>'<circle fill="'+color+'" cx="'+x(i)+'" cy="'+y(d[k])+'" r="3"><title>'+d.date+' · '+flashMoney(d[k])+'</title></circle>').join('');
  }).join('');
  return '<section class="card fl-trend"><header><h3>Sales</h3><button onclick="flashExpanded=!flashExpanded;render()" aria-expanded="'+flashExpanded+'">'+(flashExpanded?'Collapse chart':'Expand chart')+'</button></header><svg role="img" aria-label="Daily food and drinks, gross and net sales" viewBox="0 0 1000 160" preserveAspectRatio="none" style="height:'+(flashExpanded?'45vh':'180px')+'">'+series+'</svg><div class="fl-axis"><span>'+bdFrom+'</span><span>'+bdTo+'</span></div><div class="fl-legend">'+keys.map(([,name],i)=>'<span><i style="background:'+flashColors[i]+'"></i>'+name+'</span>').join('')+'</div></section>';
}
function flashReport(){
  const {days,fees,sources,payments}=flashData();
  const sum=k=>days.reduce((s,d)=>s+d[k],0),orders=sum('orders');
  flashCsv=[['Flash',bdFrom,bdTo,flashVenue],['Measure','Total','Per accepted order']];
  const cards=[['Food & Drinks','food'],['Adjustments','adjustments'],['Discounts','discount'],['Gross','gross'],['VAT','vat'],['Net','net'],['Payments','paid'],['Accepted orders','orders'],['Rejected orders',null]].map(([label,key])=>{
    const amount=key?sum(key):null,value=key==='orders'?orders.toLocaleString():key?flashMoney(amount):'—';
    const detail=key===null?'Rejections aren’t recorded':!['adjustments','orders'].includes(key)&&orders?flashMoney(amount/orders)+' avg':'';
    flashCsv.push([label,value,detail]);return '<section class="card"><h3>'+label+'</h3><strong>'+value+'</strong><small>'+detail+'</small></section>';
  }).join('');
  const aggregate=group=>Object.fromEntries(Object.entries(group).map(([label,keys])=>[label,keys.reduce((s,k)=>s+(sources[k]||0),0)]));
  const partners=['Deliveroo','Just Eat','Uber Eats'];
  const platforms=aggregate({Integration:partners,POS:['POS'],Kiosk:['Kiosk'],'Direct online':['Direct online'],Voice:['Voice']});
  const services=aggregate({Delivery:partners,Takeaway:['POS','Kiosk'],Collection:['Direct online','Voice']});
  const controls='<select aria-label="Flash venue" onchange="flashVenue=this.value;render()"><option value="all">All venues</option>'+wall.venues.map(v=>'<option value="'+esc(v.id)+'" '+(flashVenue===v.id?'selected':'')+'>'+esc(v.name)+'</option>').join('')+'</select><button onclick="mxCsv(\'Flash-\'+bdFrom+\'-\'+bdTo+\'.csv\',flashCsv)">Download CSV</button>';
  flashCsv.push([],['Date','Food & Drinks','Gross','Net'],...days.map(d=>[d.date,...['food','gross','net'].map(k=>flashMoney(d[k]))]));
  const charts=flashMix('Platforms',platforms)+flashMix('Services',services)+flashMix('Sources',sources)+flashMix('Payments',payments);
  const maxFee=Math.max(1,...Object.values(fees).map(f=>f[1]));
  const bars=flashFees.map(k=>{const [n,v]=fees[k]||[0,0];flashCsv.push(['Adjustments',k,n,flashMoney(v)]);return '<div class="fl-fee"><span>'+k+'</span><small>'+n.toLocaleString()+'×</small><b>'+flashMoney(v)+'</b><progress max="'+maxFee+'" value="'+v+'"></progress></div>';}).join('');
  return '<div class="flash-report">'+(route==='reports'?reportHeader('Flash','EUR',''):head('Flash',''))+bdToolbar(controls)+'<div class="fl-kpis">'+cards+'</div>'+flashTrend(days)+'<div class="fl-charts">'+charts+'</div><section class="card fl-adjustments"><h3>Adjustments</h3>'+bars+'</section></div>';
}
