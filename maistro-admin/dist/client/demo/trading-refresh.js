// Patch existing nodes so a trading tick cannot reset scrolling, focus or open details.
function patchTradingChildren(parent, next) {
  for (let i=0; i<next.childNodes.length; i++) {
    const source=next.childNodes[i], node=parent.childNodes[i];
    if (!node) {parent.append(source.cloneNode(true));continue;}
    if (node.nodeName!==source.nodeName || node.namespaceURI!==source.namespaceURI) {
      node.replaceWith(source.cloneNode(true));continue;
    }
    if (node.nodeType!==1) {
      if(node.nodeValue!==source.nodeValue)node.nodeValue=source.nodeValue;
      continue;
    }
    for(const attr of node.getAttributeNames()){
      if(attr==='open'||attr==='data-presenter-mark')continue;
      if(!source.hasAttribute(attr))node.removeAttribute(attr);
    }
    for(const {name,value} of source.attributes)
      if(node.getAttribute(name)!==value)node.setAttribute(name,value);
    patchTradingChildren(node,source);
  }
  while(parent.childNodes.length>next.childNodes.length)parent.lastChild.remove();
}
let tradingScrollAt=-Infinity;
document.addEventListener('scroll',()=>{tradingScrollAt=performance.now();},{capture:true,passive:true});
function refreshTradingView(){
  if(performance.now()-tradingScrollAt<500 || document.querySelector('dialog[open]'))return;
  const root=document.querySelector('#main');
  if(!root || root.querySelector('.mf-list,.vt,.venue-settings') || root.contains(document.activeElement) && document.activeElement.matches('input,textarea,select,[contenteditable=true]'))return;
  // Historical analytics are fixed. Keep live charts, totals and drilldowns on one snapshot.
  if(root.querySelector('.vr-report')){
    if(bdTo!==bdDate(0)||performance.now()-(refreshTradingView.analyticsAt??0)<30000)return;
    refreshTradingView.analyticsAt=performance.now();
    const template=document.createElement('template');
    template.innerHTML=hqSectionPage();
    patchTradingChildren(root.querySelector('.vr-body'),template.content.querySelector('.vr-body'));
    return;
  }
  const fragment=document.createElement('template');
  if(route==='home'){
    const content=root.querySelector('#lw-content');
    if(!content)return;
    fragment.innerHTML=wallContent();
    // A longer order name can wrap onto a second line above the visible card.
    const anchor=[...content.querySelectorAll('section')].find(card=>{
      const rect=card.getBoundingClientRect();return rect.bottom>0 && rect.top<innerHeight;
    });
    const before=anchor?.getBoundingClientRect().top;
    patchTradingChildren(content,fragment.content);
    if(anchor?.isConnected && window.scrollY>0){
      const shift=anchor.getBoundingClientRect().top-before;
      if(Math.abs(shift)>=1)window.scrollBy({top:shift,behavior:'instant'});
    }
    const stamp=root.querySelector('#lw-updated');
    if(stamp && stamp.textContent!==wall.updated)stamp.textContent=wall.updated;
    return;
  }
  let html;
  if(route==='stock' && !ct.active)html=stockPage();
  else if(typeof storeRoutes!=='undefined' && storeRoutes.has(route))html=storeSectionPage();
  else if(typeof hqRoutes!=='undefined' && hqRoutes.has(route))html=hqSectionPage();
  else if(route==='reports' && (tabState.reports==='Dashboards'||['breakdown','sales-mix',...Object.keys(serviceTypes)].includes(irReportId)))html=reportsPage();
  else return;
  const anchor=route==='stock' && window.scrollY>0
    ? [...root.querySelectorAll('.card, .mx-kpis, .mx-headline, .ss-setup')].find(el=>el.getBoundingClientRect().bottom>0)
    : null;
  const before=anchor?.getBoundingClientRect().top;
  fragment.innerHTML=html;
  for(const selector of ['.fl-kpis','.fl-charts','.fl-trend','.fl-adjustments','.ah-kpis','.ah-grid','.mx-kpis','.fd-metrics','.fn-kpis','table']){
    const existing=root.querySelectorAll(selector), next=fragment.content.querySelectorAll(selector);
    if(existing.length!==next.length)continue;
    existing.forEach((node,i)=>{if(node.isConnected && !node.closest('dialog'))patchTradingChildren(node,next[i]);});
  }
  if(anchor?.isConnected){
    const delta=anchor.getBoundingClientRect().top-before;
    if(Math.abs(delta)>=1)window.scrollBy({top:delta,behavior:'instant'});
  }
}
  const stockNames={buns:'Brioche bun',patties:'Irish beef patty',boxes:'Burger box',drinks:'Coca-Cola 330ml'};
  function connectCatalogue(){
    for(const [key,name] of Object.entries(stockNames)){
      const item=stockCatalogue.find(s=>s.name===name);
      if(!item)continue;
      const scale=key==='patties' && item.unit==='kg'?.15:1;
      Object.defineProperty(item,'quantity',{enumerable:true,configurable:true,
        get(){return Math.round(wallInventory()[key]*scale*1000)/1000;},
        set(quantity){
          const selected=wall.venues.filter(v=>wall.venue==='all'||v.id===wall.venue);
          const delta=(quantity-this.quantity)/scale;
          const total=selected.reduce((sum,v)=>sum+Math.max(0,wall.inventory[v.id][key]),0);
          for(const v of selected)wall.inventory[v.id][key]+=delta*(total?Math.max(0,wall.inventory[v.id][key])/total:1/selected.length);
        }
      });
    }
  }

function recentStockMovements(){
  if(typeof wall==="undefined")return mx.ledger;
  const sales=wall.latest.filter(o=>wall.venue==='all'||o.venue===wall.venue);
  const movements=sales.flatMap(order=>Object.entries(order.usage||{}).map(([key,units])=>{
    const item=stockCatalogue.find(s=>s.name===stockNames[key]);
    if(!item||!order.balance)return null;
    const scale=key==='patties' && item.unit==='kg'?.15:1;
    return {item:item.id,type:'Sale',source:'#'+order.id,time:order.at,delta:-units*scale,
      balance:Math.round(order.balance[key]*scale*1000)/1000,unitCost:item.cost};
  }).filter(Boolean));
  return mx.ledger.concat(movements);
}
