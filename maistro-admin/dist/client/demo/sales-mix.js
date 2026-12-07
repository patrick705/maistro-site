reportCatalog.push({id:'sales-mix',title:'Sales Mix',domain:'Financial',desc:'Department, category and VAT sales with adjustments.',sources:['Ledger'],metrics:[]});
const mixDepartments=[
  ['Desserts','Food',20,6],['Dips','Food',0,4],['Doughballs','Sides',20,3],
  ['Half Pizzas','Pizza',20,1],['Loaded Sides','Sides',20,3],['Pizza Garlic Breads','Sides',20,6],
  ['Pizza LG14″','Pizza',20,13],['Pizza MD12″','Pizza',20,21],['Pizza SM10″','Pizza',20,10],
  ['Potato Sides & Chilli Bites','Sides',20,11],['Soft Drinks','Drinks',0,11],
  ['Toppings','Food',20,4],['Wings & Things','Sides',20,6],['Wraps/Melts','Sides',20,1]
];
const mixColumns=['Net of VAT after discount','Gross before discount','Discounts','Gross after discount','Total VAT amount'];
let mixPercent=false,mixCsv=[];
function mixSplit(amount,weights){
  const total=weights.reduce((a,b)=>a+b,0);let used=0,weight=0;
  return weights.map(w=>{weight+=w;const target=total?Math.round(amount*weight/total):0;const part=target-used;used=target;return part;});
}
function mixData(){
  const rows=mixDepartments.map(()=>[0,0,0,0,0]);
  const adjustments=new Map(['Delivery Charge','Processing Fee','Tip'].map(k=>[k,[0,0]]));
  for(let date=Date.parse(bdFrom);date<=Date.parse(bdTo);date+=86400000){
    const report=bdDay(Math.round((date-Date.parse(bdDate(0)))/86400000));if(!report)continue;
    const day=new Map(report.map(r=>[r.name,r]));
    const weights=mixDepartments.map(d=>d[3]);
    const gross=mixSplit(day.get('Food & Drinks Total').value,weights);
    const discounts=mixSplit(-day.get('Discounts').value,weights);
    const after=gross.map((v,i)=>v-discounts[i]);
    const vat=mixSplit(day.get('20.00%').value,after.map((v,i)=>mixDepartments[i][2]?v:0));
    rows.forEach((r,i)=>[after[i]-vat[i],gross[i],discounts[i],after[i],vat[i]].forEach((v,j)=>r[j]+=v));
    for(const [name,keys] of [['Delivery Charge',['Delivery fee']],['Processing Fee',['Online cash service total','Online service total','Just-Eat service total']],['Tip',['Tip']]]){
      const pair=adjustments.get(name);
      for(const key of keys){pair[0]+=day.get(key).n;pair[1]+=day.get(key).value;}
    }
  }
  return {rows,adjustments};
}
function mixReport(){
  const {rows,adjustments}=mixData();
  const totals=rows.reduce((sum,r)=>sum.map((x,j)=>x+r[j]),[0,0,0,0,0]);
  function grouped(index){const groups=new Map();mixDepartments.forEach((d,i)=>{
    const label=index===2?d[index].toFixed(2)+'%':d[index];
    const current=groups.get(label)||[0,0,0,0,0];
    groups.set(label,current.map((v,j)=>v+rows[i][j]));
  });return [...groups].sort((a,b)=>index===2?parseFloat(a[0])-parseFloat(b[0]):0).map(([label,v])=>[[label],v]);}
  mixCsv=[];
  function table(labels,entries,totalLabel,adjust=false){
    const cols=[...labels,...(adjust?['Count','Total']:mixColumns)];
    const sums=adjust?entries.reduce((a,[,r])=>[a[0]+r[0],a[1]+r[1]],[0,0]):totals;
    mixCsv.push(cols);
    const body=[...entries,[[totalLabel,...labels.slice(1).map(()=>'')],sums]].map(([keys,values],i)=>{
      const cells=values.map((v,j)=>adjust&&j===0?v:bdMoney.format(v/100));
      const shares=values.map((v,j)=>sums[j]?(100*v/sums[j]).toFixed(1)+'%':'—');
      const display=cells.map((c,j)=>mixPercent?c+' ('+shares[j]+')':c);
      mixCsv.push([...keys,...values.map((v,j)=>mixPercent?display[j]:adjust&&j===0?v:(v/100).toFixed(2))]);
      return '<tr class="'+(i===entries.length?'bd-total':'')+'"><th scope="row">'+keys[0]+'</th>'+[...keys.slice(1),...display].map(x=>'<td>'+x+'</td>').join('')+'</tr>';
    }).join('');
    mixCsv.push([]);
    return '<div class="bd-scroll" style="margin-bottom:20px" tabindex="0" aria-label="'+labels[0]+' sales mix"><table><thead><tr>'+cols.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>';
  }
  return reportHeader('Sales Mix','EUR',btn('Export CSV','mixExport()','primary','list'))+
    bdToolbar(`<button type="button" aria-pressed="${mixPercent}" onclick="mixPercent=!mixPercent;render()">${mixPercent?'Hide %':'Show %'}</button>`)+
    table(['Department','Category'],rows.map((r,i)=>[mixDepartments[i].slice(0,2),r]),'Total item sales')+
    table(['Category'],grouped(1),'Total category sales')+table(['VAT rate'],grouped(2),'Totals')+
    table(['Adjustments'],[...adjustments].map(([label,pair])=>[[label],pair]),'Totals',true);
}
function mixExport(){mxCsv('Sales-Mix-'+bdFrom+'-'+bdTo+'.csv',mixCsv);}
const mixPreviousDetail=irDetail;
irDetail=function(){return irReportId==='sales-mix'?mixReport():mixPreviousDetail();};
if(new URLSearchParams(location.search).get('report')==='sales-mix')rOpenReport('sales-mix');
