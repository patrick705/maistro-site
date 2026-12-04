// The presentation sits outside the report render tree so changing sections keeps its controls stable.
(() => {
  let staffShell=false;
  try{staffShell=window.parent!==window && /^\/admin(?:\/index\.html|\/)?$/.test(window.parent.location.pathname);}catch{}
  if(!staffShell)return;
  document.documentElement.classList.add('presenter-admin');
  const chapters = [
    {key:'home', label:'Live', title:'Watch the shift unfold', body:'Follow orders, sales and stock movements as the service progresses.', target:'.lw-hero,.wm-order,.wm-grid,.lw-grid'},
    {key:'forecasts', label:'Forecasts', title:'Look ahead to the next rush', body:'Compare expected demand with the cover planned for service.', target:'.fc-grid,.card,.mx-kpis'},
    {key:'stock', label:'Stock', title:'Trace demand back to stock', body:'Review ingredient cover and the next supplier orders together.', target:'.mx-kpis,.card'},
    {key:'staff', label:'Workforce', title:'Put the right team on shift', body:'Explore the roster and review coverage across the working week.', target:'.workforce-roster table,.mx-kpis,.card'},
    {key:'menu', label:'Menu', title:'Follow a product across channels', body:'Explore the catalogue, pricing and availability from one menu.', target:'.card,.mx-kpis'},
    {key:'delivery-map', label:'Logistics', title:'Find the streets driving demand', body:'Compare orders and revenue on the heatmap, then zoom into a London store.', target:'.london-chart,.bm-layout'},
    {key:'marketing', label:'Marketing', title:'Find the next audience', body:'Explore customer segments and the campaigns built around them.', target:'.mk-grid,.card,.mx-kpis'},
    {key:'decisions', label:'Plans & decisions', title:'Bring the next decision into focus', body:'Review the recommendation, expected impact and supporting figures.', target:'.decision-card,.card,article'}
  ];
  const themes = [
    ['#56f1ce','#3998ff'],['#b59aff','#748aff'],['#b6f282','#3acbbc'],['#ffc174','#f583a5'],
    ['#ff98ba','#d592ff'],['#57e9ff','#9e9aff'],['#f5a2fe','#ff9d80'],['#99e6ff','#76f0b5']
  ];
  const host=document.createElement('div');
  host.id='maistro-presentation';
  document.querySelector('#main').before(host);
  const narrow=matchMedia('(max-width:760px)');
  const ui=host.attachShadow({mode:'open'});
  const css=document.createElement('link');
  css.rel='stylesheet';css.href=new URL('presentation.css?v=12',document.currentScript.src).href;
  ui.append(css);
  const surface=document.createElement('div');ui.append(surface);
  surface.innerHTML=`<div id="spot" hidden></div>
    <section id="panel" aria-label="Presentation controls" hidden>
      <div class="art" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <header><span id="grip" aria-label="Drag to move popup" title="Drag to move popup">⠿ Move</span><span id="label"></span><button id="exit" aria-label="Close presentation">×</button></header>
      <div id="story" aria-live="polite"><h2></h2><p></p></div>
      <footer id="choose"><button id="saved-notes" aria-expanded="false">Page notes</button><button id="auto">Start tour</button></footer>
      <footer id="playing" hidden><button id="prev" aria-label="Previous section">←</button><button id="pause"></button><button id="next" aria-label="Next section">→</button><output></output></footer>
      <details id="tools"><summary>Presenter tools</summary><div id="pointbar"><button id="overlay">Section overlay</button><button id="point" aria-pressed="false">Point to item</button><button id="author" aria-pressed="false">Add note</button><button id="presenter-console" hidden>Presenter notes</button><button id="note-marks" hidden aria-pressed="false">Show note locations</button><button id="share-notes">Share notes</button></div>
            <details id="keys"><summary>Keyboard shortcuts</summary><div>P Show item at pointer<br>← → Chapters · Space Play / pause<br>Shift + arrows Move · R Auto-position<br>O Section overlay · T Auto tour · Esc Close</div></details></details><small id="point-status" role="status"></small><div id="note-list" hidden></div><form id="note-editor" hidden><strong id="edit-target"></strong><button type="button" id="change-target">Choose another item</button><label for="note-kind">Visibility</label><select id="note-kind"><option value="staff">Staff narrative</option><option value="audience">Audience popup</option></select><label for="note-text">Note</label><textarea id="note-text" rows="3" maxlength="1600"></textarea><div><button type="submit">Save note</button> <button type="button" id="cancel-note">Cancel</button></div><small role="status" id="edit-status"></small></form>
      <form id="staff-unlock" hidden><label>Staff access code <input id="staff-code" type="password" required></label> <button>Unlock notes</button><small id="unlock-status" role="status"></small></form>
      <div id="note-share" hidden>
        <label id="share-label" for="share-url"></label><input id="share-url" aria-label="Presenter notes link" readonly hidden>
        <ol id="share-preview"></ol><label id="replace-label" hidden><input type="checkbox" id="replace-notes"> Replace my notes on matching items</label>
        <button id="share-action"></button><button id="share-done">Close</button><small role="status" id="share-status"></small>
      </div>

      <div id="timeline" hidden><i></i></div>
    </section>`;
  const el=id=>ui.getElementById(id);
  const panel=el('panel'),spot=el('spot');
  let mode='off', paused=false, remaining=0, end=0, timer, frame, last='', itinerary=[], index=0;
  const duration=11000;
  function current(){
    if(route==='reports' && tabState.reports==='Report library')return irReportId;
    return route;
  }
  function context(key){
    const direct=chapters.find(c=>c.key===key);
    if(direct)return direct;
    const group=hqRoutes.get(key)||storeRoutes.get(key);
    const report=reportCatalog.find(r=>r.id===key);
    const title=group?.name || report?.title || navNames[key] || 'Workspace';
    const label=group?.group || report?.domain || 'Workspace';
    const text=report?.desc && report.desc!==title?report.desc:'Explore '+title+' in the current workspace.';
    return {key,label,title,body:text,target:'.ir-open-content table,.mx-kpis,table,.card'};
  }
  function dockBeside(rect){
    if(!editor.hidden || drag || position || narrow.matches || panel.matches(':hover'))return;
    const gap=16, top=82, w=panel.offsetWidth, h=panel.offsetHeight;
    const right=innerWidth-w-gap, bottom=Math.max(top,innerHeight-h-gap);
    const positions=[[gap,bottom],[right,bottom],[gap,top],[right,top]];
    function overlap([x,y]){
      return Math.max(0,Math.min(x+w,rect.right)-Math.max(x,rect.left))
        * Math.max(0,Math.min(y+h,rect.bottom)-Math.max(y,rect.top));
    }
    const previous=Number(panel.dataset.corner||0);
    const best=positions.reduce((i,point,j)=>overlap(point)<overlap(positions[i])?j:i,previous);
    panel.dataset.corner=best;
  }
  let position=null, drag=null;
  function setPosition(x,y){
    panel.dataset.manual='true';
    const bounds=panel.getBoundingClientRect();
    const clamp=(n,max)=>Math.max(4,Math.min(n,max-4));
    position={x:clamp(x,innerWidth-bounds.width),y:clamp(y,innerHeight-bounds.height)};
    panel.style.left=position.x+'px';panel.style.top=position.y+'px';
  }
  function autoPosition(){
    position=null;
    delete panel.dataset.manual;
    panel.style.removeProperty('left');panel.style.removeProperty('top');
    place();
  }
  panel.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0 || e.target.closest('button,select,textarea,input,form,details,a,#note-list,#note-share'))return;
    const rect=panel.getBoundingClientRect();
    drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,dx:e.clientX-rect.left,dy:e.clientY-rect.top};
    panel.setPointerCapture(e.pointerId);
    e.preventDefault();
  };
  panel.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<3&&!panel.hasAttribute('data-dragging'))return;
    panel.dataset.dragging='';
    setPosition(e.clientX-drag.dx,e.clientY-drag.dy);
  };
  panel.onlostpointercapture=()=>{drag=null;delete panel.dataset.dragging;};
  new ResizeObserver(()=>{
    if(position && !panel.hidden)setPosition(position.x,position.y);
  }).observe(panel);
  let pointer=null, picked=null, armed=false;
  const main=document.querySelector('#main');
  const editor=el('note-editor'), noteText=el('note-text');
  const markedKeys=new WeakMap();
  function noteKey(target){
    if(target.hasAttribute('data-presenter-mark')&&markedKeys.has(target))return markedKeys.get(target);
    if(current()==='home' && wall.venue==='all' && target.dataset.groupNote)
      return 'maistro.presenter.note.'+JSON.stringify(['home',target.dataset.groupNote,0,['@group']]);
    if(current()==='home'){
      const steps=[];
      for(let node=target;node&&node!==main;node=node.parentElement){
        if(node.id){steps.unshift('#'+node.id);break;}
        steps.unshift(node.tagName+':'+Array.prototype.indexOf.call(node.parentElement.children,node));
      }
      return 'maistro.presenter.note.'+JSON.stringify(['home','@workspace:'+wall.venue,0,steps]);
    }
    const scope=target.closest('article,.card,figure,section');
    const heading=scope?.querySelector('h1,h2,h3,h4')?.textContent.trim();
    const path=[];
    const root=heading?scope:main;
    for(let node=target;node && node!==root;node=node.parentElement){
      if(node.id){path.unshift('#'+node.id);break;}
      path.unshift(node.tagName+':'+Array.prototype.indexOf.call(node.parentElement.children,node));
    }
    const scopes=heading?[...main.querySelectorAll('article,.card,figure,section')].filter(s=>s.querySelector('h1,h2,h3,h4')?.textContent.trim()===heading):[];
    return 'maistro.presenter.note.'+JSON.stringify([current(),heading||'',scopes.indexOf(scope),path]);
  }
  function readNote(key){if(Object.hasOwn(audienceNotes,key))return audienceNotes[key];try{return localStorage.getItem(key)||'';}catch{return '';}}
  const notePrefix='maistro.presenter.note.';
  let marksOn=true, marksFrame=0;
  let audienceNotes={},privateLocations=[],loadedSection='',requestId=0;
  let consoleTab=null;
  const sessionId=crypto.randomUUID();
  const presenterChannel=staffShell && typeof BroadcastChannel==='function'?new BroadcastChannel('maistro-presenter-'+sessionId):null;
  // Derive the guide from the active view, so reports with different columns get different notes.
  const guideRules=[
    [/gross margin|contribution|margin/i,'Compare the margin with sales volume. A busy channel can still contribute less per order.'],
    [/forecast|outlook|predicted/i,'Compare expected demand with actual trading to decide whether stock or staffing needs adjusting.'],
    [/net sales|gross sales|revenue|takings/i,'Compare this amount across periods or venues using the same filters. Check whether order volume or basket size explains the difference.'],
    [/average.*basket|average.*order value/i,'This shows typical spend per order. Read it alongside order count to distinguish bigger baskets from more orders.'],
    [/labour|labor|wage|staff cost/i,'Compare staffing cost with sales over the same period to see where cover is out of line with demand.'],
    [/orders|transactions/i,'Use order volume to compare demand across the selected period, then check the corresponding sales value.'],
    [/stock|ingredient|on.hand|inventory/i,'Compare available stock with expected usage before deciding what to replenish.'],
    [/supplier|purchas|reorder/i,'Check what is due from suppliers and whether the timing covers the next service.'],
    [/driver|delivery|dispatch|ETA/i,'Use this delivery measure to locate delays and compare performance across stores or drivers.'],
    [/shift|roster|schedule|absence/i,'Check coverage against the busiest trading hours and look for gaps that need a rota change.'],
    [/campaign|segment|loyalty|reward/i,'Check the audience and response together before changing the offer or its timing.'],
    [/fee|commission/i,'Compare this charge with the sales it relates to when reviewing channel profitability.'],
    [/VAT|tax/i,'Use this breakdown when reconciling the period’s gross and net figures.'],
    [/refund|cancel|discount/i,'Review these adjustments alongside sales to understand their impact on the trading total.']
  ];
  let guides={},guideTargets=new Map(),guidePage='';
  function collectGuides(){
    const clean=n=>(n?.textContent||'').replace(/\s+/g,' ').trim();
    const section=current(),heading=main.querySelector('h1,h2'),page=clean(heading)||context(section).title;
    const active=clean(main.querySelector('[role=tab][aria-selected=true],.tabs .active'));
    const view=[page,active,section==='home'?wall.venue:''].filter(Boolean).join(' · ');
    const rows=[],seen=new Set();
    for(const node of main.querySelectorAll('[data-group-note],h2,h3,h4,table thead th,.kpi small,.mx-kpi small,.stat small,figure figcaption')){
      if(node===heading||!node.getClientRects().length||node.closest('button,a,nav'))continue;
      const title=node.dataset.groupNote||clean(node);
      if(!title||title.length>85||seen.has(title)||/^(actions?|select|edit|delete|#)$/i.test(title))continue;
      seen.add(title);
      const table=node.closest('table'),card=node.closest('article,.card,figure,section');
      let sample='';
      if(table && node.tagName==='TH'){
        const first=table.tBodies[0]?.rows[0];
        if(first?.cells.length===table.tHead?.rows[0]?.cells.length)sample=clean(first.cells[node.cellIndex]);
      }else if(card){
        sample=clean(card.querySelector('strong,b,output'));
      }
      const rule=guideRules.find(([pattern])=>pattern.test(title));
      const detail=rule?.[1]||(table?'Read this column alongside the other fields in the same row.':'Use this part of '+page+' to review '+title+'.');
      rows.push([node,title,detail+(sample&&sample!==title&&sample.length<60?' Current example: '+sample+'.':'')]);
    }
    const overview=context(section);
    const intro=(overview.body.startsWith('Explore ')?'Review '+page+' for the current workspace.':overview.body)
      +(rows.length?' Start with '+rows.slice(0,3).map(r=>r[1]).join(', ')+'.':'');
    const notes={},targets=new Map();
    for(const [node,title,body] of [[heading,'Overview',intro],...rows]){
      const key=notePrefix+JSON.stringify([section,title,0,['@guide',view]]);
      notes[key]=body;if(node)targets.set(key,node);
    }
    const changed=guidePage!==view||Object.keys(notes).join()!==Object.keys(guides).join();
    guides=notes;guideTargets=targets;guidePage=view;
    if(changed && consoleTab&&!consoleTab.closed)notifyPresenter();
  }
  function notifyPresenter(){
    presenterChannel?.postMessage({type:'selection',guides:Object.fromEntries(Object.entries(guides).filter(([k])=>JSON.parse(k.slice(notePrefix.length))[0]===current())),section:current(),key:picked?.key||'',title:picked?.title||'',local:picked?.note||''});
  }
  async function loadAudience(force=false){
    const section=current();
    if(!section || (loadedSection===section && !force))return;
    if(loadedSection!==section){privateLocations=[];audienceNotes={};}
    loadedSection=section;
    const seq=++requestId;
    try{
      const response=await fetch('/api/presenter/notes?'+new URLSearchParams({section,kind:'audience'}),{cache:'no-store'});
      if(!response.ok)throw Error();
      const result=await response.json();
      if(seq!==requestId || section!==current())return;
      audienceNotes=result.notes;
      const privateResponse=await fetch('/api/presenter/notes?'+new URLSearchParams({section,kind:'staff'}),{cache:'no-store'});
      if(seq!==requestId || section!==current())return;
      privateLocations=privateResponse.ok?Object.keys((await privateResponse.json()).notes):[];
      if(picked){picked.note=readNote(picked.key);paint();}
      refreshMarks();
    }catch{if(seq===requestId)loadedSection='';}
  }
  function openConsole(){
    if(!presenterChannel){el('point-status').textContent='Use a browser with presenter window support.';return;}
    if(!consoleTab || consoleTab.closed)consoleTab=window.open('/admin/presenter/index.html?window='+sessionId,'maistro_notes_'+sessionId,'popup,width=530,height=730');
    if(consoleTab){consoleTab.focus();notifyPresenter();}
    else el('point-status').textContent='Allow popups to open the presenter window.';
  }
  el('presenter-console').hidden=!staffShell;
  el('presenter-console').onclick=openConsole;
  if(presenterChannel)presenterChannel.onmessage=e=>{
    const m=e.data;
    if(m?.type==='ready'){notifyPresenter();return;}
    if((m?.type==='locations'||m?.type==='saved') && m.section===current()){
      privateLocations=Array.isArray(m.keys)?m.keys:[];
      if(m.type==='saved')loadAudience(true);
      refreshMarks();
    }
  };
  const marks=el('note-marks');
  marks.hidden=false;
  marks.textContent='Hide note locations';marks.setAttribute('aria-pressed','true');
  function refreshMarks(){
    cancelAnimationFrame(marksFrame);
    marksFrame=requestAnimationFrame(()=>{
      main.querySelectorAll('[data-presenter-mark]').forEach(node=>node.removeAttribute('data-presenter-mark'));
      if(mode==='off')return;
      collectGuides();
      if(!marksOn)return;
      for(const [key,node] of guideTargets){markedKeys.set(node,key);node.setAttribute('data-presenter-mark','');}
      let keys;
      try{keys=new Set([...Object.keys(localStorage).filter(key=>key.startsWith(notePrefix)),...Object.keys(audienceNotes),...privateLocations]);}catch{return;}
      const scopes=[...main.querySelectorAll('article,.card,figure,section')];
      for(const key of keys){
        try{
          const [section,heading,ordinal,path]=JSON.parse(key.slice(notePrefix.length));
          if(section!==current())continue;
          if(path[0]==='@group'){
            const target=[...main.querySelectorAll('[data-group-note]')].find(n=>wall.venue==='all' && n.dataset.groupNote===heading);
            if(target){markedKeys.set(target,key);target.setAttribute('data-presenter-mark','');}
            continue;
          }
          const scoped=heading.startsWith('@workspace:');
          if(scoped && heading!=='@workspace:'+wall.venue)continue;
          let node=heading&&!scoped?scopes.filter(s=>s.querySelector('h1,h2,h3,h4')?.textContent.trim()===heading)[ordinal]:main;
          for(const step of path){
            if(!node)break;
            if(step.startsWith('#'))node=document.getElementById(step.slice(1));
            else{
              const [tag,index]=step.split(':');
              node=node.children[Number(index)];
              if(node?.tagName!==tag)node=null;
            }
          }
          if(node && main.contains(node)){markedKeys.set(node,key);node.setAttribute('data-presenter-mark','');}
        }catch{}
      }
    });
  }
  marks.onclick=()=>{
    marksOn=!marksOn;
    marks.setAttribute('aria-pressed',String(marksOn));
    marks.textContent=marksOn?'Hide note locations':'Show note locations';
    refreshMarks();
  };
  new MutationObserver(()=>{if(mode!=='off')refreshMarks();}).observe(main,{childList:true,subtree:true});
  let incoming=null;
  function showShare(rows,importing){
    if(mode==='off')window.togglePresentation();
    if(mode==='tour')pause();
    arm(false);
    const preview=el('share-preview');
    preview.replaceChildren();
    for(const [key,value] of rows){
      const [routeName,heading]=JSON.parse(key.slice(notePrefix.length));
      const item=document.createElement('li');
      item.textContent=(heading||navNames[routeName]||routeName)+' — '+value;
      preview.append(item);
    }
    incoming=importing?rows:null;
    el('share-label').textContent=importing?'Shared presenter notes ('+rows.length+')':'Share presenter notes ('+rows.length+')';
    el('share-url').hidden=importing || !rows.length;
    el('replace-label').hidden=!importing || !rows.some(([key,value])=>readNote(key) && readNote(key)!==value);
    el('replace-notes').checked=false;
    el('share-action').textContent=importing?'Import notes':'Copy link';
    el('share-action').disabled=!rows.length;
    el('share-status').textContent=importing?'Import to use these notes in this browser.':rows.length?'Anyone with this link can read this copy.':'Save a presenter note first.';
    el('note-share').hidden=false;
  }
  el('share-notes').onclick=()=>{
    try{
      const rows=Object.keys(localStorage).filter(k=>k.startsWith(notePrefix)).map(k=>[k,localStorage.getItem(k)]);
      showShare(rows,false);
      el('share-url').value=new URL('../admin/',location.href).href+'#presenter-notes='+encodeURIComponent(JSON.stringify(rows));
    }catch{el('point-status').textContent='Could not read the saved notes.';}
  };
  window.receivePresenterNotes=payload=>withAccess(()=>{
    try{
      const rows=JSON.parse(decodeURIComponent(payload));
      if(!Array.isArray(rows) || !rows.length || !rows.every(row=>{
        if(!Array.isArray(row)||row.length!==2)return false;
        const [key,value]=row;
        if(typeof key!=='string'||!key.startsWith(notePrefix)||typeof value!=='string'||!value.trim()||value.length>1600)return false;
        const anchor=JSON.parse(key.slice(notePrefix.length));
        return Array.isArray(anchor)&&anchor.length===4&&typeof anchor[0]==='string'&&typeof anchor[1]==='string'&&Number.isInteger(anchor[2])&&Array.isArray(anchor[3])&&anchor[3].every(part=>typeof part==='string');
      }))throw Error();
      showShare(rows,true);
    }catch{
      if(mode==='off')window.togglePresentation();
      el('point-status').textContent='This notes link is incomplete. Ask the presenter for a fresh link.';
    }
  });
  el('share-action').onclick=async()=>{
    if(!incoming){
      const field=el('share-url');
      try{await navigator.clipboard.writeText(field.value);el('share-status').textContent='Link copied.';}
      catch{field.focus();field.select();el('share-status').textContent='Copy the selected link.';}
      return;
    }
    let saved=0,kept=0;
    try{
      for(const [key,value] of incoming){
        const prior=localStorage.getItem(key);
        if(prior===value || (prior && !el('replace-notes').checked)){kept++;continue;}
        localStorage.setItem(key,value);saved++;
      }
      el('share-action').disabled=true;refreshMarks();
      el('share-status').textContent=saved+' imported · '+kept+' already saved or kept. Hover over the item and press P.';
      if(picked){picked.note=readNote(picked.key);paint();}
    }catch{el('share-status').textContent='Saved '+saved+' before browser storage became unavailable. You can retry.';}
  };
  el('share-done').onclick=()=>{el('note-share').hidden=true;incoming=null;el('share-notes').focus();};
  function arm(value){
    armed=value;
    main.classList.toggle('presentation-picking',value);
    el('point').setAttribute('aria-pressed',String(value===true));
    el('author').setAttribute('aria-pressed',String(value==='note'));
    el('point-status').textContent=value==='note'?'Select a section to annotate':value?'Click or tap an item':'';
  }
  function forgetPoint(){closeList();revision++;if(el("staff-unlock"))el("staff-unlock").hidden=true;picked=null;editor.hidden=true;arm(false);}
  function pickAt(x,y,hit=document.elementFromPoint(x,y),reposition=true){
    if(!hit || !main.contains(hit))return false;
    const closest=hit.closest('[data-presenter-mark],[data-group-note]') || hit.closest('td,th,button,a,[aria-label],h1,h2,h3,h4,figure,article,.card,section');
    const target=closest && closest!==main && main.contains(closest)?closest:hit;
    if(!main.contains(target))return false;
    const text=node=>(node?.innerText||node?.textContent||'').trim().replace(/\s+/g,' ');
    const owner=target.closest('article,.card,section');
    const heading=text(owner?.querySelector('h1,h2,h3,h4'));
    const cell=target.closest('td');
    const column=cell && text(cell.closest('table')?.tHead?.rows[0]?.cells[cell.cellIndex]);
    const title=target.dataset.groupNote || column || target.getAttribute('aria-label') || heading || text(target.querySelector('strong,b,small')) || context(current()).title;
    const value=text(target);
    last=current();
    const writing=armed==='note';
    const key=noteKey(target);
    picked={target,key,note:readNote(key),title:title.slice(0,100),body:value===title?'':value.slice(0,175)+(value.length>175?'…':'')};
    arm(false);editor.hidden=!writing;
    if(writing){unlock.hidden=true;openEditor();}
    if(mode==='tour')pause();else mode='overlay';
    paint();
    if(reposition && !position && !narrow.matches)setPosition(x+18+panel.offsetWidth<=innerWidth?x+18:x-panel.offsetWidth-18,y+12);
    notifyPresenter();

    return true;
  }
  let accessUntil=0, pendingAccess=null;
  const gate=document.createElement('dialog');
  gate.id='presenter-access';
  gate.setAttribute('aria-labelledby','access-message');
  gate.innerHTML=`<form>
    <div class="access-art" aria-hidden="true"><span></span></div>
    <h2 id="access-message"></h2>
    <label for="access-code">Staff access code</label>
    <input id="access-code" type="password" autocomplete="off" required autofocus>
    <p role="status"></p>
    <div class="access-actions"><button type="button">Cancel</button><button type="submit">Unlock presentation</button></div>
  </form>`;
  ui.append(gate);
  const pepTalks=[
    ['🐯','Go get ’em, tiger.'],
    ['🔥','Close the damn deal.'],
    ['🎤','Your mic. Your moment.'],
    ['🦁','Bring the roar.'],
    ['🎯','Ask for the yes.'],
    ['😎','You’ve got this.']
  ];
  let nextPep=Math.floor(Math.random()*pepTalks.length);
  try{
    const last=sessionStorage.getItem('maistro.presenter.pep');
    if(last!==null && Number.isInteger(Number(last)))nextPep=(Number(last)+1)%pepTalks.length;
  }catch{}
  const gateInput=gate.querySelector('input'),gateStatus=gate.querySelector('[role=status]');
  gate.querySelector('[type=button]').onclick=()=>gate.close();
  gate.onclose=()=>{gateInput.value='';gateStatus.textContent='';};
  async function withAccess(action){
    if(accessUntil>Date.now()){action();return;}
    pendingAccess=action;
    try{
      const r=await fetch('/api/presenter/session',{cache:'no-store'});
      if(r.ok && (await r.json()).staff){accessUntil=Date.now()+60000;pendingAccess=null;action();return;}
    }catch{}
    if(!gate.open){
      const [emoji,message]=pepTalks[nextPep];
      gate.querySelector('.access-art span').textContent=emoji;
      gate.querySelector('h2').textContent=message;
      try{sessionStorage.setItem('maistro.presenter.pep',String(nextPep));}catch{}
      nextPep=(nextPep+1)%pepTalks.length;
      gate.showModal();
    }
  }
  gate.querySelector('form').onsubmit=async e=>{
    e.preventDefault();
    try{
      const r=await fetch('/api/presenter/unlock',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:gateInput.value})});
      if(!r.ok)throw Error((await r.json()).error);
      accessUntil=Date.now()+60000;gate.close();const action=pendingAccess;pendingAccess=null;action?.();
    }catch(err){gateStatus.textContent=err.message;}
  };
  window.presentationAtPointer=()=>{if(!pointer || gate.open)return false;const {x,y}=pointer;withAccess(()=>pickAt(x,y));return true;};
  document.addEventListener('pointermove',e=>{pointer={x:e.clientX,y:e.clientY};},{passive:true});
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)pointer=null;});
  el('point').onclick=()=>{if(mode==='tour')pause();editor.hidden=true;arm(armed!==true);};
  const kind=el('note-kind'), save=editor.querySelector('[type=submit]'), unlock=el('staff-unlock');
  let previous='', revision=0, busy=false;
  function endpoint(section,type){return '/api/presenter/notes?'+new URLSearchParams({section,kind:type});}
  async function openEditor(){
    if(!picked)return;
    const seq=++revision,{key}=picked;
    el('edit-target').textContent='Note for '+picked.title;editor.hidden=false;noteText.value='';noteText.disabled=true;save.disabled=true;el('edit-status').textContent='Loading note…';
    try{
      const response=await fetch(endpoint(current(),kind.value),{cache:'no-store'});
      if(seq!==revision || picked?.key!==key)return;
      if(response.status===403){editor.hidden=true;unlock.hidden=false;el('staff-code').focus();return;}
      if(!response.ok)throw Error();
      const notes=(await response.json()).notes;
      if(seq!==revision || picked?.key!==key)return;
      previous=notes[key]||'';noteText.value=previous||(kind.value==='staff'?guides[key]||'':'');noteText.disabled=false;save.disabled=false;
      el('edit-status').textContent='';noteText.focus({preventScroll:true});
    }catch{el('edit-status').textContent='Could not load note. Select the item to retry.';}
  }
  unlock.onsubmit=async e=>{
    e.preventDefault();
    try{
      const r=await fetch('/api/presenter/unlock',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:el('staff-code').value})});
      if(!r.ok)throw Error((await r.json()).error);
      unlock.reset();unlock.hidden=true;el('unlock-status').textContent='';loadAudience(true);openEditor();
    }catch(err){el('unlock-status').textContent=err.message;}
  };
  kind.onchange=openEditor;
  el('author').onclick=()=>{
    if(busy)return;
    if(mode==='tour')pause();
    el('note-share').hidden=true;unlock.hidden=true;editor.hidden=true;kind.value='staff';
    closeList();
    arm('note');
    const target=picked?.target?.isConnected?picked.target:
      [...main.querySelectorAll(context(current()).target)].find(n=>{const r=n.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight;}) || main.querySelector('h1');
    if(target)pickAt(0,0,target,false);
    else el('point-status').textContent='Tap an item to attach your note.';
  };
  el('change-target').onclick=()=>{
    if(busy)return;
    if(noteText.value!==previous && !noteText.disabled){
      el('edit-status').textContent='Save or cancel your edits before changing the item.';return;
    }
    revision++;editor.hidden=true;arm('note');
    el('point-status').textContent='Tap the item for this note.';
  };
  el('cancel-note').onclick=()=>{revision++;editor.hidden=true;el('author').focus();};
  editor.onsubmit=async e=>{
    e.preventDefault();if(!picked||busy||save.disabled)return;
    const text=noteText.value.trim(),section=current(),{key}=picked;
    busy=true;save.disabled=true;kind.disabled=true;
    try{
      const r=await fetch(endpoint(section,kind.value),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,text,previous})});
      if(!r.ok)throw Error((await r.json()).error||'Could not save note.');
      editor.hidden=true;
      if(kind.value==='staff'){
        privateLocations=privateLocations.filter(k=>k!==key);if(text)privateLocations.push(key);
      }else if(text)audienceNotes[key]=text;else delete audienceNotes[key];
      refreshMarks();await loadAudience(true);notifyPresenter();el('point-status').textContent=text?'Note saved. Tap the outlined item or Open notes to read it.':'Note removed.';
    }catch(err){el('edit-status').textContent=err.message;}finally{busy=false;kind.disabled=false;save.disabled=false;}
  };
  const reader=document.createElement('dialog');
  reader.id='note-reader';
  reader.setAttribute('aria-labelledby','reader-title');
  reader.innerHTML='<h2 id="reader-title"></h2><div id="reader-body" aria-live="polite"></div><button type="button">Close</button>';
  ui.append(reader);
  reader.querySelector('button').onclick=()=>reader.close();
  const moveLabel=document.createElement('label');
  moveLabel.textContent='Position ';
  const dock=document.createElement('select');
  for(const name of ['Centre','Top left','Top right','Bottom left','Bottom right'])dock.add(new Option(name,name));
  dock.onchange=()=>{reader.dataset.dock=dock.value;};
  moveLabel.append(dock);reader.append(moveLabel);
  reader.onclose=()=>reader.querySelector('#reader-body').replaceChildren();
  async function showMarkedNote(target,key=noteKey(target)){
    const section=current(),body=reader.querySelector('#reader-body');
    if(mode==='tour')pause();
    reader.querySelector('h2').textContent=guides[key]?JSON.parse(key.slice(notePrefix.length))[1]:target?.dataset.groupNote || target?.getAttribute('aria-label') || labelForNote(key,target);
    body.textContent='Loading note…';
    reader.showModal();
    try{
      const response=await fetch(endpoint(section,'staff'),{cache:'no-store'});
      if(!reader.open)return;
      if(response.status===403){
        reader.close();accessUntil=0;withAccess(()=>showMarkedNote(target,key));return;
      }
      if(!response.ok)throw Error();
      const staff=(await response.json()).notes[key];
      if(!reader.open)return;
      body.replaceChildren();
      for(const [label,text] of [['Staff narrative',staff||guides[key]],['Audience popup',readNote(key)]]){
        if(!text)continue;
        const heading=document.createElement('strong'),paragraph=document.createElement('p');
        heading.textContent=label;paragraph.textContent=text;body.append(heading,paragraph);
      }
      if(!body.childElementCount)body.textContent='This note has been removed.';
    }catch{if(reader.open)body.textContent='Could not load this note. Close and tap the marker to retry.';}
  }
  const list=el('note-list');
  function closeList(){list.hidden=true;el('saved-notes').setAttribute('aria-expanded','false');el('saved-notes').textContent='Page notes';}
  function labelForNote(key,target){
    try{
      const [,heading,,path]=JSON.parse(key.slice(notePrefix.length));
      const label=target?.getAttribute('aria-label')||target?.querySelector('h1,h2,h3,h4')?.textContent||target?.textContent;
      return ((heading.startsWith('@workspace:')?'':heading)||label||path.at(-1)||context(current()).title).trim().slice(0,90);
    }catch{return 'Presenter note';}
  }
  function paintList(){
    if(list.hidden)return;
    list.replaceChildren();
    collectGuides();
    const keys=new Set([...Object.keys(guides),...privateLocations,...Object.keys(audienceNotes)]);
    try{for(const k of Object.keys(localStorage)){
      if(k.startsWith(notePrefix)&&JSON.parse(k.slice(notePrefix.length))[0]===current())keys.add(k);
    }}catch{}
    for(const key of keys){
      try{const [,scope,,path]=JSON.parse(key.slice(notePrefix.length));if(path[0]==='@guide'&&!Object.hasOwn(guides,key))continue;if(scope.startsWith('@workspace:')&&scope!=='@workspace:'+wall.venue || path[0]==='@group'&&wall.venue!=='all')continue;}catch{continue;}
      const target=[...main.querySelectorAll('[data-presenter-mark]')].find(n=>wall.venue==='all' && n.dataset.groupNote===heading);
      const button=document.createElement('button');button.type='button';
      button.textContent=labelForNote(key,target)+' · '+((privateLocations.includes(key)||guides[key])?'Staff narrative':'Audience popup');
      button.onclick=()=>showMarkedNote(target,key);list.append(button);
    }
    if(!list.childElementCount)list.textContent='No saved notes on this page.';
  }
  el('saved-notes').onclick=async()=>{
    el('tools').open=false;
    if(!list.hidden){closeList();return;}
    list.hidden=false;el('saved-notes').setAttribute('aria-expanded','true');el('saved-notes').textContent='Close notes';
    list.textContent='Loading notes…';await loadAudience(true);paintList();
  };
  window.addEventListener('click',event=>{
    if(mode==='off'||armed||!marksOn||!editor.hidden)return;
    const target=event.target.closest?.('[data-presenter-mark]');
    if(!target||!main.contains(target))return;
    event.preventDefault();event.stopImmediatePropagation();
    showMarkedNote(target);
  },true);
  document.addEventListener('click',e=>{
    if(!main.contains(e.target))return;
    if(!armed && !editor.hidden && !busy && (noteText.disabled || noteText.value===previous))arm('note');
    if(!armed)return;
    if(pickAt(e.clientX,e.clientY,e.target)){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  function place(){
    if(position && !panel.hidden)setPosition(position.x,position.y);
    if(mode!=='overlay' && mode!=='tour'){spot.hidden=true;return;}
    const main=document.querySelector('#main');
    const card=context(current());
    const candidates=[...main.querySelectorAll(card.target),...main.querySelectorAll('.card,table,article,h1')];
    const rect=picked?(picked.target.isConnected?picked.target.getBoundingClientRect():null):candidates.map(node=>node.getBoundingClientRect()).find(r=>r.width>70 && r.height>12 && r.top<innerHeight-60 && r.bottom>85);
    if(!rect){spot.hidden=true;return;}
    const x=Math.max(4,rect.left),y=Math.max(4,rect.top);
    Object.assign(spot.style,{left:x+'px',top:y+'px',width:Math.max(0,Math.min(innerWidth-4,rect.right)-x)+'px',height:Math.max(0,Math.min(innerHeight-4,rect.bottom)-y)+'px'});
    spot.hidden=false;
    dockBeside(rect);
  }
  function paint(){
    if(mode!=='off')loadAudience();
    if(staffShell)refreshMarks();
    const opening=mode==='choose',tour=mode==='tour';
    surface.dataset.mode=mode;
    if(opening)panel.dataset.corner='0';
    panel.hidden=mode==='off';
    const launcher=document.getElementById('present-switch');
    launcher?.setAttribute('aria-checked',String(!panel.hidden));
    if(launcher)launcher.dataset.on=String(!panel.hidden);
    if(tour){closeList();el('tools').open=false;}
    el('choose').hidden=tour;el('playing').hidden=!tour;el('timeline').hidden=!tour;
    if(panel.hidden){spot.hidden=true;return;}
    const card=context(current());
    const seed=Array.from(card.key).reduce((sum,c)=>sum+c.charCodeAt(0),0);
    const family=chapters.indexOf(card);
    const style=family<0?seed%themes.length:family;
    const [a,b]=themes[style];
    surface.style.setProperty('--a',a);surface.style.setProperty('--b',b);
    surface.dataset.shape=String(style%4);
    el('label').textContent=opening?'Presentation':card.label;
    ui.querySelector('h2').textContent=picked?.title || (opening?'Present this workspace':card.title);
    ui.querySelector('p').textContent=picked?(picked.note||picked.body):(opening?'Highlight this section or guide your audience through the workspace.':card.body);
    el('author').textContent=(picked?.note||privateLocations.includes(picked?.key))?'Edit note':'Add note';
    el('overlay').textContent=mode==='overlay'?'Turn overlay off':'Section overlay';
    el('pause').textContent=paused?'▶ Resume':'Ⅱ Pause';
    ui.querySelector('output').textContent=(index+1)+' / '+itinerary.length;
    el('prev').disabled=index===0;el('next').textContent=index===itinerary.length-1?'✓':'→';
    el('next').ariaLabel=index===itinerary.length-1?'Finish tour':'Next section';
    place();
  }
  function cancel(){clearTimeout(timer);cancelAnimationFrame(frame);}
  function stop(){
    el('note-share').hidden=true;incoming=null;forgetPoint();cancel();mode='off';paused=false;el('keys').open=false;autoPosition();paint();document.querySelector('#sidebar #present-switch')?.focus({preventScroll:true});
  }
  function countdown(){
    cancel();
    const progress=el('timeline').firstElementChild;
    const draw=()=>{
      const left=paused?remaining:Math.max(0,end-performance.now());
      progress.style.transform='scaleX('+Math.min(1,1-left/duration)+')';
      if(!paused)frame=requestAnimationFrame(draw);
    };
    end=performance.now()+remaining;draw();
    if(!paused)timer=setTimeout(()=>move(1),remaining);
  }
  function move(delta){
    const dest=index+delta;
    if(dest>=itinerary.length){stop();return;}
    if(dest<0)return;
    forgetPoint();index=dest;const key=itinerary[index];
    if(current()!==key){
      if(key==='delivery-map')rOpenReport(key);else navigate(key);
    }
    remaining=duration;paint();countdown();
  }
  function pause(){
    if(mode!=='tour'||paused)return;
    remaining=Math.max(0,end-performance.now());paused=true;paint();countdown();
  }
  window.presentationActive=()=>mode!=='off';
  window.togglePresentation=()=>{
    if(mode!=='off'){stop();return;}
    withAccess(()=>{toggleNav(false);mode='choose';el('tools').open=false;paint();el('saved-notes').focus({preventScroll:true});});
  };
  el('overlay').onclick=()=>{if(mode==='overlay'){stop();return;}mode='overlay';paint();};
  function startTour(manual=false){
    const first=current(),keys=chapters.map(c=>c.key),start=keys.indexOf(first);
    itinerary=start<0?[first,...keys]:[...keys.slice(start),...keys.slice(0,start)];
    mode='tour';paused=manual;index=0;move(0);el('pause').focus({preventScroll:true});
  }
  el('auto').onclick=()=>startTour();
  el('prev').onclick=()=>move(-1);el('next').onclick=()=>move(1);
  el('pause').onclick=()=>{if(!paused){pause();return;}paused=false;paint();countdown();};
  el('exit').onclick=stop;
  function keyActivatesControl(e,target){return [' ','Enter'].includes(e.key)&&target.closest?.('button,summary');}
  document.addEventListener('keydown',e=>{
    const target=e.composedPath()[0];
    if(gate.open || reader.open || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey ||
       target.isContentEditable || target.closest?.('input,textarea,select,[role="textbox"]') || (ui.contains(target) && keyActivatesControl(e,target)) ||
       document.querySelector('dialog[open]'))return;
    const key=e.key.toLowerCase();
    if(key==='p' && !e.shiftKey && !e.repeat && window.presentationAtPointer()){e.preventDefault();e.stopImmediatePropagation();return;}
    if(mode==='off')return;
    const directions={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]};
    if(e.shiftKey && directions[key]){
      const [dx,dy]=directions[key], rect=panel.getBoundingClientRect();
      setPosition(rect.left+24*dx,rect.top+24*dy);
    }else if(e.shiftKey)return;
    else if(key==='escape')stop();
    else if(key==='r')autoPosition();
    else if(['t','o',' ','arrowright','arrowleft','pagedown','pageup'].includes(key)){
      if(!e.repeat){
        if(key==='t' || (key===' ' && mode!=='tour'))startTour();
        else if(key==='o'){forgetPoint();cancel();mode='overlay';paused=false;paint();}
        else if(key===' ')el('pause').click();
        else{
          if(mode!=='tour')startTour(true);
          move(key==='arrowleft'||key==='pageup'?-1:1);
        }
      }
    }else return;
    e.preventDefault();e.stopImmediatePropagation();
  },true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  const update=()=>{
    if(mode==='off')return;
    if(document.querySelector('dialog[open]'))pause();
    const key=current();
    if(mode==='tour' && key!==itinerary[index]){cancel();paused=false;mode='overlay';}
    if(key!==last){if(last)forgetPoint();last=key;paint();notifyPresenter();}else place();
  };
  new MutationObserver(update).observe(document.querySelector('#main'),{childList:true});
  new MutationObserver(update).observe(document.querySelector('#dialog'),{attributes:true,attributeFilter:['open']});
  window.addEventListener('scroll',place,{passive:true,capture:true});window.addEventListener('resize',place);
})();
