// Clock-driven ledger. Replaying elapsed slots gives every tab the same trading day.
function startGroupTrading() {
  const names = londonStores.map(store=>store.name);
  const local = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  function clock(ms) {
    return Object.fromEntries(local.formatToParts(ms).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));
  }
  function opening(ms) {
    const t=clock(ms);
    const noon=Date.UTC(t.year,t.month-1,t.day-(t.hour<8?1:0),12);
    return noon-(clock(noon).hour-8)*3600000;
  }
  wall.venues=names.map((name,i)=>({id:name.toLowerCase().replaceAll(' ','-'),name,share:i<5?.12:.08,costRate:0.23+(i*7%19)/100}));
  const dayMs = 86400000;
  const dailyCache = new Map();
  function profile(day) {
    const weekday = new Date(day).getUTCDay();
    return [4000,4200,3900,3700,3400,2900,2700][weekday] + (Math.floor(day/dayMs)%9)*17;
  }
  function orderParts(n,day) {
    const seed=Math.floor(day/dayMs);
    const pick=(n*37+Math.floor(n/97)*11+seed)%100;
    const vi=pick<80?pick%10:(pick-80)%5;
    const ci=(Math.floor(n/4)+vi+seed)%wall.channels.length;
    const venue=wall.venues[vi],recipe=wall.recipes[(n+Math.floor(n/17)+seed)%wall.recipes.length];
    return {vi,ci,venue,recipe};
  }
  const basketUnits=recipe=>Object.values(recipe.lines).reduce((sum,line)=>sum+line[0],0);
  function bookOrder(rows,n,day){
    const {vi,ci,venue,recipe}=orderParts(n,day),row=rows[vi][ci];
    row.sales=wallRound(row.sales+recipe.amount);row.orders++;row.units+=basketUnits(recipe);
    row.stock=wallRound(row.sales*venue.costRate);row.staff=wallRound(row.sales*.24);
    row.fees=wallRound(row.sales*(.018+(wallPartner(row.channel)?.2:0)));
    return {row,recipe,vi,venue};
  }
  function emptyRows() {
    return wall.venues.map(v=>wall.channels.map(c=>({venue:v.id,channel:c.name,sales:0,orders:0,units:0,stock:0,staff:0,fees:0,hourlySales:{}})));
  }
  function dailyRecords(offset) {
    const day=opening(start+offset*dayMs+4*3600000);
    if (!dailyCache.has(day)) {
      const rows=emptyRows(),end=opening(day+27*3600000);
      const count=Math.floor((end-day-1)/profile(day));
      let hourKey, hour;
      const interval=profile(day);
      for(let n=1;n<=count;n++){
        const stamp=day+n*interval, key=Math.floor(stamp/3600000);
        if(key!==hourKey){hourKey=key;hour=clock(stamp).hour;}
        const {row,recipe}=bookOrder(rows,n,day);
        row.hourlySales[hour]=wallRound((row.hourlySales[hour]||0)+recipe.amount);
      }
      dailyCache.set(day,rows.flat());
    }
    return dailyCache.get(day);
  }
  wall.analyticsOrders=function*(offset){
    const day=opening(start+offset*dayMs+4*3600000),interval=profile(day);
    const last=offset===0?lastSlot:Math.floor((opening(day+27*3600000)-day-1)/interval);
    const date=wall.groupDate(offset).toISOString().slice(0,10);
    const added=entryBook.sales.filter(o=>o.date===date).map(o=>({...o,stamp:day+((o.hour+16)%24)*3600000+(Number(o.at?.slice(3,5))||0)*60000,units:basketUnits(wall.recipes[o.recipe])})).sort((a,b)=>b.stamp-a.stamp);
    let index=0;
    for(let n=last;n>=1;n--){
      const stamp=day+n*interval;
      while(index<added.length&&added[index].stamp>=stamp)yield added[index++];
      const {venue,ci,recipe}=orderParts(n,day);
      yield {id:n,venue:venue.id,channel:wall.channels[ci].name,stamp,amount:recipe.amount,food:recipe.amount*venue.costRate,units:basketUnits(recipe)};
    }
    while(index<added.length)yield added[index++];
  };
  wall.analyticsRecords = offset => {
    if(offset===0)return wall.records;
    const date=wall.groupDate(offset).toISOString().slice(0,10);
    const additions=entryBook.sales.filter(o=>o.date===date).map(o=>({
      venue:o.venue,channel:o.channel,sales:o.amount,orders:1,units:basketUnits(wall.recipes[o.recipe]),stock:o.food,staff:o.labour,
      fees:o.fees,hourlySales:{[o.hour]:o.amount}
    }));
    return dailyRecords(offset).concat(additions);
  };
  wall.groupHistory = offset => {
    const result={sales:0,orders:0,stock:0,staff:0,fees:0};
    for(const row of dailyRecords(offset).filter(wallMatch))
      for(const key of Object.keys(result)) result[key]=wallRound(result[key]+row[key]);
    for(const order of entryBook.sales.filter(o=>o.date===wall.groupDate(offset).toISOString().slice(0,10)&&wallMatch(o))){
      result.sales=wallRound(result.sales+order.amount);result.orders++;
      result.stock=wallRound(result.stock+order.food);result.staff=wallRound(result.staff+order.labour);result.fees=wallRound(result.fees+order.fees);
    }
    return result;
  };
  wall.groupDate = offset => new Date(Math.floor(start/dayMs)*dayMs+offset*dayMs);
  let start, records, lastSlot, hourKey, hour;
  function applyEntry(order){
    const row=wall.records.find(r=>r.venue===order.venue && r.channel===order.channel);
    if(!row)return;
    const recipe=wall.recipes[order.recipe];
    row.orders++;row.units+=basketUnits(recipe);
    for(const [field,value] of Object.entries({sales:order.amount,stock:order.food,staff:order.labour,fees:order.fees}))row[field]=wallRound(row[field]+value);
    row.hourlySales[order.hour]=wallRound((row.hourlySales[order.hour]||0)+order.amount);
    for(const [id,[units,sales]] of Object.entries(recipe.lines)){
      wall.productSales[id].units+=units;wall.productSales[id].sales=wallRound(wall.productSales[id].sales+sales);
    }
    for(const [key,q] of Object.entries(recipe.usage))wall.inventory[order.venue][key]-=q;
    wall.latest.unshift({...recipe,...order,balance:{...wall.inventory[order.venue]},staff:'Workspace owner'});
  }
  wall.applyEntry=applyEntry;
  function reset(day) {
    start=day;
    lastSlot=0;
    hourKey=null;
    wall.records=[];wall.latest=[];wall.sequence=0;
    Object.values(wall.productSales).forEach(p=>{p.units=0;p.sales=0;});
    records=emptyRows();wall.records=records.flat();
    for(const v of wall.venues){
      const orders=Math.ceil(dayMs/profile(day)*v.share);
      wall.inventory[v.id]={patties:orders+186,buns:orders+174,boxes:orders+226,drinks:orders+260};
    }

  }
  function sync(ms=Date.now()) {
    const day=opening(ms), slot=Math.floor((ms-day)/profile(day));
    const rebuilt=day!==start || slot<lastSlot;
    if(rebuilt)reset(day);
    const t=clock(ms);
    wall.time=t.hour*3600+t.minute*60+t.second;
    wall.updated=wallClock();
    wall.tradingRemaining=(opening(day+27*3600000)-ms)/1000;
    wall.groupOrderInterval=profile(day);
    for(let n=lastSlot+1;n<=slot;n++){
      const stamp=start+n*profile(day);
      const key=Math.floor(stamp/3600000);
      if(key!==hourKey){hourKey=key;hour=clock(stamp).hour;}
      const {row,recipe,vi,venue}=bookOrder(records,n,day);
      for(const [key,q] of Object.entries(recipe.usage))wall.inventory[venue.id][key]-=q;
      row.hourlySales[hour]=wallRound((row.hourlySales[hour]||0)+recipe.amount);
      for(const [id,[units,sales]] of Object.entries(recipe.lines)){
        const p=wall.productSales[id];p.units+=units;p.sales=wallRound(p.sales+sales);
      }
      if(n>slot-100){
        const at=String(hour).padStart(2,'0')+':'+String(new Date(stamp).getUTCMinutes()).padStart(2,'0');
        wall.latest.unshift({...recipe,balance:{...wall.inventory[venue.id]},venue:venue.id,channel:row.channel,id:n,at,staff:['Aoife Byrne','Alex Kelly','Emma Walsh'][vi%3]});
      }
    }
    if(rebuilt)entryBook.sales.filter(o=>o.date===wall.groupDate(0).toISOString().slice(0,10)).forEach(applyEntry);
    wall.latest.length=Math.min(100,wall.latest.length);
    lastSlot=slot;wall.sequence=slot;
  }
  sync();
  connectCatalogue();
  clearInterval(window.maistroWallTimer);
  function refresh(){
    if(wall.paused||wall.source!=='demo'||document.hidden)return;
    sync();
    refreshTradingView();
  }
  window.maistroWallTimer=setInterval(refresh,3500);
  document.addEventListener('visibilitychange',refresh);
}
