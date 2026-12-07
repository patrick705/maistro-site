const crewApi=(()=>{
const reply = (body,status=200,headers={}) => Response.json(body,{status,headers:{'Cache-Control':'private, no-store',...headers}});
const fail = (message,status=400) => { throw Object.assign(new Error(message),{status}); };
const clean = (s,max=120) => typeof s==='string' && s.trim().length<=max ? s.trim() : '';
const ident = s => /^[A-Za-z0-9_-]{1,80}$/.test(s||'');
const date = s => /^\d{4}-\d{2}-\d{2}$/.test(s||'') && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s;
const token = () => crypto.randomUUID().replaceAll('-','');
async function hash(text){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),n=>n.toString(16).padStart(2,'0')).join('')}
const get = async (bucket,key) => (await bucket.get('crew/v1/'+key))?.json();
const put = (bucket,key,value) => bucket.put('crew/v1/'+key,JSON.stringify(value));
async function change(bucket,key,update){
  for(let n=0;n<6;n++){
    const obj=await bucket.get('crew/v1/'+key), current=obj?await obj.json():{};
    const next=update(current);
    if(await bucket.put('crew/v1/'+key,JSON.stringify(next),{onlyIf:obj?{etagMatches:obj.etag}:{etagDoesNotMatch:'*'}}))return next;
  }
  fail('Another update arrived. Please retry.',409);
}
const cookie='__Host-maistro-crew';
const cookieHeader=(value,age)=>({'Set-Cookie':cookie+'='+value+'; Path=/; Max-Age='+age+'; Secure; HttpOnly; SameSite=Strict'});
async function crewApi(req,env,url,admin){
  try{
    const b=env.BUCKET, op=url.pathname.slice('/api/crew/'.length);
    if(!['GET','POST'].includes(req.method))return reply({},405);
    const post=req.method==='POST';
    if(post&&(req.headers.get('Origin')!==url.origin||!req.headers.get('Content-Type')?.startsWith('application/json')))return reply({},403);
    let data={};
    if(post){const text=await req.text();if(text.length>2200000)return reply({},413);try{data=JSON.parse(text)}catch{return reply({},400)}}
    if(op==='publish'&&post){
      if(!admin)return reply({error:'Unlock staff administration first.'},403);
      const {venue,week,people,items}=data;
      if(!ident(venue)||!date(week)||!Array.isArray(people)||!people.length||people.length>500||!Array.isArray(items)||items.length>3000)fail('Invalid roster.');
      const members={};
      for(const p of people){
        if(!ident(p.id)||!clean(p.name)||!Array.isArray(p.shifts)||p.shifts.some(s=>!date(s.day)||!/^\d{2}:\d{2}-\d{2}:\d{2}$/.test(s.time)))fail('Invalid staff shift.');
        members[p.id]={name:p.name,role:clean(p.role),photo:/^staff-[0-5]$/.test(p.photo)?p.photo:'',stock:p.stock===true,shifts:p.shifts.map(s=>({day:s.day,time:s.time}))};
      }
      const catalogue=items.map(x=>{if(!ident(x.id)||!clean(x.name))fail('Invalid stock item.');return {id:x.id,name:x.name,area:clean(x.area),category:clean(x.category),unit:clean(x.unit),base:Number(x.base)||0}});
      await change(b,'venues/'+venue+'/roster',v=>({...v,name:clean(data.name)||venue,members,items:catalogue,weeks:{...v.weeks,[week]:Object.fromEntries(Object.entries(members).map(([id,p])=>[id,p.shifts]))}}));
      return reply({ok:true});
    }
    if(['issue','review','decision'].includes(op)&&post){
      if(!admin)return reply({error:'Unlock staff administration first.'},403);
      const {venue,id}=data;if(!ident(venue)||!ident(id))fail('Invalid selection.');
      if(op==='decision'){if(!['Approved','Declined'].includes(data.status))fail('Choose a decision.');await change(b,'venues/'+venue+'/activity',v=>{const h=v.holidays?.find(h=>h.id===id);if(!h)fail('Request missing.',404);h.status=data.status;return v});return reply({ok:true})}
      if(op==='review'){const ops=await get(b,'venues/'+venue+'/activity')||{};return reply({holidays:ops.holidays||[],receipts:ops.receipts||[],counts:ops.counts||[]})}
      if(!(await get(b,'venues/'+venue+'/roster'))?.members?.[id])fail('Share this week first.');
      const code=token(),digest=await hash(code);
      await put(b,'keys/'+digest,{venue,id});
      await put(b,'active/'+venue+'/'+id,{digest});
      return reply({code});
    }
    if(op==='login'&&post){
      const code=clean(data.code,40);if(!/^[a-f0-9]{32}$/.test(code))fail('Check your personal staff key.',401);
      const digest=await hash(code), record=await get(b,'keys/'+digest);
      if(!record||(await get(b,'active/'+record.venue+'/'+record.id))?.digest!==digest)fail('Check your personal staff key.',401);
      const key=token();await put(b,'sessions/'+await hash(key),{...record,digest,until:Date.now()+7*864e5});
      return reply({ok:true},200,cookieHeader(key,7*86400));
    }
    const key=(req.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1);
    const sk=key&&/^[a-f0-9]{32}$/.test(key)?'sessions/'+await hash(key):'';
    if(op==='logout'&&post){if(sk)await b.delete('crew/v1/'+sk);return reply({},200,cookieHeader('',0))}
    const user=sk&&await get(b,sk);
    if(!user||user.until<Date.now()||(await get(b,'active/'+user.venue+'/'+user.id))?.digest!==user.digest)fail('Sign in with your staff key.',401);
    const prefix='venues/'+user.venue+'/', roster=await get(b,prefix+'roster'),me=roster?.members[user.id];
    if(!me)fail('Staff access has ended.',403);
    const shifts=Object.values(roster.weeks).flatMap(w=>w[user.id]||[]).sort((a,b)=>a.day.localeCompare(b.day));
    if(op==='home'&&!post){
      const v=await get(b,prefix+'activity')||{};
      return reply({me:{...me,id:user.id},venue:roster.name,team:Object.fromEntries(Object.entries(roster.members).map(([k,p])=>[k,{name:p.name,photo:p.photo}])),shifts,accepted:v.accepted?.[user.id]||{},holidays:(v.holidays||[]).filter(h=>h.staff===user.id),chat:(v.chat||[]).slice(-100),items:me.stock?roster.items.map(x=>({...x,base:v.onhand?.[x.id]??x.base})):[],receipts:me.stock?(v.receipts||[]).slice(-20):[],counts:me.stock?(v.counts||[]).slice(-20):[]});
    }
    if(op==='image'&&!post){if(!me.stock||!ident(url.searchParams.get('id')))return reply({},403);const obj=await b.get('crew/v1/'+prefix+'images/'+url.searchParams.get('id'));return obj?new Response(obj.body,{headers:{'Content-Type':'image/jpeg','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}}):reply({},404)}
    if(op!=='action'||!post)return reply({},404);
    const {type,id}=data;if(!ident(id))fail('Invalid action.');
    const event={id,staff:user.id,at:new Date().toISOString()};
    if(type==='receipt'||type==='count'){
      if(!me.stock)fail('Stock access required.',403);
      if(!Array.isArray(data.lines)||!data.lines.length||data.lines.length>3000)fail('Enter at least one quantity.');
      event.lines=data.lines.map(l=>{const item=roster.items.find(x=>x.id===l.id);if(!item||!Number.isFinite(l.qty)||l.qty<0||l.qty>1e7||(type==='receipt'&&!l.qty))fail('Check the item and quantity.');return {id:item.id,name:item.name,unit:item.unit,qty:l.qty}});
      if(type==='receipt'){
        event.supplier=clean(data.supplier);event.invoice=clean(data.invoice,10000);
        if(!event.supplier)fail('Enter a supplier.');
        if(data.image){if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data.image))fail('Choose a JPEG photo.');const bytes=Uint8Array.from(atob(data.image.split(',')[1]),c=>c.charCodeAt(0));if(bytes[0]!==255||bytes[1]!==216)fail('Invalid image.');event.image=token();await b.put('crew/v1/'+prefix+'images/'+event.image,bytes)}
      }
    }else if(type==='chat'){event.text=clean(data.text,1500);if(!event.text)fail('Enter a message.')}
    else if(type==='holiday'){if(!date(data.from)||!date(data.to)||data.from>data.to)fail('Check the holiday dates.');Object.assign(event,{from:data.from,to:data.to,status:'Requested'})}
    else if(type==='accept'){if(!shifts.some(s=>s.day===data.day&&s.time===data.time))fail('This shift changed. Refresh your schedule.',409)}
    else fail('Unknown action.');
    await change(b,prefix+'activity',v=>{
      if(type==='accept'){v.accepted??={};v.accepted[user.id]??={};v.accepted[user.id][data.day]=data.time;return v}
      const list={chat:'chat',holiday:'holidays',receipt:'receipts',count:'counts'}[type];v[list]??=[];
      if(v[list].some(e=>e.id===id&&e.staff===user.id))return v;
      v[list].push(event);
      if(event.lines){v.onhand??={};for(const l of event.lines){const prior=v.onhand[l.id]??roster.items.find(x=>x.id===l.id).base;v.onhand[l.id]=type==='count'?l.qty:prior+l.qty}}
      return v;
    });
    return reply({ok:true});
  }catch(e){return reply({error:e.status?e.message:'Staff workspace unavailable. Please retry.'},e.status||503)}
}

return crewApi;
})();
const prefix='maistro.presenter.note.';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const group=route=>typeof route==='string' && /^[a-z0-9_-]{1,140}$/i.test(route);
function validAnchor(key,route){
  if(typeof key!=='string'||key.length>3000||!key.startsWith(prefix))return false;
  try{
    const a=JSON.parse(key.slice(prefix.length));
    return Array.isArray(a)&&a.length===4&&a[0]===route&&typeof a[1]==='string'&&Number.isInteger(a[2])&&Array.isArray(a[3])&&a[3].every(s=>typeof s==='string');
  }catch{return false;}
}
const storageKey=(route,kind)=>'presentation/v1/'+kind+'/'+route+'.json';
async function load(bucket,key){
  const object=await bucket.get(key);
  return {notes:object?await object.json():{},etag:object?.etag};
}
// Record the two starter notes once. Keep edits and deletions across releases.
async function initialiseGroupNotes(bucket,key){
  for(let tries=0;tries<3;tries++){
    const {notes,etag}=await load(bucket,key);
    if(notes.__groupLiveExamples)return;
    const examples={
      'Group Live':'Start with the group view. Ask which venue the customer would check first, then use the venue selector to show that store.',
      'Data sources':'Open Data sources and explain where the figures on screen come from before discussing sales performance.'
    };
    for(const [heading,text] of Object.entries(examples)){
      const anchor=prefix+JSON.stringify(['home',heading,0,['@group']]);
      if(!Object.hasOwn(notes,anchor))notes[anchor]=text;
    }
    notes.__groupLiveExamples=true;
    if(await bucket.put(key,JSON.stringify(notes),{onlyIf:etag?{etagMatches:etag}:{etagDoesNotMatch:'*'}}))return;
  }
  throw Error('Concurrent note update');
}
const encoder=new TextEncoder();
const sessionName='__Host-maistro-presenter';
const sessionSeconds=8*3600;
const hex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
async function signingKey(secret){
  return crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}
async function staffSession(req,secret){
  if(!secret)return false;
  const token=(req.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(sessionName+'='))?.slice(sessionName.length+1);
  const match=/^(\d{10})\.([a-f0-9]{32})\.([a-f0-9]{64})$/.exec(token||'');
  if(!match || Number(match[1])<=Date.now()/1000)return false;
  return crypto.subtle.verify('HMAC',await signingKey(secret),Uint8Array.from(match[3].match(/../g),p=>parseInt(p,16)),encoder.encode(match[1]+'.'+match[2]));
}
async function unlock(req,secret,url){
  if(req.method!=='POST')return json({},405);
  if(req.headers.get('Origin')!==url.origin || !req.headers.get('Content-Type')?.startsWith('application/json'))return json({},403);
  if(!secret)return json({error:'Staff access is unavailable.'},503);
  let code;try{code=(await req.json()).code;}catch{return json({},400);}
  if(typeof code!=='string' || code.length>100)return json({error:'Incorrect access code.'},403);
  const normalized=code.trim().toUpperCase().replace(/[-\s]/g,'');
  const actual=new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(normalized)));
  const expected=new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(secret)));
  let diff=0;for(let i=0;i<actual.length;i++)diff|=actual[i]^expected[i];
  if(diff)return json({error:'Incorrect access code.'},403);
  const payload=(Math.floor(Date.now()/1000)+sessionSeconds)+'.'+hex(crypto.getRandomValues(new Uint8Array(16)));
  const sig=hex(await crypto.subtle.sign('HMAC',await signingKey(secret),encoder.encode(payload)));
  const response=json({staff:true});
  response.headers.set('Set-Cookie',sessionName+'='+payload+'.'+sig+'; Path=/; Max-Age='+sessionSeconds+'; HttpOnly; Secure; SameSite=Strict');
  return response;
}
async function notesApi(req,env,url){
  if(url.pathname==='/api/presenter/unlock')return unlock(req,env.PRESENTER_ACCESS_CODE,url);
  const staff=await staffSession(req,env.PRESENTER_ACCESS_CODE);
  const route=url.searchParams.get('section'),kind=url.searchParams.get('kind');
  if(url.pathname==='/api/presenter/session')return json({staff});
  if(url.pathname!=='/api/presenter/notes')return json({},404);
  if(!group(route)||!['audience','staff'].includes(kind))return json({error:'Invalid section or note type.'},400);
  if((kind==='staff'||req.method!=='GET')&&!staff)return json({error:'Enter the staff access code.'},403);
  const key=storageKey(route,kind);
  if(route==='home' && kind==='staff')await initialiseGroupNotes(env.BUCKET,key);
  if(req.method==='GET'){
    const {notes}=await load(env.BUCKET,key);
    delete notes.__groupLiveExamples;
    return json({notes});
  }
  if(req.method!=='PUT')return json({},405);
  if(req.headers.get('Origin')!==url.origin || !req.headers.get('Content-Type')?.startsWith('application/json'))return json({},403);
  const raw=await req.text();
  if(raw.length>15000)return json({},413);
  let body;try{body=JSON.parse(raw);}catch{return json({},400);}
  if(!body||!validAnchor(body.key,route)||typeof body.text!=='string'||body.text.length>1600||typeof body.previous!=='string')return json({error:'Invalid note.'},400);
  for(let attempt=0;attempt<3;attempt++){
    const {notes,etag}=await load(env.BUCKET,key);
    if((notes[body.key]||'')!==body.previous)return json({error:'This note changed. Reload the saved note before editing.'},409);
    if(body.text.trim())notes[body.key]=body.text.trim();else delete notes[body.key];
    const saved=await env.BUCKET.put(key,JSON.stringify(notes),{onlyIf:etag?{etagMatches:etag}:{etagDoesNotMatch:'*'}});
    if(saved)return json({saved:true});
  }
  return json({error:'Another save is in progress. Try again.'},409);
}
export default {async fetch(request,env){
  const url=new URL(request.url);
  if((url.pathname==='/staff/'||url.pathname==='/staff')&&['GET','HEAD'].includes(request.method)){
    url.pathname='/admin/staff/index.html';
    return env.ASSETS.fetch(new Request(url,request));
  }
  if(url.pathname.startsWith('/api/crew/'))return crewApi(request,env,url,await staffSession(request,env.PRESENTER_ACCESS_CODE));
  if(url.pathname.startsWith('/api/presenter/')){
    try{return await notesApi(request,env,url);}catch{return json({error:'Notes storage is unavailable.'},503);}
  }
  return env.ASSETS.fetch(request);
}};
