// Display names and common label spellings. Match complete words, then one-character OCR errors.
const brands=`Jameson|Powers|Bushmills|Black Bush|Redbreast|Green Spot|Yellow Spot|Blue Spot|Red Spot|Midleton|Tullamore Dew|Teeling|Dingle|West Cork|The Irishman|Writers’ Tears|Roe & Co|Proper No. Twelve|Slane|Paddy|Kilbeggan|Connemara|Knappogue Castle|The Sexton|Drumshanbo|Glendalough|Waterford|The Whistler|The Dead Rabbit|Clonakilty|Method and Madness|The Busker|Tyrconnell|Pearse Lyons|Lambay|Bushmills Black Bush|Hinch|Two Stacks|McConnell’s|Grace O’Malley|Fercullen|The Dubliner|The Dublin Liberties|Sailor’s Home|Quiet Man|Dunville’s|The Pogues|Ha’penny|Thin Lizzy|Killarney|Jack Daniel’s|Jim Beam|Maker’s Mark|Bulleit|Woodford Reserve|Wild Turkey|Buffalo Trace|Knob Creek|Four Roses|Evan Williams|Southern Comfort|Fireball|Gentleman Jack|Elijah Craig|Sazerac|Basil Hayden|Michter’s|Canadian Club|Crown Royal|Johnnie Walker|Chivas Regal|Ballantine’s|The Famous Grouse|Dewar’s|Bell’s|Monkey Shoulder|Glenfiddich|The Glenlivet|Glenmorangie|The Macallan|Talisker|Lagavulin|Laphroaig|Ardbeg|Oban|Highland Park|The Balvenie|Dalmore|Bowmore|Glenfarclas|Glen Grant|Aberlour|Jura|Auchentoshan|Glenkinchie|GlenDronach|Glenrothes|Cardhu|Dalwhinnie|Cutty Sark|J&B|Whyte & Mackay|Compass Box|Bruichladdich|Nikka|Hibiki|Yamazaki|Hakushu|Suntory|Toki
Absolut|Smirnoff|Grey Goose|Ketel One|Belvedere|Cîroc|Tito’s|Finlandia|Stolichnaya|Stoli|Żubrówka|Haku|Crystal Head|Skyy|Russian Standard|Eristoff|Wyborowa|Chopin|Reyka|Au Vodka|Three Olives|Nemiroff|Danzka|Boru|Black Cow|Kalak|Hendrick’s|Bombay Sapphire|Bombay Dry|Tanqueray|Gordon’s|Beefeater|Monkey 47|Malfy|Gin Mare|Roku|The Botanist|Brockmans|Whitley Neill|Opihr|Plymouth|Sipsmith|Aviation|Hayman’s|Martin Miller’s|Portobello Road|Silent Pool|Bloom|Edinburgh Gin|Gunpowder|Blackwater|Bertha’s Revenge|Graham Norton|Jawbox|An Dúlamán|Boatyard|Shortcross|Silver Spear|Listoke|Mór Irish Gin|Boodles|Puerto de Indias|Nordés|Four Pillars|Míl Gin|Copeland
Bacardí|Captain Morgan|Malibu|Havana Club|Kraken|Sailor Jerry|Mount Gay|Appleton Estate|Wray & Nephew|Goslings|Lamb’s|Pusser’s|Diplomático|Bumbu|Zacapa|El Dorado|Flor de Caña|Planteray|Plantation|Dead Man’s Fingers|Koko Kanu|Brugal|Barceló|Don Papa|Myers’s|Doorly’s|Cachaça 51|Leblon|Jose Cuervo|Patrón|Don Julio|Olmeca|Olmeca Altos|Espolòn|Casamigos|Clase Azul|Cazadores|El Jimador|Herradura|Sierra Tequila|1800 Tequila|Teremana|Fortaleza|Ocho|Código 1530|Del Maguey|Montelobos|Hennessy|Rémy Martin|Courvoisier|Martell|Hine|Camus|St-Rémy|Three Barrels|Torres|Metaxa
Baileys|Five Farms|Coole Swan|Carolans|Kahlúa|Tia Maria|Disaronno|Cointreau|Grand Marnier|Aperol|Campari|Cynar|Martini|Cinzano|Carpano|Dolin|Lillet|Noilly Prat|Pimm’s|Pernod|Ricard|Jägermeister|Sambuca Molinari|Luxardo|Antica Sambuca|Galliano|Midori|Chambord|Frangelico|Drambuie|Bénédictine|Chartreuse|St-Germain|Passoã|Archers|De Kuyper|Bols|Monin|Giffard|Fernet Branca|Averna|Amaro Montenegro|Amaro Nonino|Ramazzotti|Angostura|Peychaud’s|Licor 43|Mozart|Sheridan’s|Corky’s|Aftershock|Goldschläger|RumChata|Sourz|Italicus|Limoncello di Capri|Villa Massa|Disaronno Velvet|Marie Brizard|Tempus Fugit|Select Aperitivo|Seedlip|Lyre’s|Bottega|Tequila Rose
Guinness|Heineken|Budweiser|Peroni|Corona Extra|Moretti|Birra Moretti|Coors|Carlsberg|Rockshore|Bulmers|Magners|Kopparberg|Orchard Thieves|Rekorderlig|Erdinger|Estrella Damm|Estrella Galicia|San Miguel|Asahi|Beck’s|Stella Artois|Desperados|Sol Beer|Modelo|BrewDog|Hop House 13|O’Hara’s|Galway Bay|Kinnegar|Wicklow Wolf|White Claw|West Coast Cooler|Smirnoff Ice|WKD|Bacardí Breezer|Schweppes|Fever-Tree|Fentimans|Britvic|Coca-Cola|Sprite|Fanta|Pepsi|Club Orange|Ballygowan|San Pellegrino|Red Bull|Moët & Chandon|Veuve Clicquot|Bollinger|Laurent-Perrier|Piper-Heidsieck|Dom Pérignon|Taittinger|Pommery|Mumm|Freixenet|La Marca|Mionetto|Villa Maria|Oyster Bay|Cloudy Bay|Barefoot|Yellow Tail|Jacob’s Creek|Casillero del Diablo|Wolf Blass|Campo Viejo|Santa Rita|Gallo|McGuigan|Faustino|Marqués de Riscal|19 Crimes|Kylie Minogue`.split(/[|\n]/)
const norm=s=>s.toLowerCase().normalize('NFD').replace(/ł/g,'l').replace(/[^a-z0-9]/g,'')
function library(saved){
 const map=new Map()
 for(const s of [...brands,...saved])if(norm(s))map.set(norm(s),s)
 for(const [a,b] of Object.entries({macallan:'The Macallan',glenlivet:'The Glenlivet',balvenie:'The Balvenie',tullamore:'Tullamore Dew',cuervo:'Jose Cuervo',jackdaniels:'Jack Daniel’s',jdtennessee:'Jack Daniel’s',greygoose:'Grey Goose',bombay:'Bombay Sapphire',johnnywalker:'Johnnie Walker',famousgrouse:'The Famous Grouse',titos:'Tito’s',jager:'Jägermeister',botanist:'The Botanist',chivas:'Chivas Regal',corona:'Corona Extra',moet:'Moët & Chandon'}))map.set(a,b)
 return map
}
function near(a,b){
 if(a.length<6||Math.abs(a.length-b.length)>1)return false
 let i=0,j=0,d=0
 while(i<a.length&&j<b.length){
  if(a[i]===b[j]){i++;j++;continue}
  if(++d>1)return false
  if(a.length>=b.length)i++
  if(b.length>=a.length)j++
 }
 return d+a.length-i+b.length-j===1
}
function identify(words,map){
 const hits=[]
 for(let i=0;i<words.length;i++){
  let key='',best
  for(let j=i;j<Math.min(i+5,words.length);j++){
   const w=words[j],prev=words[j-1]
   if(j>i&&w.x!=null&&(w.x-prev.right>2*Math.max(prev.h,w.h)||Math.abs(w.y-prev.y)>2*Math.max(prev.h,w.h)))break
   key+=norm(w.text)
   if(map.has(key))best={product:map.get(key),end:j}
   else if(!best&&key.length>=6){
    const choices=[...map.keys()].filter(k=>near(key,k))
    if(choices.length===1)best={product:map.get(choices[0]),end:j,possible:true}
   }
  }
  if(best){hits.push({...best,words:words.slice(i,best.end+1)});i=best.end}
 }
 return hits
}
function readShelf(tsv,width,height,map){
 const words=tsv.split('\n').map(l=>l.split('\t')).filter(r=>r[0]==='5'&&norm(r[11]||'')).map(r=>({x:+r[6],right:+r[6]+ +r[8],y:+r[7]+r[9]/2,h:+r[9],text:r[11]}))
 const hits=identify(words,map).map(hit=>{
  const x=(Math.min(...hit.words.map(w=>w.x))+Math.max(...hit.words.map(w=>w.right)))/2
  const y=hit.words[0].y
  const size=words.filter(w=>Math.abs((w.x+w.right)/2-x)<width*.06&&w.y>=y-12).sort((a,b)=>a.y-b.y).map(w=>w.text).join(' ').match(/\b(\d{1,4}(?:[.,]\d+)?)\s*(ml|cl|l)\b/i)
  const ml=size&&Math.round(parseFloat(size[1].replace(',','.'))*({ml:1,cl:10,l:1000}[size[2].toLowerCase()]))
  return {x:x/width,y:y/height,product:hit.product,possible:!!hit.possible,size:ml>=20&&ml<=5000?ml:'',fill:''}
 }).sort((a,b)=>a.x-b.x)
 return hits.filter((p,i)=>!hits.slice(0,i).some(q=>Math.abs(p.x-q.x)<.035&&Math.abs(p.y-q.y)<.32))
}
const storageKey='maistro.bottles.'+location.hash.slice(1)
const $=id=>document.getElementById(id), ctx=$('cv').getContext('2d'), nameField=$('product'), size=$('size'), shape=$('shape'), range=$('range')
let rows=JSON.parse(localStorage.getItem(storageKey)||'[]'), photo, a=.2,b=.9,y=.48,off=0,h=1,sample=true,seq=0,worker,keep=false,manual=false,review=false
function counts(){
 $('cnt').textContent=rows.length
 $('catalog').replaceChildren(...Array.from(new Set([...rows.map(r=>r.product),...brands]),v=>new Option(v,v)))
}
counts()
function volume(t){
 let k=+shape.value,u=Math.min(1,k+.13),w=Math.max(0,Math.min(t,u)-k)
 return Math.min(t,k)+w-.4*w*w/.13+.2*Math.max(0,t-u)
}
function update(){
 let p=+range.value,m=Math.round(p*size.value/100)
 $('percent').textContent=$('pct').textContent=p+'%'
 $('ml').textContent=size.value&&size.checkValidity()?m+' ml':'— ml'
 $('serves').textContent=size.value&&size.checkValidity()?'≈ '+(m/35.5).toFixed(1)+' × 35.5 ml':''
 for(let [key,v] of [['topline',a],['bottomline',b],['level',y]]){
 let el=$(key);el.style.top=off+v*h+'px';el.hidden=manual||!photo
 }
 $('save').disabled=sample||!nameField.value.trim()||!size.value||!size.checkValidity()||review
}
function calculate(){range.value=Math.round(100*volume((b-y)/(b-a))/volume(1));update()}
function slide(){let low=0,high=1;for(let i=0;i<18;i++){let f=(low+high)/2;if(volume(f)/volume(1)<range.value/100)low=f;else high=f}y=b-low*(b-a);update()}
range.oninput=()=>{review=false;if(!manual&&!sample)$('feedback').textContent='Check label, size and fill before saving.';slide()};size.oninput=nameField.oninput=update;shape.onchange=()=>manual?slide():calculate()
function draw(){
 const c=$('cv'),w=c.width=c.clientWidth*2,H=c.height=c.clientHeight*2
 ctx.clearRect(0,0,w,H)
 if(photo){
 let scale=Math.min(w/photo.width,H/photo.height);h=photo.height*scale/2;off=H/4-h/2
 ctx.drawImage(photo,(w-photo.width*scale)/2,off*2,photo.width*scale,h*2)
 }else{ctx.fillStyle='#bcdfd6';ctx.font='36px system-ui';ctx.textAlign='center';ctx.fillText('Enter the bottle details',w/2,H/2)}
 update()
}
new ResizeObserver(draw).observe($('stage'))
for(let id of ['topline','bottomline','level']){
 let el=$(id)
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{
 if(!el.hasPointerCapture(e.pointerId))return
 let v=Math.max(0,Math.min(1,(e.clientY-$('stage').getBoundingClientRect().top-off)/h))
 if(id==='topline')a=Math.min(v,b-.12)
 if(id==='bottomline')b=Math.max(v,a+.12)
 if(id==='level'){y=v;review=false;if(!sample)$('feedback').textContent='Check label, size and fill before saving.'}
 y=Math.min(b,Math.max(a,y));calculate()
 }
}
function init(demo){
 $('singleAdjust').parentElement.hidden=true
 seq++;manual=!demo;sample=demo;review=false;photo=null
 $('badge').textContent=demo?'Sample bottle':'Manual entry'
 $('side').hidden=true
 $('status').textContent=demo?'Drag the green line to try it. Scan your own bottle to start counting.':'Enter the label and size, then set the percentage with the slider.'
 $('feedback').textContent=demo?'Sample excluded from stocktake':''
 nameField.value=demo?'Harbour Irish Whiskey':'';size.value=700;shape.value='.74';range.value=demo?80:100
 if(demo){let img=new Image(),ticket=seq;img.onload=()=>{if(ticket!==seq)return;photo=img;a=.22;b=.906;y=334/700;draw();calculate()};img.src='bottle.svg'}
 draw()
}
$('reset').onclick=()=>init(true);$('manual').onclick=()=>{init(false);nameField.focus()};init(true)
function pick(id,side=false){keep=side;$(id).value='';$(id).click()}
$('camera').onclick=()=>pick('snap');$('upload').onclick=()=>pick('file');$('side').onclick=()=>pick('snap',true)
function edge(src){
 let c=document.createElement('canvas');c.width=300;c.height=500
 let g=c.getContext('2d');g.drawImage(src,0,0,300,500)
 let d=g.getImageData(0,0,300,500).data
 let scores=[]
 for(let j=120;j<445;j++){
 let parts=[]
 for(let start of [98,124,150,176]){
 let sum=0
 for(let color=0;color<3;color++){
 let diff=0
 for(let x=start;x<start+26;x++)for(let q=1;q<=4;q++)diff+=d[((j+q)*300+x)*4+color]-d[((j-q)*300+x)*4+color]
 sum+=Math.abs(diff)/312
 }
 parts.push(sum)
 }
 let paper=0
 for(let k of [-7,7]){
 let bright=0
 for(let x=105;x<195;x++){
 let i=((j+k)*300+x)*4
 if(Math.min(d[i],d[i+1],d[i+2])>157)bright++
 }
 if(bright>55)paper++
 }
 scores.push([(Math.min(...parts)*.75+parts.reduce((s,n)=>s+n,0)/16)*(paper===1?.32:1),j])
 }
 scores.sort((a,b)=>b[0]-a[0])
 return scores[0][0]>13?scores[0][1]/500:null
}
async function labelReader(){
 worker ||= Tesseract.createWorker('eng',1,{workerPath:new URL('.',location.href).href.slice(0,-1)+'/worker.min.js',corePath:new URL('.',location.href).href.slice(0,-1)+'/tesseract-core-lstm.wasm.js',langPath:new URL('.',location.href).href.slice(0,-1),workerBlobURL:false})
 let w=await worker;await w.setParameters({tessedit_pageseg_mode:'11'})
 return w
}
// Estimate shelf tilt from aligned horizontal edges, ignoring isolated reflections.
function tilt(gray,w,h){
 const xs=[],ys=[],step=Math.max(2,Math.ceil(Math.max(w,h)/480))
 for(let y=step;y<h-step;y+=step)for(let x=step;x<w-step;x+=step){
  let i=y*w+x
  if(Math.abs(gray[i-step*w]-gray[i+step*w])>15+Math.abs(gray[i-step]-gray[i+step])){
    xs.push(x);ys.push(y)
  }
 }
 if(xs.length<100)return 0
 const bins=new Uint32Array(h+w+4)
 let best=0,base=0,angle=0
 for(let a=-12;a<=12;a+=.5){
  const slope=Math.tan(a*Math.PI/180)
  bins.fill(0)
  for(let i=0;i<xs.length;i++)bins[Math.round((ys[i]+(w/2-xs[i])*slope)/step)]++
  let score=0
  for(let j=1;j<bins.length;j++)score+=bins[j]*(bins[j]+bins[j-1])
  if(!a)base=score
  if(score>best){best=score;angle=a}
 }
 return best>base*1.12?angle:0
}
// Stretch exposure and compensate for uneven lighting using a rolling local mean.
function enhancePixels(rgba,w,h,strong){
 const gray=new Uint8Array(w*h),hist=new Uint32Array(256)
 for(let i=0;i<gray.length;i++){
  const j=i*4
  gray[i]=(77*rgba[j]+150*rgba[j+1]+29*rgba[j+2])>>8
  hist[gray[i]]++
 }
 let lo=0,hi=255,n=0,m=0
 while(lo<254&&(n+=hist[lo])<gray.length*.015)lo++
 while(hi>0&&(m+=hist[hi])<gray.length*.985)hi--
 const gain=Math.min(6,255/Math.max(1,hi-lo))
 const r=strong?14:32,col=new Int32Array(w)
 for(let y=-r;y<h;y++){
  const add=(y+r)*w,drop=(y-r-1)*w
  for(let x=0;x<w;x++){
   if(add<gray.length)col[x]+=gray[add+x]
   if(drop>=0)col[x]-=gray[drop+x]
  }
  if(y<0)continue
  let sum=0,rows=Math.min(y+r+1,h)-Math.max(0,y-r)
  for(let x=-r;x<w;x++){
   if(x+r<w)sum+=col[x+r]
   if(x>r)sum-=col[x-r-1]
   if(x<0)continue
   const i=y*w+x,mean=sum/(rows*(Math.min(w,x+r+1)-Math.max(0,x-r)))
   const global=(gray[i]-lo)*gain,detail=(gray[i]-mean)*gain
   const v=strong?185+detail*3:global*.8+36+detail*.85
   rgba[i*4]=rgba[i*4+1]=rgba[i*4+2]=v
  }
 }
 return tilt(gray,w,h)
}
function corrected(src,strong){
 const w=src.width,h=src.height,c=document.createElement('canvas')
 c.width=w;c.height=h
 const g=c.getContext('2d')
 g.drawImage(src,0,0)
 const pixels=g.getImageData(0,0,w,h),angle=enhancePixels(pixels.data,w,h,strong)
 g.putImageData(pixels,0,0)
 if(!angle)return {canvas:c,angle}
 const rad=angle*Math.PI/180,cos=Math.cos(rad),sin=Math.sin(rad)
 const out=document.createElement('canvas')
 out.width=Math.ceil(w*cos+h*Math.abs(sin));out.height=Math.ceil(h*cos+w*Math.abs(sin))
 const ctx=out.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,out.width,out.height)
 ctx.translate(out.width/2,out.height/2);ctx.rotate(-rad);ctx.drawImage(c,-w/2,-h/2)
 c.width=0
 return {canvas:out,angle}
}
function unrotate(point,w,h,cw,ch,angle){
 const a=angle*Math.PI/180,x=(point.x-.5)*cw,y=(point.y-.5)*ch
 return {...point,x:.5+(x*Math.cos(a)-y*Math.sin(a))/w,y:.5+(x*Math.sin(a)+y*Math.cos(a))/h}
}
function previewScan(src,view){
 const c=$(view),scale=Math.min(1,640/src.width,540/src.height)
 c.width=src.width*scale;c.height=src.height*scale
 c.getContext('2d').drawImage(src,0,0,c.width,c.height)
 c.parentElement.hidden=false
}
async function smartRead(src,shelf,current){
 const w=await labelReader(),map=library(rows.map(r=>r.product))
 const output=shelf?'message':'status',view=shelf?'shelfAdjust':'singleAdjust'
 let best=null,alternative=null
 for(let i=0;i<3;i++){
  if(!current())return
  if(i===2&&best?.hits.length&&!best.hits.some(b=>b.possible)&&best.conf>=65)break
  $(output).textContent=['Reading the original…','Checking contrast and tilt…','Trying stronger shadow correction…'][i]
  const {canvas,angle}=i?corrected(src,i===2):{canvas:src,angle:0}
  try{
   const {data}=await w.recognize(canvas,{}, {tsv:true,text:true})
   if(!current())return
   const hits=shelf?readShelf(data.tsv,canvas.width,canvas.height,map).map(p=>unrotate(p,src.width,src.height,canvas.width,canvas.height,angle)).filter(p=>p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1):identify(data.text.split(/\s+/).filter(Boolean).map(text=>({text})),map).slice(0,1)
   const conf=Number(data.confidence)||0
   const score=hits.reduce((s,b)=>s+(b.possible?45:120)+(b.size?8:0),0)+conf*.4
   const result={hits,conf,score,text:data.text,pass:i,angle}
   if(i&&(!alternative||score>alternative.score)){
    alternative=result
    previewScan(canvas,view)
    $(view).previousElementSibling.textContent='View adjusted image'+(angle?' · '+Math.abs(angle)+'° straightened':'')
   }
   if(!best||score>best.score)best=result
  }catch(err){if(!best)throw err;break}
  finally{if(i)canvas.width=0}
 }
 best.angle=alternative?.angle||0
 best.note=best.pass?'Adjusted image selected. ':'Original image selected. '
 if(best.conf<55)best.note+='Low confidence. Try a closer photo without glare. '
 return best
}

async function read(src,ticket){
 try{
 const c=document.createElement('canvas'),g=c.getContext('2d')
 const scale=Math.min(2,1200/(src.width*.84),1800/(src.height*.8))
 c.width=Math.round(src.width*.84*scale);c.height=Math.round(src.height*.8*scale)
 g.drawImage(src,src.width*.08,src.height*.15,src.width*.84,src.height*.8,0,0,c.width,c.height)
 const result=await smartRead(c,false,()=>ticket===seq)
 if(seq!==ticket)return
 let raw=result.text,match=result.hits[0]?.product
 let lines=raw.split('\n').map(l=>l.trim()).filter(l=>/^[a-zA-ZÀ-ž][a-zA-ZÀ-ž ’'&.-]{3,37}$/.test(l)).sort((a,b)=>b.length-a.length)
 let line=lines.find(l=>!/^(irish whiskey|vodka|whisky|gin|london dry gin|rum|whiskey|dublin|distilled|product of .*|scotch whisky)$/i.test(l))||lines[0]
 let vol=raw.match(/\b(\d{1,4}(?:[.,]\d+)?)\s*(ml|cl|l)\b/i)
 if(!nameField.value)nameField.value=match||line||''
 let n=vol&&Math.round(parseFloat(vol[1].replace(',','.'))*({ml:1,cl:10,l:1000}[vol[2].toLowerCase()]))
 if(n>=20&&n<=50000&&!size.value)size.value=n
 $('status').textContent=result.note+(match||line?'Check the suggested label. ':'Enter the unreadable label. ')+(size.value?'Confirm size.':'Enter size in ml.')
 update()
 }catch{worker=null;if(seq===ticket)$('status').textContent='Label reader unavailable. Type the product and size.'}
}
$('snap').onchange=$('file').onchange=async e=>{
 let f=e.target.files[0];if(!f)return
 let ticket=++seq,side=keep,url=URL.createObjectURL(f)
 try{
 let img=new Image();img.src=url;await img.decode();if(ticket!==seq)return
 let src=document.createElement('canvas'),scale=Math.min(1,1800/Math.max(img.width,img.height));src.width=img.width*scale;src.height=img.height*scale;src.getContext('2d').drawImage(img,0,0,src.width,src.height)
 $('singleAdjust').parentElement.hidden=true;photo=src;sample=manual=false;review=true;a=.19;b=.92
 let line=edge(src);y=line||.56
 $('badge').textContent=line?'Suggested line':'Set fill line'
 $('feedback').textContent='Check Full and Base. Move the green line or slider to confirm.'
 $('side').hidden=false
 if(!side){nameField.value='';size.value='';shape.value='.74'}
 $('status').textContent=side?'Label retained. Check the fill level.':'Reading label on this device…'
 draw();calculate();if(!side)read(src,ticket)
 }catch{$('status').textContent='Unable to open image. Try a JPEG or manual entry.'}finally{URL.revokeObjectURL(url)}
}
function persist(next){
 try{localStorage.setItem(storageKey,JSON.stringify(next));rows=next;counts();return true}catch{alert('Storage unavailable. Allow browser storage to save.');return false}
}
function show(list){
 if(list)stopVoice()
 $('assisted').hidden=list||!assistMode
 $('mode').previousElementSibling.hidden=list||!!assistMode
 $("mode").hidden=list;$("shelf").hidden=list||!!assistMode||!shelfMode;
 $('scanner').hidden=list||!!assistMode||shelfMode;$('log').hidden=!list;$('scanTab').classList.toggle('on',!list);$('listTab').classList.toggle('on',list)
 if(list){
 $('total').textContent=rows.length+' bottle'+(rows.length===1?'':'s')+' · '+rows.reduce((s,r)=>s+r.ml,0).toLocaleString('en-IE')+' ml'
 $('entries').replaceChildren();$('clearAll').disabled=$('csv').disabled=!rows.length
 rows.forEach((r,i)=>{
 let el=document.createElement('div');el.className='row';el.innerHTML='<div class="sp"><strong></strong><br><small></small></div><b></b><button>Remove</button>'
 el.querySelector('strong').textContent=r.product;el.querySelector('small').textContent=r.size+' ml · '+r.fill+'% full';el.querySelector('b').textContent=r.ml+' ml'
 el.querySelector('button').onclick=()=>{if(confirm('Remove '+r.product+'?')){persist(rows.filter((_,j)=>j!==i));show(true)}}
 $('entries').append(el)
 })
 }
 window.scrollTo(0,0)
}
$('save').onclick=()=>{
 if($('save').disabled)return
 let r={product:nameField.value.trim(),size:+size.value,fill:+range.value,ml:Math.round(size.value*range.value/100),time:new Date().toISOString()}
 if(persist([r,...rows])){init(false);$('feedback').textContent=r.product+' · '+r.ml+' ml saved';$('badge').textContent='Bottle saved';$('status').textContent='Scan the next bottle or enter it manually.';window.scrollTo(0,0)}
}
$('another').onclick=$('scanTab').onclick=()=>show(false);$('listTab').onclick=()=>show(true)
$('clearAll').onclick=()=>{if(confirm('Delete all saved counts on this browser? Export first if needed.')){persist([]);show(true)}}
$('csv').onclick=()=>{
 let quote=x=>'"'+String(x).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
 let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([['Product,Size ml,Fill %,Remaining ml,Time UTC',...rows.map(r=>Object.values(r).map(quote).join(','))].join('\r\n')],{type:'text/csv'}));link.download='Maistro-stocktake.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
let shelfMode=false, batch=[], example=true, reading=false
const surface=$('shelfPhoto'), brush=surface.getContext('2d')
function mode(on){
 setAssist('')

 shelfMode=on
 $('solo').setAttribute('aria-pressed',String(!on))
 $('batch').setAttribute('aria-pressed',String(on))
 show(false)
}
$('solo').onclick=()=>mode(false)
$('batch').onclick=()=>mode(true)
function sampleShelf(){
 surface.width=1600;surface.height=720
 brush.fillStyle='#103835';brush.fillRect(0,0,1600,720)
 brush.fillStyle='#678177';brush.fillRect(0,668,1600,10)
 ;['JAMESON','ABSOLUT','JAMESON','CAMPARI'].forEach((label,i)=>{
   let x=i*400+200
   const rect=(w,y,h,r,c)=>{brush.fillStyle=c;brush.beginPath();brush.roundRect(x-w/2,y,w,h,r);brush.fill()}
   const c=['#397958','#bad1d7','#397958','#ad4345'][i]
   rect(96,60,220,18,c);rect(106,45,65,12,'#d7c88c');rect(320,218,450,65,c);brush.save()
   brush.beginPath();brush.roundRect(x-160,218,320,450,65);brush.clip()
   const level=[268,574,244,603][i]
   brush.fillStyle=['#122d16','#4c7a8a','#142f17','#500c11'][i];brush.fillRect(x-160,level,320,668-level)
   brush.restore()
   rect(300,314,220,12,'#fffdf3')
   brush.textAlign='center';brush.fillStyle='#10231d';brush.font='bold 48px Arial';brush.fillText(label,x,412)
   brush.font='32px Arial';brush.fillText('700 ml',x,480)
 })
}
sampleShelf()
function summary(){
 let ready=batch.length>0&&batch.every(b=>b.product.trim()&&Number.isInteger(+b.size)&&+b.size>=20&&+b.size<=50000&&b.fill!==''&&+b.fill>=0&&+b.fill<=100)
 const found=batch.filter(b=>b.level).length,missing=batch.filter(b=>b.fill==='').length
 $('levelSummary').textContent=found+' estimated · '+missing+' need a fill level'
 $('amount').textContent=batch.length+(batch.length===1?' bottle':' bottles')
 $('saveShelf').disabled=!ready||example||reading
 $('full').disabled=!batch.length
 $('summary').textContent=example?'Sample only · excluded from stocktake':ready?batch.reduce((t,b)=>t+Math.round(b.size*b.fill/100),0).toLocaleString('en-IE')+' ml estimated · saved on this browser when added':'Enter missing labels, sizes and fill levels.'
}
function renderShelf(){
 $('pins').replaceChildren();$('cards').replaceChildren()
 batch.forEach((b,i)=>{
  const pin=document.createElement('button'),card=document.createElement('article')
  pin.textContent=i+1;pin.style.left=Math.max(5,Math.min(95,b.x*100))+'%';pin.style.top=Math.max(8,Math.min(92,b.y*100))+'%'
  pin.onclick=()=>card.scrollIntoView({block:'center',behavior:'smooth'})
  $('pins').append(pin)
  const mark=document.createElement('span')
  mark.className='liquid'
  const note=document.createElement('div')
  note.className='fillNote'
  function showFill(){
   if(b.level){
    const l=b.level
    mark.textContent='≈ '+b.fill+'%'
    mark.style.cssText='left:'+l.x*100+'%;top:'+l.y*100+'%;width:'+l.width*100+'%;transform:translate(-50%,-100%) rotate('+l.angle+'deg)'
    $('pins').append(mark)
   }else mark.remove()
   note.textContent=b.fill===''?'Check manually · no clear level':(b.level?'Estimated ':'Entered ')+b.fill+'%'+(+b.size>0?' · '+Math.round(b.size*b.fill/100)+' ml':'')
   note.classList.toggle('missing',b.fill==='')
  }
  card.innerHTML='<div class="row"><span class="num">'+(i+1)+'</span><input aria-label="Bottle '+(i+1)+' brand" placeholder="Brand or label" list="catalog" maxlength="100"><button class="danger">Remove</button></div><small></small><div class="row"><label>Size (ml)<input type="number" min="20" max="50000" placeholder="ml" inputmode="numeric"></label><label>Fill (%)<input type="number" min="0" max="100" placeholder="0–100" inputmode="decimal"></label></div>'
  card.querySelector('small').textContent=b.possible?'Possible match · check spelling':''
  card.querySelectorAll('input').forEach((el,k)=>{let key=['product','size','fill'][k];el.value=b[key];el.oninput=()=>{b[key]=el.value;if(key==='fill'){b.level=null;b.edited=true}showFill();summary()}})
  card.querySelector('button').onclick=()=>{batch.splice(i,1);renderShelf()}
  card.append(note);showFill();$('cards').append(card)
 })
 summary()
}
surface.onclick=e=>{
 if(reading||$('reviewShelf').hidden)return
 const r=surface.getBoundingClientRect()
 batch.push({x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height,product:'',size:'',fill:''})
 estimateBatch();renderShelf();$('cards').lastChild.querySelector('input').focus()
}
$('full').onclick=()=>{batch.forEach(b=>{b.fill='100';b.level=null;b.edited=true});renderShelf()}
async function analyse(file){
 if(reading||(!example&&batch.length&&!confirm('Replace this unsaved shelf?')))return
 reading=true
 for(const id of ['example','take','browse'])$(id).disabled=true
 const msg=$('message')
 try{
  if(file){
   const url=URL.createObjectURL(file)
   try{
    const img=new Image();img.src=url;await img.decode()
    const scale=Math.min(1,2700/Math.max(img.width,img.height))
    surface.width=img.width*scale;surface.height=img.height*scale
    brush.drawImage(img,0,0,surface.width,surface.height)
   }finally{URL.revokeObjectURL(url)}
  }else {
   sampleShelf()
   const copy=document.createElement('canvas')
   copy.width=surface.width;copy.height=surface.height
   copy.getContext('2d').drawImage(surface,0,0)
   brush.save();brush.fillStyle='#061413';brush.fillRect(0,0,1600,720)
   brush.translate(800,360);brush.rotate(.07);brush.globalAlpha=.5;brush.drawImage(copy,-800,-360);brush.restore()
  }
  $('shelfAdjust').parentElement.hidden=true;example=!file;shelfAngle=0;batch=[];renderShelf();$('reviewShelf').hidden=true
  msg.textContent='Reading labels on this device…'
  try{
   const result=await smartRead(surface,true,()=>true)
   batch=result.hits
   shelfAngle=result.angle
   estimateBatch()
   msg.textContent=result.note+(batch.length?'Check the fill lines. Tap a missed label to add it.':'No known labels found. Tap each bottle or try a closer photo.')
  }catch(err){console.error('Shelf OCR',String(err));worker=null;msg.textContent='Label reader unavailable. Tap each bottle to enter its details.'}
  $('reviewShelf').hidden=false
 }catch{msg.textContent='This photo could not be opened. Try a JPEG.'}
 finally{reading=false;for(const id of ['example','take','browse'])$(id).disabled=false;renderShelf()}
}
$('example').onclick=()=>analyse(null)
for(const id of ['take','browse']){
 const field=$(id+'File')
 $(id).onclick=()=>{field.value='';field.click()}
 field.onchange=()=>{if(field.files[0])analyse(field.files[0])}
}
$('saveShelf').onclick=()=>{
 if(example||reading||$('saveShelf').disabled)return
 const items=batch.map(b=>({product:b.product.trim(),size:+b.size,fill:+b.fill,ml:Math.round(b.size*b.fill/100),time:new Date().toISOString()}))
 if(!persist([...items,...rows]))return
 $('shelfAdjust').parentElement.hidden=true;batch=[];example=true;sampleShelf();renderShelf();$('reviewShelf').hidden=true
 $('message').textContent='Shelf saved. Take a new photo to continue.';show(true)
}
// Each candidate is a horizontal strip with 11 tracks across the glass.
// Ratio features let the classifier compare bright and dim shelves.
function lineFeatures(lines,y){
 const avg=v=>v.reduce((a,b)=>a+b,0)/v.length
 const med=v=>v.slice().sort((a,b)=>a-b)[Math.floor(v.length/2)]
 const slice=(a,b)=>lines[y].map((_,x)=>avg(lines.slice(y+a,y+b).map(row=>row[x])))
 const upper=slice(-4,-1),lower=slice(1,4),above=slice(-9,-5),below=slice(5,9)
 const diff=upper.map((a,i)=>a-lower[i]),delta=med(diff),d=Math.abs(delta)
 const variation=(a,b)=>med(a.map((p,i)=>Math.abs(p-b[i])))/(d+2)
 const sharp=Math.abs(med(lines[y-1].map((p,i)=>p-lines[y+1][i])))/(d+2)
 const light=Math.max(med(upper),med(lower))
 return [d,Math.min(1,d/(light+1)),avg(diff.map(p=>+(p*Math.sign(delta)>d*.46))),
 Math.min(2,variation(above,upper)),Math.min(2,variation(lower,below)),Math.min(2,sharp),
 Math.min(2,med(diff.map(p=>Math.abs(p-delta)))/(d+2)),+(delta>0)]
}
function fillScore(features){
 const [weights,out,bias,intercept]=levelNet
 let score=intercept[0]
 for(let j=0;j<bias.length;j++){
  let h=bias[j]
  for(let i=0;i<weights.length;i++)h+=features[i+1]*weights[i][j]
  score+=Math.max(0,h)*out[j][0]
 }
 return 1/(1+Math.exp(-score))
}
const levelNet=[[[0.156027,0.0,-0.345554,-0.0,0.254555,0.527354,0.0,0.375237],[-1.288615,0.0,0.349306,-0.0,-0.658043,-3.033748,-0.0,2.401766],[-0.327936,-0.0,-0.30786,-0.0,0.141938,-1.022868,0.0,0.707621],[2.39656,-0.0,0.27567,-0.0,0.005256,5.194158,0.0,-3.072687],[1.140649,0.0,-0.330909,-0.0,-0.102522,-0.216369,0.0,-0.25265],[0.033433,0.0,0.073963,0.0,-0.192213,1.329129,0.0,-0.502294],[-1.511089,0.0,-0.126274,0.0,0.219835,1.484941,-0.0,1.028112]],[[-6.919762],[-0.0],[0.48571],[-0.0],[0.460985],[-8.207708],[0.0],[3.391225]],[1.65937,-0.39441,-0.315909,-0.519902,0.137343,1.500119,-0.243316,-1.41292],[-0.308032]]
// Assumes a single, tightly framed row. Resolve endpoints near the top
// and bottom of the frame, then integrate a tapered bottle cross-section.
function shelfLevels(data,w,h,points,angle){
 const rad=angle*Math.PI/180,cos=Math.cos(rad),sin=Math.sin(rad)
 for(const p of points){
  if(p.edited)continue
  p.fill='';p.level=null
  const cx=p.x*w,cy=p.y*h,centre=(cy-h/2)*cos-(cx-w/2)*sin
  const gap=Math.min(h*.72,...points.filter(q=>q!==p).map(q=>Math.abs(p.x-q.x)*w))
  const spacing=Math.min(h*.45,gap)
  if(spacing<30||h<150||Math.abs(centre)>h*.32)continue
  const width=spacing*.78
  function at(dx,t){
   const dy=(t-.5)*h-centre
   const x=Math.round(cx+dx*cos-dy*sin),y=Math.round(cy+dx*sin+dy*cos)
   if(x<0||x>=w||y<0||y>=h)return NaN
   const j=4*(y*w+x)
   return (data[j]*3+data[j+1]*6+data[j+2])/10
  }
  function boundary(start,end,span){
   let best=5,line=null
   for(let j=start;j<=end;j++){
    const diffs=[]
    for(let i=-3;i<=3;i++){
     const x=width*span*i/3
     diffs.push(Math.abs(at(x,(j-1)/250)-at(x,(j+1)/250)))
    }
    const v=diffs.sort((a,b)=>a-b)[2]
    if(v>best){best=v;line=j/250}
   }
   return line
  }
  const cap=boundary(6,43,.08),base=boundary(207,246,.23)
  if(!cap||!base)continue
  const height=base-cap
  const rows=Array.from({length:201},(_,i)=>Array.from({length:11},(_,j)=>at((j-5)*width*.059,cap+i*height/200)))
  const candidates=[]
  const brightness=rows.map(row=>row.slice().sort((a,b)=>a-b)[5])
  const paper=Math.max(...brightness.slice(45,180))
  for(let i=40;i<187;i++){
   const t=cap+i*height/200
   if(Math.abs(t-.5-centre/h)<.095)continue
   const features=lineFeatures(rows,i)
   if(features[5]<.55||features[3]>.65||features[4]>.65)continue
   if(t>.5+centre/h&&t<.5+centre/h+.29&&brightness[i-3]>=paper*.88)continue
   // Avoid hard transitions to bright paper and broad background shadows.
   if(features[0]<6||features[1]>.73||features[2]<.8||!features[7])continue
   const score=fillScore(features)
   if(score<.86||!Number.isFinite(score))continue
   const outer=[-.5,.5].map(f=>Math.abs(at(f*gap,t-.009)-at(f*gap,t+.009)))
   if(outer.every(d=>d>features[0]*.63))continue
   candidates.push({i,t,quality:score*Math.min(1,features[0]/18)})
  }
  candidates.sort((a,b)=>b.quality-a.quality)
  const best=candidates[0]
  if(!best||candidates.some(c=>Math.abs(c.i-best.i)>7&&c.quality>.7*best.quality))continue
  const dy=(best.t-.5)*h-centre
  const fraction=(1-best.i/200)/.94
  // Typical spirit bottle: body, shoulder, then narrow neck.
  const body=.72,shoulder=Math.min(.14,Math.max(0,fraction-body))
  const volume=Math.min(body,fraction)+shoulder-.42*shoulder**2/.14+.16*Math.max(0,fraction-.86)
  p.fill=String(Math.round(100*volume/(body+.14*.58+.14*.16)))
  p.level={x:(cx-dy*sin)/w,y:(cy+dy*cos)/h,width:width*.7/w,angle}
 }
}
function estimateBatch(){
 if(!batch.length)return
 const {width:w,height:h}=surface
 shelfLevels(brush.getImageData(0,0,w,h).data,w,h,batch,shelfAngle)
}
let shelfAngle=0
