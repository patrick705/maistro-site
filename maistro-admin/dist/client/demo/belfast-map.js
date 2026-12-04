// Fixed geographic extent keeps neighbourhood controls aligned with the underlying map at every width.
const belfastAreas=[[54.620,-5.956],[54.617,-5.945],[54.635,-5.978],[54.619,-5.977],[54.610,-5.935],[54.605,-5.960],[54.602,-5.927],[54.609,-5.984],[54.635,-5.933],[54.615,-5.998]];
function belfastMap(areas,key,config){
  const scale=2**14,tilesWide=6,tilesHigh=4;
  function project([lat,lon]){
    return [(lon+180)/360*scale,(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*scale];
  }
  const [cx,cy]=project([54.618,-5.961]),left=cx-tilesWide/2,top=cy-tilesHigh/2;
  const position=coords=>{const [x,y]=project(coords);return 'left:'+((x-left)/tilesWide*100)+'%;top:'+((y-top)/tilesHigh*100)+'%';};
  let tiles='';
  for(let y=Math.floor(top);y<top+tilesHigh;y++)for(let x=Math.floor(left);x<left+tilesWide;x++){
    tiles+='<img alt="" draggable="false" onerror="this.hidden=true" style="left:'+((x-left)/tilesWide*100)+'%;top:'+((y-top)/tilesHigh*100)+'%;width:'+(100/tilesWide+.03)+'%;height:'+(100/tilesHigh+.03)+'%" src="https://basemaps.cartocdn.com/light_nolabels/14/'+x+'/'+y+'.png">';
  }
  const sorted=[...areas].sort((a,b)=>b[key]-a[key]),peak=sorted[0][key]||1;
  const format=a=>key==='value'?lgMoney(a.value):a.n.toLocaleString();
  const select=i=>'lgState.area='+i+';render()';
  const pins=areas.map(a=>'<button class="bm-pin" data-mode="'+(config?([2,7,9].includes(a.i)?'surcharge':'zone'):lgState.map)+'" aria-label="'+a.name+', '+format(a)+'" aria-pressed="'+(a.i===lgState.area)+'" onclick="'+select(a.i)+'" style="'+position(belfastAreas[a.i])+';--tone:'+Math.round(72-43*a[key]/peak)+'%">'+(config?a.i+1:lgState.map==='Order pins'?a.n:'')+'</button>').join('');
  const chosen=areas[lgState.area];
  return '<div class="bm-layout"><section class="bm-chart" aria-label="Belfast delivery map"><div class="bm-tiles">'+tiles+'</div>'+(config?'<div class="bm-coverage"></div>':'')+pins+'<span class="bm-hub" style="'+position([54.613,-5.951])+'">◆ Venue</span><div class="bm-caption"><strong>Belfast</strong><small>Delivery areas</small></div><div class="bm-legend">'+(config?'Delivery area · Blue markers carry a surcharge':lgState.map==='Order pins'?'Orders per area':'Low <i></i> High · '+(key==='value'?'Revenue':'Orders'))+'</div><small class="bm-credit"><a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a> · <a href="https://carto.com/attributions">© CARTO</a></small></section><aside class="bm-list"><h3>'+(config?'Delivery zones':'Busiest areas')+'</h3>'+sorted.map((a,r)=>'<button aria-pressed="'+(a.i===chosen.i)+'" onclick="'+select(a.i)+'"><small>'+(r+1)+'</small><span>'+a.name+'</span><b>'+format(a)+'</b></button>').join('')+'</aside></div>';
}
