// The reference provides an aggregate total and rounded consent shares.
// Monthly weights reproduce its January 2024–December 2026 histogram.
const usersMonthlyWeights=[
  1,140,241,233,206,174,150,247,536,270,208,190,
  138,116,136,118,119,100,98,120,237,131,224,255,
  204,138,129,126,153,140,150,140,175,153,274,16
];
const usersConsent=[
  {name:'Unknown',color:'#63c6c6',share:.663},
  {name:'Yes',color:'#74a53e',share:.192},
  {name:'No',color:'#e45561',share:.145}
];
const usersMonths=mixSplit(38698,usersMonthlyWeights).map((count,i)=>({
  date:new Date(Date.UTC(2024,i,1)).toISOString().slice(0,7),count
}));
let usersStart=usersMonths[0].date,usersEnd=usersMonths.at(-1).date,usersGrouping='Month';
function usersMonthLabel(date){
  return new Date(date+'-01T00:00:00Z').toLocaleDateString('en-GB',{month:'short',year:'numeric',timeZone:'UTC'});
}
function usersApplyRange(form){
  const start=form.elements.start,end=form.elements.end;
  if(start.value>end.value){end.setCustomValidity('Choose an end month after the start month.');end.reportValidity();return;}
  usersStart=start.value;usersEnd=end.value;render();
}
function usersBuckets(months){
  const result=new Map();
  for(const {date,count} of months){
    let key=usersMonthLabel(date);
    if(usersGrouping==='Quarter')key='Q'+Math.ceil(Number(date.slice(5))/3)+' '+date.slice(0,4);
    if(usersGrouping==='Year')key=date.slice(0,4);
    result.set(key,(result.get(key)||0)+count);
  }
  return [...result];
}
function usersHistogram(buckets){
  const peak=Math.max(1,...buckets.map(([,n])=>n)),scale=10**Math.floor(Math.log10(peak/5));
  const step=Math.max(1,[1,2,5,10].find(n=>n*scale>=peak/6)*scale);
  const max=Math.ceil(peak/step)*step,fmt=n=>n.toLocaleString('en-GB');
  const W=Math.max(640,buckets.length*32),L=60,R=W-12,H=215,T=12,base=H+T;
  const ticks=Array.from({length:max/step+1},(_,i)=>{
    const y=base-H*i*step/max;
    return '<line x1="'+L+'" x2="'+R+'" y1="'+y+'" y2="'+y+'"/><text x="'+(L-8)+'" y="'+(y+4)+'" text-anchor="end">'+fmt(i*step)+'</text>';
  }).join('');
  const slot=(R-L)/buckets.length,spacing=Math.ceil(85/slot);
  const bars=buckets.map(([label,n],i)=>{
    const x=L+(i+.5)*slot,height=H*n/max,width=Math.min(55,slot*.75);
    return '<g><title>'+label+' · '+fmt(n)+' registrations</title><rect x="'+(x-width/2)+'" width="'+width+'" y="'+(base-height)+'" height="'+height+'"/></g>'+
      (i%spacing===0?'<text x="'+x+'" y="'+(base+24)+'" text-anchor="middle">'+label+'</text>':'');
  }).join('');
  return '<div class="ur-scroll" tabindex="0" aria-label="Registration chart"><svg viewBox="0 0 '+W+' 262" role="img" aria-label="Registration counts grouped by '+usersGrouping.toLowerCase()+'">'+ticks+bars+'</svg></div>'+
    '<details class="ur-data"><summary>View chart data</summary><table><thead><tr><th>Period</th><th>Registrations</th></tr></thead><tbody>'+buckets.map(([label,n])=>'<tr><td>'+label+'</td><td>'+fmt(n)+'</td></tr>').join('')+'</tbody></table></details>';
}
function usersDashboard(){
  const months=usersMonths.filter(m=>m.date>=usersStart&&m.date<=usersEnd);
  const total=months.reduce((n,m)=>n+m.count,0),num=total.toLocaleString('en-GB');
  const counts=mixSplit(total,usersConsent.map(g=>Math.round(g.share*1000)));
  let angle=0;
  const stops=usersConsent.map((g,i)=>{const start=angle;angle+=total?counts[i]*100/total:0;return g.color+' '+start+'% '+angle+'%';});
  const legend=usersConsent.map((g,i)=>'<li><i style="background:'+g.color+'"></i>'+g.name+'<b>'+(total?100*counts[i]/total:0).toFixed(1)+'%</b></li>').join('');
  const limits=' min="'+usersMonths[0].date+'" max="'+usersMonths.at(-1).date+'" required';
  const filter='<details class="report-date"><summary>Registration Date</summary><form class="ur-range" onsubmit="usersApplyRange(this);return false" oninput="this.elements.end.setCustomValidity(\'\')"><label>From<input type="month" name="start"'+limits+' value="'+usersStart+'"></label><label>To<input type="month" name="end"'+limits+' value="'+usersEnd+'"></label><button>Apply</button></form></details>';
  return '<div class="users-report">'+(route==='reports'?reportHeader('Online registrations','',''):head('Users',''))+'<div class="ur-controls">'+filter+'<label>Time grouping <select aria-label="Time grouping" onchange="usersGrouping=this.value;render()">'+['Month','Quarter','Year'].map(g=>'<option '+(g===usersGrouping?'selected':'')+'>'+g+'</option>').join('')+'</select></label><small>'+usersMonthLabel(usersStart)+' – '+usersMonthLabel(usersEnd)+'</small></div>'+
    '<div class="ur-pair"><section class="card ur-total"><strong>'+num+'</strong><h3>Number of online users registered</h3></section>'+
    '<section class="card"><h3>Opt In Groups</h3><div class="ur-mix"><ul>'+legend+'</ul><div class="ur-ring" style="background:conic-gradient('+stops.join(',')+')"><div><strong>'+num+'</strong><small>Total</small></div></div></div></section></div>'+
    '<section class="card"><h3>Registrations by Date</h3>'+usersHistogram(usersBuckets(months))+'</section><small class="ur-source">Reference snapshot · Monthly counts are estimated from the chart. Filtered opt-in shares use the overall distribution.</small></div>';
}
