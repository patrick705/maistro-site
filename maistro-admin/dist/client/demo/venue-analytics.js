const vrState=new Map();
const vrMoney=v=>bdMoney.format(v/100);
const vrFields=['orders','food','discount','adjust','gross','vat','net','paid','cost'];
const vrLabels=['Orders','Food & Drinks','Discounts','Adjustments','Gross','VAT','Net','Payments','Food cost'];
const vrPalette=['#51aaf1','#36b9a1','#b58af0','#e9a657','#e87487','#77bd57','#8093df','#d3b953','#51bdca','#be89a1'];
const vrPlatform=c=>wallPartner(c)?'Integration':c==='Voice'?'Call centre':c;
const vrService=c=>wallPartner(c)?'Delivery':['POS','Kiosk'].includes(c)?'Takeaway':'Collection';
const vrBuckets=(rows,key)=>Array.from(new Set(rows.map(r=>r[key])));
const vrSum=(rows,k)=>rows.reduce((n,r)=>n+(r[k]||0),0);
const vrVenue=id=>wall.venues.find(v=>v.id===id)?.name||id;
function vrDay(offset){
  const records=wall.analyticsRecords(offset).filter(r=>r.orders);
  if(!records.length)return [];
  const rows=records.map(r=>({venue:r.venue,channel:r.channel,date:bdDate(offset),platform:vrPlatform(r.channel),service:vrService(r.channel),orders:r.orders,units:r.units,food:Math.round(r.sales*100),cost:Math.round(r.stock*100),hours:r.hourlySales}));
  const data=new Map(bdDay(offset).map(r=>[r.name,r.value]));
  const split=(key,amount,weights)=>mixSplit(amount,weights).forEach((v,i)=>rows[i][key]=v);
  const orders=rows.map(r=>r.orders);
  split('discount',-data.get('Discounts'),orders);
  split('adjust',data.get('Delivery fee'),rows.map(r=>r.service==='Delivery'?r.orders:0));
  const other=mixSplit(flashFees.slice(1).reduce((n,k)=>n+data.get(k),0),orders);
  rows.forEach((r,i)=>{r.adjust+=other[i];r.gross=r.food+r.adjust-r.discount;});
  split('vat',-data.get('VAT'),rows.map(r=>r.gross));
  split('paid',data.get('Total payments'),rows.map(r=>r.gross));
  rows.forEach(r=>r.net=r.gross-r.vat);
  return rows;
}
function vrStateFor(name){
  if(!vrState.has(name))vrState.set(name,{venue:'All',platform:'All',service:'All',tab:name==='Food Cost'?'Orders':'Totals',min:0,page:0,sort:'venue',desc:false});
  return vrState.get(name);
}
function vrSet(key,value){const s=vrStateFor(hqRoutes.get(route)?.name||reportCatalog.find(r=>r.id===irReportId).title);s[key]=value;if(key!=='page')s.page=0;render();}
function vrSort(key){const s=vrStateFor('Venue Comparison');s.desc=key===s.sort?!s.desc:key!=='venue';s.sort=key;render();}
function vrSelect(key,label,options,s){
  return '<label>'+label+' <select aria-label="'+label+'" onchange="vrSet(\''+key+'\',this.value)">'+['All',...options].map(v=>'<option value="'+esc(v)+'" '+(s[key]===v?'selected':'')+'>'+esc(key==='venue'&&v!=='All'?vrVenue(v):v)+'</option>').join('')+'</select></label>';
}
function vrTable(title,cols,rows){
  return '<section class="card vr-card"><h3>'+title+'</h3>'+rTable(cols,rows.length?rows:[cols.map((_,i)=>i?'':'No matching records')])+'</section>';
}
function vrChart(title,labels,series,style='line',unit='€'){
  const w=900,h=234,left=65,bottom=194,plot=780,step=plot/Math.max(1,labels.length);
  const max=Math.max(1,...labels.map((_,i)=>style==='stack'?series.reduce((n,s)=>n+s.values[i],0):Math.max(0,...series.map(s=>s.values[i]))));
  const x=i=>left+step*(i+.5),y=v=>bottom-v/max*165,format=v=>unit==='€'?vrMoney(v):v.toFixed(1)+unit;
  const grid=Array.from({length:5},(_,i)=>{const v=max*i/4;return '<path d="M'+left+' '+y(v)+'h'+plot+'" stroke="currentColor" opacity=".16"/><text x="58" y="'+(y(v)+4)+'" text-anchor="end">'+(unit==='€'?new Intl.NumberFormat('en',{notation:'compact'}).format(v/100):Math.round(v))+'</text>';}).join('');
  const stack=labels.map(()=>0);
  const marks=series.map(({name,values},j)=>{
    const color=vrPalette[j%vrPalette.length],points=values.map((v,i)=>x(i)+','+y(v)).join(' ');
    const area=style==='area'?'<polygon points="'+x(0)+','+bottom+' '+points+' '+x(values.length-1)+','+bottom+'" fill="'+color+'" opacity=".22"/>':'';
    const path=['line','area'].includes(style)?'<polyline points="'+points+'" fill="none" stroke="'+color+'" stroke-width="2.5"/>':'';
    return area+path+values.map((v,i)=>{
      const tip='<title>'+esc(labels[i]+' · '+name+' · '+format(v))+'</title>';
      if(style==='line'||style==='area')return '<circle cx="'+x(i)+'" cy="'+y(v)+'" r="3" fill="'+color+'">'+tip+'</circle>';
      const stacked=style==='stack',width=step*.78/(stacked?1:series.length);
      const top=v+(stacked?stack[i]:0);if(stacked)stack[i]=top;
      return '<rect x="'+(x(i)-step*.39+(stacked?0:j*width))+'" y="'+y(top)+'" width="'+width+'" height="'+(bottom-y(v))+'" fill="'+color+'">'+tip+'</rect>';
    }).join('');
  }).join('');
  return '<section class="card vr-card"><h3>'+title+'</h3><div class="vr-key">'+series.map((s,i)=>'<span><i style="background:'+vrPalette[i%vrPalette.length]+'"></i>'+esc(s.name)+'</span>').join('')+'</div><div class="vr-scroll"><svg role="img" aria-label="'+title+'" viewBox="0 0 '+w+' '+h+'">'+grid+marks+labels.map((v,i)=>i%Math.max(1,Math.ceil(labels.length/9))?'':'<text x="'+x(i)+'" y="217" text-anchor="middle">'+esc(v)+'</text>').join('')+'</svg></div></section>';
}
function vrDonut(title,rows,dim,field){
  const groups=vrBuckets(rows,dim),total=vrSum(rows,field);let end=0;
  const stops=[],legend=groups.map((name,i)=>{const n=vrSum(rows.filter(r=>r[dim]===name),field),start=end;end+=100*n/(total||1);const color=vrPalette[i%vrPalette.length];stops.push(color+' '+start+'% '+end+'%');return '<li><i style="background:'+color+'"></i>'+esc(name)+' <b>'+(end-start).toFixed(1)+'%</b></li>';}).join('');
  return '<section class="card vr-card"><h3>'+title+'</h3><div class="vr-donut"><ul>'+legend+'</ul><div class="vr-wheel" style="background:'+(stops.length?'conic-gradient('+stops.join(',')+')':'#999')+'"><b>'+(field==='orders'?total.toLocaleString():vrMoney(total))+'</b></div></div></section>';
}
function vrTimeChart(title,rows,dates,dim,field,style){
  const series=vrBuckets(rows,dim).map(k=>({name:dim==='venue'?vrVenue(k):k,values:dates.map(d=>vrSum(rows.filter(r=>r.date===d&&r[dim]===k),field))}));
  return vrChart(title,dates,series,style);
}
function vrCompare(rows,s){
  const keys=['venue',...vrFields.slice(0,8)];
  const cols=['Location',...vrLabels.slice(0,8)].map((v,i)=>'<button onclick="vrSort(\''+keys[i]+'\')">'+v+(s.sort===keys[i]?(s.desc?' ↓':' ↑'):' ↕')+'</button>');
  const summary=rs=>Object.fromEntries(vrFields.map(k=>[k,vrSum(rs,k)]));
  const venues=vrBuckets(rows,'venue').map(v=>({venue:vrVenue(v),...summary(rows.filter(r=>r.venue===v))})).sort((a,b)=>(s.sort==='venue'?a.venue.localeCompare(b.venue):a[s.sort]-b[s.sort])*(s.desc?-1:1));
  return vrTable('Venue comparison',cols,[...venues,{venue:'Total',...summary(rows)}].map(r=>keys.map(k=>k==='venue'?esc(r.venue):k==='orders'?r.orders.toLocaleString():vrMoney(r[k]))));
}
function vrPlatformTable(rows,byVenue){
  const groupAverage=vrSum(rows,'gross')/(vrSum(rows,'orders')||1);
  const cols=['Platform','Orders','Food & Drinks','Gross','Net','Average food & drinks','Average gross','Average net','Average basket size'];
  const values=rs=>[vrSum(rs,'orders').toLocaleString(),...['food','gross','net'].map(k=>vrMoney(vrSum(rs,k))),...['food','gross','net'].map(k=>vrMoney(vrSum(rs,k)/(vrSum(rs,'orders')||1))),(vrSum(rs,'units')/(vrSum(rs,'orders')||1)).toFixed(2)];
  const body=[];
  for(const venue of byVenue?vrBuckets(rows,'venue'):[null]){
    const rs=venue?rows.filter(r=>r.venue===venue):rows;
    for(const p of vrBuckets(rs,'platform')){
      const selected=rs.filter(r=>r.platform===p),cells=values(selected);
      if(venue){
        const average=vrSum(selected,'gross')/(vrSum(selected,'orders')||1);
        cells[5]='<span class="vr-heat '+(average>=groupAverage?'above':'below')+'" title="Compared with the group average gross order value">'+cells[5]+'</span>';
      }
      body.push([...(venue?[esc(vrVenue(venue))]:[]),esc(p),...cells]);
    }
    body.push([...(venue?[esc(vrVenue(venue))]:[]),'Total',...values(rs)]);
  }
  return vrTable(byVenue?'Platform and venue':'Platform comparison',byVenue?['Venue',...cols]:cols,body);
}
function vrPerformance(rows,s,dates){
  if(s.tab==='Venue')return vrTimeChart('Takings by venue',rows,dates,'venue','gross','line');
  if(s.tab==='Service')return vrDonut('Food & Drinks · service split',rows,'service','food')+vrTimeChart('Food & Drinks by service',rows,dates,'service','food','area')+vrTimeChart('Total amount by service',rows,dates,'service','gross','area');
  if(s.tab==='Platforms')return '<div class="vr-grid">'+vrDonut('Food & Drinks by platform',rows,'platform','food')+vrTimeChart('Food & Drinks totals',rows,dates,'platform','food','stack')+'</div>'+vrPlatformTable(rows,true);
  if(s.tab==='Hour of day'){
    const labels=Array.from({length:24},(_,i)=>String(i).padStart(2,'0')+':00');
    return vrChart('Sales metrics by hour of day',labels,['gross','food','net'].map(k=>({name:vrLabels[vrFields.indexOf(k)],values:labels.map((_,i)=>rows.reduce((sum,r)=>sum+(r.hours?.[i]||0)*100*r[k]/(r.food||1),0))})),'bar');
  }
  return mxKpis(['gross','food','net','orders'].map(k=>[k==='orders'?'Number of orders':vrLabels[vrFields.indexOf(k)],k==='orders'?vrSum(rows,k).toLocaleString():vrMoney(vrSum(rows,k)),'']))+vrChart('Venue group sales metrics',dates,['food','gross','net'].map(k=>({name:vrLabels[vrFields.indexOf(k)],values:dates.map(d=>vrSum(rows.filter(r=>r.date===d),k))})));
}
function vrFoodCost(rows,s,offsets){
  const pct=(a,b)=>b?100*a/b:0;
  const summary=rs=>{
    const foodNet=vrSum(rs,'food')-vrSum(rs,'discount')-vrSum(rs,'vat'),cost=vrSum(rs,'cost'),rate=pct(cost,foodNet);
    return {rate,margin:foodNet?100-rate:0,orders:vrSum(rs,'orders'),cost};
  };
  if(s.tab==='By Venue'){
    return vrTable('Food cost by venue',['Venue','Food cost %','Gross profit %','Orders','Food & drinks cost'],vrBuckets(rows,'venue').map(id=>{const v=summary(rows.filter(r=>r.venue===id));return [esc(vrVenue(id)),v.rate.toFixed(2)+'%',v.margin.toFixed(2)+'%',v.orders.toLocaleString(),vrMoney(v.cost)];}));
  }
  if(s.tab==='By Month'){
    const months=[...new Set(rows.map(r=>r.date.slice(0,7)))],stats=months.map(m=>summary(rows.filter(r=>r.date.startsWith(m))));
    return vrChart('Food cost and gross profit by month',months,[{name:'Food cost %',values:stats.map(v=>v.rate)},{name:'Gross profit %',values:stats.map(v=>v.margin)}],'bar','%');
  }
  const size=40,entries=[];
  const byKey=new Map();
  for(const r of rows){
    const key=r.date+'|'+r.venue+'|'+r.channel,group=byKey.get(key)||{food:0,gross:0,vat:0,discount:0};
    for(const k of Object.keys(group))group[k]+=r[k];
    byKey.set(key,group);
  }
  let skip=s.page*size;
  outer:for(const offset of [...offsets].reverse()){
    const date=bdDate(offset);
    for(const o of wall.analyticsOrders(offset)){
      const g=byKey.get(date+'|'+o.venue+'|'+o.channel);
      if(!g?.food)continue;
      const food=Math.round(o.amount*100),share=food/g.food,vat=Math.round(g.vat*share),discount=Math.round(g.discount*share);
      const net=food-vat-discount,cost=Math.round(o.food*100),rate=pct(cost,net);
      if(rate<s.min)continue;
      if(skip){skip--;continue;}
      entries.push([esc(o.id),new Date(o.stamp).toLocaleString('en-GB',{timeZone:'Europe/London'}),esc(vrVenue(o.venue)),vrMoney(g.gross*share),vrMoney(food),vrMoney(vat),vrMoney(discount),vrMoney(net),vrMoney(cost),rate.toFixed(2)+'%',(net?100-rate:0).toFixed(2)+'%']);
      if(entries.length>size)break outer;
    }
  }
  return vrTable('Food cost by order',['Order number','Order created at','Venue','Order total','Food & drinks gross','VAT','Discount','Food & drinks net','Food cost','Food cost %','Gross profit %'],entries.slice(0,size))+'<div class="vr-pager"><button '+(!s.page?'disabled':'')+' onclick="vrSet(\'page\','+(s.page-1)+')">Previous</button><span>Page '+(s.page+1)+'</span><button '+(entries.length<=size?'disabled':'')+' onclick="vrSet(\'page\','+(s.page+1)+')">Next</button></div>';
}
function venueAnalytics(name){
  const s=vrStateFor(name),offsets=[];
  if(s.range!==bdFrom+bdTo){s.page=0;s.range=bdFrom+bdTo;}
  for(let t=Date.parse(bdFrom);t<=Date.parse(bdTo);t+=86400000)offsets.push(Math.round((t-Date.parse(bdDate(0)))/86400000));
  const dates=offsets.map(bdDate),rows=offsets.flatMap(vrDay).filter(r=>(s.venue==='All'||r.venue===s.venue)&&(s.platform==='All'||r.platform===s.platform)&&(s.service==='All'||r.service===s.service));
  const tabs=name==='Food Cost'?['Orders','By Venue','By Month']:name==='Group Performance'?['Totals','Venue','Service','Platforms','Hour of day']:[];
  const nav=tabs.length?'<nav class="vr-tabs">'+tabs.map(t=>'<button aria-pressed="'+(s.tab===t)+'" onclick="vrSet(\'tab\',\''+t+'\')">'+t+'</button>').join('')+'</nav>':'';
  const platforms=[...new Set(wall.channels.map(c=>vrPlatform(c.name)))];
  let filters=name==='Group Performance'?'':vrSelect('venue','Venue',wall.venues.map(v=>v.id),s);
  if(name==='Platform Comparison')filters+=vrSelect('service','Service type',['Delivery','Takeaway','Collection'],s);
  if(name==='Group Performance')filters+=vrSelect('platform','Platform',platforms,s);
  if(name==='Food Cost'&&s.tab==='Orders')filters+='<form onsubmit="vrSet(\'min\',Number(this.elements.minimum.value));return false"><label>Minimum food cost % <input type="number" min="0" step="any" name="minimum" value="'+s.min+'"></label><button>Apply</button></form>';
  let content;
  if(name==='Venue Comparison')content=vrCompare(rows,s);
  if(name==='Group Performance')content=vrPerformance(rows,s,dates);
  if(name==='Food Cost')content=vrFoodCost(rows,s,offsets);
  if(name==='Platform Comparison'){
    const groups=vrBuckets(rows,'platform');
    content='<div class="vr-grid">'+vrDonut('Number of orders by platform',rows,'platform','orders')+vrChart('Average amounts by platform',groups,['food','gross','net'].map(k=>({name:'Average '+vrLabels[vrFields.indexOf(k)],values:groups.map(p=>{const rs=rows.filter(r=>r.platform===p);return vrSum(rs,k)/(vrSum(rs,'orders')||1);})})),'bar')+'</div>'+vrPlatformTable(rows,false);
  }
  return '<div class="vr-report">'+(route==='reports'?reportHeader(name,'EUR',''):head(name,''))+nav+bdToolbar(filters)+'<div class="vr-body">'+content+'</div><small>Demo ledger · VAT, payments, discounts and fees are allocated across sales. Direct online combines web and app orders.</small></div>';
}
