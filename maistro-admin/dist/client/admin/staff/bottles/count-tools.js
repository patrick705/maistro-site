// EAN-13, UPC-A and EAN-8. Never guess a product from an unknown code.
function validCode(code){
 return /^(\d{8}|\d{12}|\d{13}|\d{14})$/.test(code)&&code.split('').reverse().reduce((s,c,i)=>s+Number(c)*(i%2?3:1),0)%10===0
}
function barcodeLine(line){
 const patterns=['3211','2221','2122','1411','1132','1231','1114','1312','1213','3112']
 const parity=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL']
 const runs=[]
 let last=false
 for(const bit of line){
  if(bit!==last||!runs.length){runs.push({dark:bit,n:1});last=bit}
  else runs[runs.length-1].n++
 }
 const widths=runs.map(r=>r.n)
 for(let start=0;start<runs.length;start++){
  if(!runs[start].dark)continue
  for(const half of [6,4]){
   const end=start+11+8*half
   if(end>widths.length)continue
   const middle=start+3+half*4
   const module=widths.slice(start,end).reduce((a,b)=>a+b,0)/(11+14*half)
   if(module<1||[...widths.slice(start,start+3),...widths.slice(middle,middle+5),...widths.slice(end-3,end)].some(n=>n<module*.42||n>module*1.72))continue
   let code='',shape=''
   for(let j=0;j<2*half;j++){
    const i=start+3+4*j+(j>=half?5:0),r=widths.slice(i,i+4),unit=r.reduce((a,b)=>a+b)/7
    let best=1.1,key=-1,side=''
    for(let d=0;d<10;d++)for(const g of (j<half&&half===6?[false,true]:[false])){
     const loss=r.reduce((s,n,k)=>s+(n/unit-Number(patterns[d][g?3-k:k]))**2,0)
     if(loss<best){key=d;side=g?'G':'L';best=loss}
    }
    if(key<0)break
    code+=key;if(j<half)shape+=side
   }
   if(code.length!==half*2)continue
   if(half===6){const lead=parity.indexOf(shape);if(lead<0)continue;code=lead+code}
   if(validCode(code))return code
  }
 }
}
function weighBottle(empty,full,current,size){
 if([empty,full,current,size].some(v=>!Number.isFinite(+v)||+v<=0)||+full<=+empty||+current<+empty||+current>+full)return null
 const fraction=(current-empty)/(full-empty)
 return {fill:Math.round(fraction*1000)/10,ml:Math.round(fraction*size)}
}
function parseSpeech(input){
 if(/^\s*-/.test(input))return null
 const units='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ')
 const tens='zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')
 let s=input.toLowerCase().trim().replace(/[,.!?]+$/,'').replace(/-/g,' ').replace(/\s+/g,' ')
 s=s.replace(/\b(three quarters?|a quarter|one quarter|a half|one half|half|quarter)\b/g,v=>v.includes('half')?'0.5':v.includes('three')?'0.75':'0.25')
 s=s.replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?: (one|two|three|four|five|six|seven|eight|nine))?\b/g,(_,t,u)=>String(tens.indexOf(t)*10+(u?units.indexOf(u):0)))
 s=s.replace(/\b[a-z]+\b/g,v=>units.includes(v)?String(units.indexOf(v)):v)
 s=s.replace(/\b(\d) hundred(?: (?:and )?(\d{1,2}))?\b/g,(_,a,b)=>String(+a*100+Number(b||0)))
 const weight=s.match(/^(\d+(?:\.\d+)?)\s*(g|grams?|grammes?|kg|kilograms?)$/)
 if(weight)return {grams:Number(weight[1])*(weight[2].startsWith('k')?1000:1)}
 s=s.replace(/\b(full|bottles?|of)\b/g,' ').replace(/[,]/g,' ').replace(/\s+/g,' ').trim()
 const match=s.match(/^(\d+(?:\.\d+)?)(?: (.*?))?(?: and (0\.25|0\.5|0\.75))?$/)
 if(!match)return null
 let name=match[2]||'',qty=Number(match[1])+Number(match[3]||0)
 if(/^and 0\.(25|5|75)$/.test(name)){qty+=Number(name.slice(4));name=''}
 if(/\band\b|\d|\bpoint\b|\bminus\b/.test(name)||qty<=0||qty>100)return null
 return {name,qty}
}
