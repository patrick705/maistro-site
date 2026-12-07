const analyticsPages=['Group Home','Venue Home','Breakdown','Sales Mix'];
let analyticsGroupScroll=0;
let analyticsGroupRange;
function analyticsScopeRoute(){
  const current=hqRoutes.get(route)||storeRoutes.get(route);
  if(current?.group!=='Analytics'||!analyticsPages.includes(current.name))return false;
  const group=wall.venue==='all';
  const home=group?'Group Home':'Venue Home';
  const name=current.name.endsWith('Home')?home:current.name;
  navigate((group?'hq':'store')+'-analytics-'+hqSlug(name));
  return true;
}
function analyticsSelectVenue(id){
  const picker=document.querySelector('.hq-scope select');
  if(id!=='all'){
    analyticsGroupScroll=window.scrollY;
    analyticsGroupRange=[bdFrom,bdTo];
  }else if(analyticsGroupRange){
    [bdFrom,bdTo]=analyticsGroupRange;
  }
  picker.value=id;
  picker.dispatchEvent(new Event('change'));
  if(id==='all')requestAnimationFrame(()=>window.scrollTo(0,analyticsGroupScroll));
}
const analyticsColors=['#19bea6','#499bf5','#ab86ed','#f5a257','#ec7998','#58cfe3','#a0ce61'];
function analyticsDashboard(name){
  const group=wall.venue==='all';
  const scope=group?'All venues':wall.venues.find(v=>v.id===wall.venue).name;
  const offset=date=>Math.round((Date.parse(date)-Date.parse(bdDate(0)))/86400000);
  const days=[], hours=Array(24).fill(0), channels=new Map(), venues=new Map();
  const totals={sales:0,orders:0,stock:0,staff:0,fees:0};
  for(let i=offset(bdFrom);i<=Math.min(0,offset(bdTo));i++){
    let sales=0;
    for(const row of wall.analyticsRecords(i)){
      if(!group && row.venue!==wall.venue)continue;
      sales+=row.sales;
      for(const field of Object.keys(totals))totals[field]+=row[field];
      channels.set(row.channel,(channels.get(row.channel)||0)+row.sales);
      const v=venues.get(row.venue)||{sales:0,stock:0};
      v.sales+=row.sales;v.stock+=row.stock;venues.set(row.venue,v);
      for(const [h,value] of Object.entries(row.hourlySales))hours[h]+=value;
    }
    days.push([bdDate(i).slice(5),sales]);
  }
  const money=n=>wallMoney(wallRound(n));
  const pct=n=>totals.sales?(100*n/totals.sales).toFixed(1)+'%':'0%';
  const card=(title,body)=>'<section class="ah-card card"><h2>'+title+'</h2>'+body+'</section>';
  const trend=days.length===1?Array.from({length:24},(_,i)=>{const h=(8+i)%24;return [String(h).padStart(2,'0'),hours[h]]}):days;
  const peak=Math.max(1,...trend.map(r=>r[1]));
  const bars=trend.map(([label,value],i)=>'<div class="ah-col" title="'+label+' · '+money(value)+'"><i style="height:'+100*value/peak+'%"></i><small>'+(i%Math.ceil(trend.length/6)===0?label:'')+'</small></div>').join('');
  const ranked=[...channels].sort((a,b)=>b[1]-a[1]);
  const legend=ranked.map(([label,value],i)=>'<div class="ah-line"><span><i style="background:'+analyticsColors[i%7]+'"></i>'+esc(label)+'</span><b>'+money(value)+'</b><small>'+pct(value)+'</small></div>').join('');
  const ribbon=ranked.map(([,value],i)=>'<i style="flex:'+value+';background:'+analyticsColors[i%7]+'"></i>').join('');
  const kpis=[['Sales',money(totals.sales)],['Orders',totals.orders.toLocaleString('en-IE')],['Average order',money(totals.orders?totals.sales/totals.orders:0)],['Margin after food cost',pct(totals.sales-totals.stock)]];
  const cards=kpis.map(([label,value],i)=>'<div class="card" style="--accent:'+analyticsColors[i]+'"><small>'+label+'</small><strong>'+value+'</strong></div>').join('');
  const costs=[['Food cost',totals.stock],['Labour',totals.staff],['Channel fees',totals.fees],['Contribution',totals.sales-totals.stock-totals.staff-totals.fees]];
  const breakdown=items=>items.map(([label,value],i)=>'<div class="ah-rank"><div>'+label+'<b>'+money(value)+'</b></div><i style="width:'+Math.min(100,100*value/(totals.sales||1))+'%;background:'+analyticsColors[i%7]+'"></i></div>').join('');
  let detail=card('Sales contribution',breakdown(costs));
  if(group){
    const ranking=[...wall.venues].sort((a,b)=>(venues.get(b.id)?.sales||0)-(venues.get(a.id)?.sales||0));
    detail+=card('Venue performance',rTable(['Venue','Sales','Margin after food cost'],ranking.map(v=>{
      const row=venues.get(v.id);return [btn(v.name,"analyticsSelectVenue('"+v.id+"')"),money(row?.sales||0),row?.sales?(100*(1-row.stock/row.sales)).toFixed(1)+'%':'—'];
    })));
  }
  const history=trend.map(([label,value])=>[label,money(value)]);
  return head(name,scope,group?'':btn('Back to group',"analyticsSelectVenue('all')"))+bdToolbar()+
    '<div class="ah-kpis">'+cards+'</div><div class="ah-grid">'+card(days.length===1?'Hourly sales':'Daily sales','<div class="ah-bars">'+bars+'</div><details><summary>Sales figures</summary>'+rTable([days.length===1?'Hour':'Month-day','Sales'],history)+'</details>')+
    card('Channel mix','<div class="ah-ribbon">'+ribbon+'</div>'+legend)+detail+'</div>';
}
