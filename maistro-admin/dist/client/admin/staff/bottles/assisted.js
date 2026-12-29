let assistMode='',listener=null,scanNumber=0
const field=id=>$(id).value.trim(),say=(id,text)=>$(id).textContent=text
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
const profileKey=code=>storageKey+'.barcode.'+code.padStart(14,'0')
function stopVoice(){
 if(listener){const old=listener;listener=null;old.abort()}
 say('mic','Start listening')
}
function resetEntry(){
 for(const id of ['ean','gross','itemName','capacity','tare','sealed','phrase','spokenQty'])$(id).value=''
 for(const id of ['confirmed','heard'])say(id,'')
 $('calibration').open=true
 say('lookup','New codes need a product name and size once.')
}
function setAssist(next){
 stopVoice();scanNumber++
 if(next!==assistMode)resetEntry()
 assistMode=next
 const weighing=next==='weigh'
 for(const id of ['weigh','talk'])$(id).setAttribute('aria-pressed',String(next===id))
 if(!next)return
 for(const id of ['batch','solo'])$(id).setAttribute('aria-pressed','false')
 $('barcodeBox').hidden=$('scaleFields').hidden=!weighing
 $('qtyBox').hidden=weighing
 say('assistTitle',weighing?'Weigh a bottle':'Voice count')
 say('speechTitle',weighing?'Speak the weight':'Speak your count')
 say('sayHint',weighing?'Say “850 grams” or enter the reading in Check details.':'One product at a time. Try “Six full Jameson and a half” or “Three Baileys”.')
 $('phrase').placeholder=weighing?'850 grams':'Six full Jameson and a half'
 $('mic').hidden=!Speech
 if(!Speech)say('privacy','Use the microphone on your keyboard or type your count, then tap Use.')
 updateEntry();show(false)
}
$('weigh').onclick=()=>setAssist('weigh')
$('talk').onclick=()=>setAssist('talk')
function loadCode(){
 const code=field('ean')
 for(const id of ['gross','itemName','capacity','tare','sealed','phrase'])$(id).value=''
 $('calibration').open=true
 say('confirmed','');say('heard','')
 let text=code?'Check barcode digits.':'Enter a barcode to recall saved weights, or weigh without one.'
 if(validCode(code)){
  try{
   const info=JSON.parse(localStorage.getItem(profileKey(code)))
   if(info){
    for(const id of ['itemName','capacity','tare','sealed'])$(id).value=info[id]
    $('calibration').open=false;text='Saved bottle found. Check the size and reference weights.'
   }else text='New barcode. Enter the product, size and reference weights.'
  }catch{text='Saved weights unavailable. Enter details manually.'}
 }
 say('lookup',text);updateEntry()
}
$('ean').oninput=()=>{scanNumber++;loadCode()}
$('ean').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('gross').focus()}}
function profileOK(){
 const size=+field('capacity')
 return field('itemName')&&Number.isInteger(size)&&size>0&&size<=50000
}
function remember(){
 const code=field('ean')
 if(!validCode(code)||!profileOK()||!(+field('tare')>0&&+field('sealed')>+field('tare')))return false
 const info=Object.fromEntries(['itemName','capacity','tare','sealed'].map(id=>[id,field(id)]))
 try{
  localStorage.setItem(profileKey(code),JSON.stringify(info))
  say('lookup','Barcode and weights saved on this browser.');$('calibration').open=false;return true
 }catch{say('lookup','Unable to store this barcode on this device.');return false}
}
$('remember').onclick=remember
function updateEntry(){
 const weight=assistMode==='weigh',size=+field('capacity'),qty=+field('spokenQty')
 const result=weighBottle(field('tare'),field('sealed'),field('gross'),size)
 const code=field('ean'),refs=+field('tare')>0&&+field('sealed')>+field('tare')
 $('remember').disabled=!(validCode(code)&&profileOK()&&refs)
 let error=''
 if(weight&&code&&!validCode(code))error='Correct the barcode or clear it.'
 else if(!profileOK())error='Enter the product and bottle size in ml.'
 else if(weight&&!refs)error='Full weight must be greater than empty weight.'
 else if(weight&&!result)error=field('gross')?'Reading outside the empty–full range. Check the scale and bottle.':'Enter the scale reading.'
 else if(!weight&&(!(qty>0&&qty<=100)||!$('spokenQty').validity.valid))error='Enter 0.01 to 100 bottles.'
 say('estimate',error||(weight?'≈ '+result.fill+'% full · '+result.ml+' ml':qty+' bottles · '+Math.round(qty*size)+' ml'))
 $('commitCount').disabled=!!error||!!listener
 return !error&&(weight?result:{qty})
}
for(const id of ['gross','itemName','capacity','tare','sealed','spokenQty'])$(id).oninput=()=>{say('confirmed','');updateEntry()}
function useSpeech(){
 const result=parseSpeech(field('phrase'))
 say('confirmed','')
 const weight=assistMode==='weigh'
 $(weight?'gross':'spokenQty').value=''
 if(weight&&result?.grams){
  $('gross').value=result.grams;say('heard','Check the scale reading before adding.')
 }else if(!weight&&result?.qty){
  if(result.name){
   const match=[...rows.map(r=>r.product),...brands].find(t=>norm(t)===norm(result.name))
   const name=match||result.name
   if(norm(field('itemName'))!==norm(name))$('capacity').value=''
   $('itemName').value=name
  }
  $('spokenQty').value=result.qty;say('heard','Check the product, size and quantity.')
 }else say('heard',weight?'Include the unit, for example “850 grams”.':'Try “three Jameson” or enter the details below.')
 updateEntry()
}
$('applyCount').onclick=useSpeech
$('phrase').onkeydown=e=>{if(e.key==='Enter')useSpeech()}
$('phrase').oninput=()=>{$(assistMode==='weigh'?'gross':'spokenQty').value='';updateEntry()}
$('mic').onclick=()=>{
 if(listener){stopVoice();say('heard','Listening stopped.');updateEntry();return}
 try{
  $('phrase').value='';$(assistMode==='weigh'?'gross':'spokenQty').value=''
  const rec=new Speech();listener=rec;rec.lang='en-IE';rec.interimResults=false;rec.continuous=false
  rec.onresult=e=>{if(listener===rec){$('phrase').value=e.results[0][0].transcript;useSpeech()}}
  rec.onerror=()=>{if(listener===rec)say('heard','Speech unavailable. Try keyboard dictation or type below.')}
  rec.onend=()=>{if(listener===rec){listener=null;say('mic','Start listening');updateEntry()}}
  rec.start();say('heard','Listening…');say('mic','Stop listening');updateEntry()
 }catch{listener=null;say('heard','Use keyboard dictation or type your count.');updateEntry()}
}
$('commitCount').onclick=()=>{
 const result=updateEntry()
 if(!result||listener)return
 const product=field('itemName'),size=+field('capacity'),time=new Date().toISOString()
 const fills=result.qty?Array(Math.floor(result.qty)).fill(100):[result.fill]
 if(result.qty%1)fills.push(Math.round(result.qty%1*100))
 const next=fills.map(fill=>({product,size,fill,ml:result.ml??Math.round(size*fill/100),time}))
 if(!persist([...next,...rows]))return
 if(assistMode==='weigh'&&field('ean'))remember()
 const message=product+' · '+next.reduce((s,r)=>s+r.ml,0)+' ml added. Open Stocktake to review.'
 if(assistMode==='talk')resetEntry()
 else for(const id of ['gross','phrase'])$(id).value=''
 say('heard','');say('confirmed',message);updateEntry()
}
$('readCode').onclick=()=>{$('barcodeImage').value='';$('barcodeImage').click()}
async function decodePhoto(img){
 if(window.BarcodeDetector){
  try{
   const detected=await new BarcodeDetector().detect(img)
   const codes=[...new Set(detected.map(d=>d.rawValue).filter(validCode))]
   if(codes.length===1)return codes[0]
   if(codes.length>1)return null
  }catch{}
 }
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{willReadFrequently:true})
 const width=Math.min(2000,img.width),height=Math.max(1,Math.round(width*img.height/img.width))
 canvas.width=width;canvas.height=height
 const votes=new Map()
 for(const degrees of [0,4,-4,9,-9,16,-16,90]){
  g.fillStyle='white';g.fillRect(0,0,width,height)
  g.save();g.translate(width/2,height/2);g.rotate(degrees*Math.PI/180);g.drawImage(img,-width/2,-height/2,width,height);g.restore()
  for(let i=3;i<38;i++){
   const pixels=g.getImageData(0,Math.floor(height*i/40),width,1).data
   const gray=Array.from({length:width},(_,x)=>(pixels[x*4]+2*pixels[x*4+1]+pixels[x*4+2])/4)
   const lo=Math.min(...gray),hi=Math.max(...gray)
   if(hi-lo<48)continue
   const bits=gray.map(n=>n<(lo+hi)/2)
   const code=barcodeLine(bits)||barcodeLine(bits.reverse())
   if(code){
    votes.set(code,(votes.get(code)||0)+1)
    if(votes.get(code)>=3)return code
   }
  }
  await new Promise(resolve=>setTimeout(resolve,0))
 }
}
$('barcodeImage').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 const ticket=++scanNumber,url=URL.createObjectURL(file)
 $('ean').value='';loadCode();say('lookup','Reading barcode…')
 try{
  const img=new Image();img.src=url;await img.decode()
  const code=await decodePhoto(img)
  if(ticket!==scanNumber)return
  if(!code)throw Error()
  $('ean').value=code;loadCode()
 }catch{if(ticket===scanNumber)say('lookup','Could not read one barcode. Move closer or type the digits.')}
 finally{URL.revokeObjectURL(url)}
}
