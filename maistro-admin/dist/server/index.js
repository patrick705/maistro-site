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
  if(url.pathname.startsWith('/api/presenter/')){
    try{return await notesApi(request,env,url);}catch{return json({error:'Notes storage is unavailable.'},503);}
  }
  return env.ASSETS.fetch(request);
}};
