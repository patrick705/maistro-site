const venueClose=(()=>{
  let venue, records, date='', from='', to='';
  const dayMs=86400000;
  const day=n=>wall.groupDate(n).toISOString().slice(0,10);
  const offset=d=>Math.round((Date.parse(d)-Date.parse(day(0)))/dayMs);
  const button=(label,fn,style='')=>btn(label,'venueClose.'+fn,style);
  const display=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  function load(store){
    if(venue===store.id)return;
    venue=store.id;date=from=to='';
    try{records=JSON.parse(sessionStorage.getItem('maistro-close/'+venue));}catch{records=null;}
    records??={};
    for(let n=-6;n<=0;n++)if(!records[day(n)])records[day(n)]={closed:n<0,rating:null,note:'',checks:[n<0,n<0,n<0]};
  }
  function persist(next){
    try{sessionStorage.setItem('maistro-close/'+venue,JSON.stringify(next));records=next;return true;}
    catch{toast('Could not save the report in this browser.');return false;}
  }
  function figures(d){
    const rows=wall.analyticsRecords(offset(d)).filter(r=>r.venue===venue);
    const sum=k=>rows.reduce((s,r)=>s+(r[k]||0),0);
    const channels=[...new Set(rows.map(r=>r.channel))].map(name=>{
      const part=rows.filter(r=>r.channel===name);
      return [name,part.reduce((n,r)=>n+r.orders,0),part.reduce((n,r)=>n+r.sales,0)];
    });
    return {sales:sum('sales'),orders:sum('orders'),food:sum('stock'),labour:sum('staff'),fees:sum('fees'),channels};
  }
  function register(){
    const rows=Object.keys(records).sort().reverse().filter(d=>(!from||d>=from)&&(!to||d<=to)).map(d=>{
      const r=records[d];return [button(display(d),"open('"+d+"')",'small'),badge(r.closed?'Closed':'Open',r.closed?'':'teal'),r.rating?esc(r.rating)+'/10':'—',r.closed?button('Download',"download('"+d+"')",'small'):''];
    });
    return '<div class="vs-bar"><label>From <input aria-label="From date" type="date" value="'+from+'" onchange="venueClose.filter(0,this.value)"></label><label>To <input aria-label="To date" type="date" value="'+to+'" onchange="venueClose.filter(1,this.value)"></label>'+button('Create','create()','primary')+'</div>'+rTable(['Trading day','Status','Shift rating','Actions'],rows.length?rows:[['No reports in this range','','','']]);
  }
  function create(){
    openDialog('Create end of day report','',mxInput('close-date','Trading day',day(0),'date','required max="'+day(0)+'"'),btn('Cancel','closeDialog()')+button('Open report','createSave()','primary'));
  }
  function createSave(){
    const input=$('#close-date');if(!input.reportValidity())return;
    const d=input.value;
    if(!records[d]&&!persist({...records,[d]:{closed:false,rating:null,note:'',checks:[false,false,false]}}))return;
    closeDialog();open(d);
  }
  const checklist=['No open orders','All cash drawers ended','All staff shifts closed'];
  const group=(title,body,expanded=false)=>'<details class="vc-section" '+(expanded?'open':'')+'><summary>'+esc(title)+'</summary>'+body+'</details>';
  function report(){
    const r=records[date], f=r.snapshot||figures(date),lock=r.closed?' disabled':'';
    const metrics=[['Sales',wallMoney(f.sales)],['Product cost',wallMoney(f.food)],['Labour cost',wallMoney(f.labour)],['Payment and platform fees',wallMoney(f.fees)],['Contribution before overheads',wallMoney(f.sales-f.food-f.labour-f.fees)]];
    return '<div class="vs-bar">'+button('Back to End of Day','back()')+badge(r.closed?'Closed':'Open',r.closed?'':'teal')+(r.closed?button('Download CSV',"download('"+date+"')"):button('Finalise','finalise()','primary'))+'</div>'+
      '<h2>'+display(date)+'</h2>'+group('Closing checks',checklist.map((s,i)=>'<label class="vc-check"><input type="checkbox" id="vc-check-'+i+'" '+(r.checks[i]?'checked':'')+lock+'> '+s+'</label>').join(''),true)+
      group('Reflections','<label class="field">Shift rating<select id="vc-rating"'+lock+'><option value="">Unrated</option>'+Array.from({length:10},(_,i)=>'<option '+(r.rating===i+1?'selected':'')+'>'+(i+1)+'</option>').join('')+'</select></label><label class="field">Shift commentary<textarea id="vc-note" maxlength="2000"'+lock+'>'+esc(r.note)+'</textarea></label>'+(r.closed?'':button('Save progress','save()','small')),true)+
      '<div class="vs-bar">'+button('Expand all','expand(true)','small')+button('Collapse all','expand(false)','small')+'</div>'+group('Totals',rTable(['Measure','Amount'],metrics),true)+
      group('Order stats',rTable(['Measure','Value'],[['Orders',f.orders],['Average order value',wallMoney(f.orders?f.sales/f.orders:0)]]))+
      group('Sales by channel',rTable(['Channel','Orders','Sales'],f.channels.map(([s,n,v])=>[esc(s),n,wallMoney(v)])))+
      group('Labour sales analysis',rTable(['Measure','Value'],[['Labour cost',wallMoney(f.labour)],['Labour as a share of sales',f.sales?(f.labour*100/f.sales).toFixed(1)+'%':'—']]))+
      group('Delivery stats',rTable(['Channel','Orders','Sales'],f.channels.filter(([s])=>wallPartner(s)).map(([s,n,v])=>[esc(s),n,wallMoney(v)])));
  }
  function current(){return {...records[date],rating:Number($('#vc-rating').value)||null,note:$('#vc-note').value.trim(),checks:checklist.map((_,i)=>$('#vc-check-'+i).checked)};}
  function save(){if(records[date].closed)return;if(persist({...records,[date]:current()}))toast('Shift progress saved');}
  function finalise(){
    const r=current();if(!r.checks.every(Boolean))return toast('Confirm each closing check before finalising.');
    if(!persist({...records,[date]:r}))return;
    openDialog('Finalise this trading day?',display(date),'The saved report will keep the closing figures and shift commentary.',btn('Cancel','closeDialog()')+button('Finalise report','confirmClose()','primary'));
  }
  function confirmClose(){const r=records[date];if(r.closed||!r.checks.every(Boolean))return;
    if(persist({...records,[date]:{...r,closed:true,snapshot:figures(date)}})){closeDialog();render();toast('Trading day closed');}}
  function download(d){
    const f=records[d].snapshot||figures(d),lines=[['Venue','Date','Status','Orders','Sales','Product cost','Labour cost','Fees','Rating'],[venue,d,records[d].closed?'Closed':'Open',f.orders,f.sales.toFixed(2),f.food.toFixed(2),f.labour.toFixed(2),f.fees.toFixed(2),records[d].rating||'']];
    const url=URL.createObjectURL(new Blob([lines.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download=venue+'-'+d+'-end-of-day.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function open(d){date=d;render();}
  return {page(store){load(store);return head('End of Day',esc(store.name))+'<section class="venue-settings">'+(date?report():register())+'</section>';},open,back(){date='';render();},create,createSave,save,finalise,confirmClose,download,expand(v){document.querySelectorAll('.vc-section').forEach(el=>el.open=v);},filter(i,value){if(i)to=value;else from=value;render();}};
})();
