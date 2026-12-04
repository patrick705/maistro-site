(()=>{
 const el=id=>document.getElementById(id);
 const token=new URLSearchParams(location.search).get('window');
 const channel=token && /^[a-f0-9-]{36}$/i.test(token)?new BroadcastChannel('maistro-presenter-'+token):null;
 let guides={};
 let selection=null,data={staff:{},audience:{}},ready=false,generation=0,dirty=false,saving=false;
 const status=msg=>{el('status').textContent=msg;};
 const kind=()=>el('kind').value;
 const endpoint=(section,type)=>'/api/presenter/notes?'+new URLSearchParams({section,kind:type});
 function controls(){
   el('text').disabled=!ready||!selection?.key||saving;
   el('save').disabled=el('text').disabled;
   el('kind').disabled=saving;el('reload').disabled=saving;
 }
 function show(){
   el('target').textContent=selection?.title||'Point to an item in the demo and press P';
   el('text').value=data[kind()][selection?.key]||(kind()==='staff'?guides[selection?.key]:'')||(kind()==='audience'?selection?.local||'':'');
   el('list').replaceChildren();dirty=false;
   for(const [key,note] of Object.entries(kind()==='staff'?{...guides,...data.staff}:data.audience)){
     const anchor=JSON.parse(key.slice('maistro.presenter.note.'.length));
     if(anchor[3][0]==='@guide'&&!Object.hasOwn(guides,key))continue;
     const button=document.createElement('button');
     const [,heading]=JSON.parse(key.slice('maistro.presenter.note.'.length));
     button.textContent=(heading?heading+' · ':'')+note;
     button.onclick=()=>{if(saving||dirty&&!confirm('Discard the unsaved edit?'))return;selection={section:selection.section,key,title:heading||selection.section};show();};
     el('list').append(button);
   }
   if(!el('list').children.length)el('list').textContent='No saved notes of this type in this section.';
   controls();
 }
 async function load(next){
   const seq=++generation;
   ready=false;controls();
   try{
     const [a,s]=await Promise.all(['audience','staff'].map(async type=>{
       const r=await fetch(endpoint(next.section,type),{cache:'no-store'});
       if(r.status===403)askCode();
       if(!r.ok)throw Error(r.status===403?'Enter the staff access code.':'Could not load notes.');return (await r.json()).notes;
     }));
     if(seq!==generation)return;
     guides=next.guides||guides;selection=next;data={audience:a,staff:s};ready=true;show();
     channel.postMessage({type:'locations',section:next.section,keys:Object.keys(s)});
     status('Private presenter window. Share the demo window with your audience.');
   }catch(e){if(seq===generation){status(e.message);controls();}}
 }
 el('text').oninput=()=>{dirty=true;};
 let lastKind='staff';
 el('kind').onchange=()=>{if(dirty&&!confirm('Discard the unsaved edit?')){el('kind').value=lastKind;return;}lastKind=kind();show();};
 el('reload').onclick=()=>{if(selection&&(!dirty||confirm('Reload and discard the unsaved edit?')))load(selection);};
 el('form').onsubmit=async e=>{
   e.preventDefault();if(!ready||!selection?.key||saving)return;
   saving=true;controls();
   try{
     const type=kind(),{key,section}=selection,text=el('text').value.trim();
     const r=await fetch(endpoint(section,type),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,text,previous:data[type][key]||''})});
     if(r.status===403)askCode();
     if(!r.ok)throw Error((await r.json()).error||'Save failed.');
     if(text)data[type][key]=text;else delete data[type][key];
     selection.local='';show();
     channel.postMessage({type:'saved',section,keys:Object.keys(data.staff)});
     status(text?'Saved to the site.':'Note removed from the site.');
   }catch(e){status(e.message);}finally{saving=false;controls();}
 };
 function askCode(){
   el('workspace').hidden=true;el('unlock').hidden=false;status('Enter the staff access code to continue.');el('code').focus();
 }
 function unlocked(){
   el('unlock').hidden=true;el('workspace').hidden=false;
   status('Point to an item in the demo and press P.');
   channel.onmessage=e=>{const m=e.data;if(m?.type!=='selection'||!m.section||saving||dirty)return;load(m);};
   channel.postMessage({type:'ready'});
 }
 el('unlock').onsubmit=async e=>{
   e.preventDefault();const button=el('unlock').querySelector('button');button.disabled=true;
   try{
     const r=await fetch('/api/presenter/unlock',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:el('code').value})});
     if(!r.ok)throw Error((await r.json()).error||'Could not unlock notes.');
     el('code').value='';unlocked();
   }catch(error){status(error.message);}finally{button.disabled=false;}
 };
 (async()=>{
   if(!channel){status('Open Presenter notes from the Admin presentation controls.');return;}
   try{
     const r=await fetch('/api/presenter/session',{cache:'no-store'});if(!r.ok)throw Error();
     if((await r.json()).staff)unlocked();else askCode();
   }catch{status('Could not check staff access. Reload to try again.');}
 })();
})();
