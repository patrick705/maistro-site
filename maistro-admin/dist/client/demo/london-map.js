// Fixed bands keep stores and reporting periods comparable.
const heatColours=['#fee5d9','#fcbba1','#fc9272','#fb6a4a','#ef3b2c','#cb181d','#99000d'];
const heatBands={
  count:{ceilings:[1,2,3,4,6,9],labels:['1','2','3','4','5–6','7–9','10+']},
  value:{ceilings:[2500,5000,7500,10000,15000,22500],labels:['≤£25','>£25–£50','>£50–£75','>£75–£100','>£100–£150','>£150–£225','>£225']}
};
let londonCamera;
let londonAllStores=false;
function londonSelectStore(index){
  londonAllStores=false;
  lgState.area=index;
  londonCamera=null;
  render();
}
function londonOffset(store,east,north){
  return [store.lat+north/111320,store.lon+east/(111320*Math.cos(store.lat*Math.PI/180))];
}
function londonOrderCell(order){
  let hash=2166136261;
  for(const char of order.id)hash=Math.imul(hash^char.charCodeAt(0),16777619)>>>0;
  const spread=hash%5===0?3:2;
  const q=(hash>>>8)%(2*spread+1)-spread;
  const r=(hash>>>16)%(2*spread+1)-spread-Math.round(q/2);
  return {q,r,hash};
}
function londonOrderPins(map,orders){
  const deliveries=orders.map(order=>{
    const {q,r,hash}=londonOrderCell(order);
    const east=180*Math.sqrt(3)*(q+r/2)+(hash%211)-105;
    const north=270*r+((hash>>>12)%211)-105;
    return {order,point:londonOffset(londonStores[order.area],east,north)};
  });
  const layer=L.layerGroup().addTo(map);
  function draw(){
    layer.clearLayers();
    const zoom=map.getZoom(),groups=new Map();
    for(const delivery of deliveries){
      const pixel=map.project(delivery.point,zoom);
      const key=zoom>=17?delivery.order.id:Math.floor(pixel.x/40)+','+Math.floor(pixel.y/40);
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(delivery);
    }
    for(const group of groups.values()){
      const n=group.length;
      const center=group.reduce((sum,d)=>[sum[0]+d.point[0]/n,sum[1]+d.point[1]/n],[0,0]);
      const label=n===1?'Order '+group[0].order.id:n+' orders';
      const marker=L.marker(center,{title:label,icon:L.divIcon({className:'delivery-order-pin',html:n===1?'•':String(n),iconSize:[26,26],iconAnchor:[13,13]})}).addTo(layer);
      if(n===1)marker.bindPopup(label+' · '+lgMoney(group[0].order.amount)+'<br>'+londonStores[group[0].order.area].name);
      else marker.bindTooltip(label).on('click',()=>map.setView(center,Math.min(17,zoom+2)));
    }
  }
  draw();
  map.on('zoomend',draw);
}
function londonHeat(map,store,orders,key,list){
  const cells=new Map(),radius=180;
  for(const order of orders){
    const {q,r}=londonOrderCell(order);
    const id=q+','+r;
    const cell=cells.get(id)||{q,r,count:0,value:0};
    cell.count++;cell.value+=order.amount;cells.set(id,cell);
  }
  const metric=key==='value'?'value':'count';
  const total=[...cells.values()].reduce((sum,c)=>sum+c[metric],0);
  const sorted=[...cells.values()].sort((a,b)=>b[metric]-a[metric]);
  if(list&&!sorted.length)list.insertAdjacentHTML('beforeend','<p>No deliveries in this period</p>');
  for(const [rank,cell] of sorted.entries()){
    const x=radius*Math.sqrt(3)*(cell.q+cell.r/2),y=radius*1.5*cell.r;
    const corners=Array.from({length:6},(_,i)=>{
      const theta=(60*i+30)*Math.PI/180;
      return londonOffset(store,x+radius*Math.cos(theta),y+radius*Math.sin(theta));
    });
    const value=key==='value'?cell.value:cell.count;
    const limits=heatBands[metric].ceilings;
    const colour=heatColours[limits.filter(limit=>value>limit).length];
    const layer=L.polygon(corners,{weight:1,color:'white',fillColor:colour,fillOpacity:.86}).addTo(map)
      .bindTooltip(cell.count+' orders · '+lgMoney(cell.value));
    if(list&&rank<10){
      const km=Math.hypot(x,y)/1000;
      const direction=['N','NE','E','SE','S','SW','W','NW'][(Math.round(Math.atan2(x,y)/(Math.PI/4))+8)%8];
      const label=km?km.toFixed(1)+' km '+direction:'At store';
      const button=document.createElement('button');
      button.innerHTML='<small>'+(rank+1)+'</small><span><i style="background:'+colour+'"></i>'+label+'</span><b>'+(metric==='value'?lgMoney(value):value+' orders')+'<small>'+Math.round(100*value/total)+'% of total</small></b>';
      button.onclick=()=>{map.panTo(londonOffset(store,x,y));layer.openTooltip();list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))};
      list.append(button);
    }
  }
}
function londonZones(map,store,index){
  const boundary=[[-1100,420],[-670,980],[150,1090],[880,700],[1030,80],[740,-330],[640,-800],[40,-1110],[-690,-840],[-980,-240]];
  const angle=index*.47;
  const project=([x,y])=>londonOffset(store,x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle));
  L.polygon(boundary.map(project),{color:'#bf414c',weight:3,fillOpacity:.13}).addTo(map).bindTooltip(store.name+' delivery area');
  if([2,7,9].includes(index))L.polygon([boundary[2],boundary[3],boundary[4],boundary[5],[340,-100],[330,420]].map(project),{color:'#2869ac',weight:2,fillOpacity:.22}).addTo(map).bindTooltip('Surcharge · £1.50');
}
function londonMap(areas,key,config,orders){
  const ranked=[...areas].sort((a,b)=>b[key]-a[key]);
  const selected=areas.find(a=>a.i===lgState.area)||areas[0];
  if(areas.length===1)londonAllStores=false;
  const overview=londonAllStores;
  const format=a=>key==='value'?lgMoney(a.value):a.n.toLocaleString();
  const heat=!config&&lgState.map==='Heatmap';
  const showCells=heat&&!overview;
  const labels=heatBands[key==='value'?'value':'count'].labels;
  const legend=config?'<b>Delivery area</b><b>Surcharge zone</b>':heat?(key==='value'?'Revenue':'Orders')+' per cell '+labels.map((label,i)=>'<span><i style="background:'+heatColours[i]+'"></i>'+label+'</span>').join(''):'';
  const panel='<div class="london-controls">'+(heat?lgTabs('metric',['Orders','Revenue']):'')+'<div class="london-key">'+legend+'</div></div><div class="bm-layout"><section class="london-chart" aria-label="London store map"></section><aside class="bm-list"><h3>'+(showCells?'Busiest areas':'London stores')+'</h3>'+(showCells?'':ranked.map(a=>'<button aria-pressed="'+(!overview&&a.i===selected.i)+'" onclick="londonSelectStore('+a.i+')"><small>'+String(a.i+1).padStart(2,'0')+'</small><span>'+a.name+'</span><b>'+format(a)+'</b></button>').join(''))+'</aside></div>';
  requestAnimationFrame(()=>{
    const el=document.querySelector('.london-chart');
    if(!el||el._leaflet_id)return;
    const map=L.map(el,{scrollWheelZoom:true});
    const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
    if(heat)el.classList.add('london-heat');
    let loaded=false;
    tiles.on('tileload',()=>{loaded=true;el.querySelector('.tile-message')?.remove()});
    tiles.on('tileerror',()=>{if(!loaded&&!el.querySelector('.tile-message'))el.insertAdjacentHTML('beforeend','<a class="tile-message" target="_blank" rel="noopener" href="https://www.openstreetmap.org/#map=12/51.51/-0.12">Street tiles unavailable · Open London map ↗</a>')});
    const points=[];
    for(const a of areas){
      const store=londonStores[a.i], point=[store.lat,store.lon];
      points.push(point);
      if(overview||a.i===selected.i){
        if(config)londonZones(map,store,a.i);
        if(heat)londonHeat(map,store,orders.filter(o=>o.area===a.i),key,showCells?el.nextElementSibling:null);
      }
      const marker=L.marker(point,{title:store.name,icon:L.divIcon({className:'london-pin',html:'<span aria-hidden="true">⌂</span>',iconSize:[25,25],iconAnchor:[12,12]})}).addTo(map);
      marker.bindTooltip(store.name+' · '+format(a),{direction:'top',offset:[0,-12]});
      marker.on('click',()=>londonSelectStore(a.i));
      if(!overview&&a.i===selected.i)marker.openTooltip();
    }
    const store=londonStores[selected.i];
    const cameraScope=overview?'all':store.id;
    if(londonCamera?.store===cameraScope)map.setView(londonCamera.center,londonCamera.zoom);
    else if(overview)map.fitBounds(L.latLngBounds(points).pad(.14),{padding:[25,25]});
    else map.setView([store.lat,store.lon],15);
    if(lgState.map==='Order pins')londonOrderPins(map,overview?orders:orders.filter(o=>o.area===selected.i));
    map.on('moveend',()=>{if(el.isConnected)londonCamera={store:cameraScope,center:map.getCenter(),zoom:map.getZoom()}});
    if(points.length>1){
      const scopeControl=L.control({position:'topright'});
      scopeControl.onAdd=()=>{
        const button=L.DomUtil.create('button','london-overview');
        button.textContent=overview?'Back to '+store.name:'Show all stores';
        L.DomEvent.disableClickPropagation(button);
        button.onclick=()=>{
          if(overview)londonSelectStore(selected.i);
          else{londonAllStores=true;londonCamera=null;render();}
        };
        return button;
      };
      scopeControl.addTo(map);
    }
    const observer=new ResizeObserver(()=>map.invalidateSize({pan:false}));
    observer.observe(el);
    const cleanup=new MutationObserver(()=>{if(!el.isConnected){observer.disconnect();cleanup.disconnect();map.remove()}});
    cleanup.observe(document.body,{childList:true,subtree:true});
  });
  return panel;
}
