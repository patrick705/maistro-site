/* Demonstrate real horizontal overflow once per surface per session. */
(()=>{
 if(!window.IntersectionObserver||!window.MutationObserver)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),seen=new Set(),watched=new Map();let scanTimer;
 function key(el){const parts=[];let node=el;while(node&&node!==document.body&&parts.length<5){parts.unshift(node.id?'#'+node.id:node.tagName+'.'+[...node.classList].sort().join('.')+':'+[...(node.parentElement?.children||[])].indexOf(node));node=node.parentElement;}return route+'|'+(typeof irReportId==='string'?irReportId:'')+'|'+parts.join('/');}
 function restore(el,s){cancelAnimationFrame(s.frame);clearTimeout(s.timer);el.style.scrollBehavior=s.behavior;el.style.scrollSnapType=s.snap;s.running=false;}
 function stop(el,s,mark=true){if(mark)seen.add(s.key);if(s.running)restore(el,s);else clearTimeout(s.timer);}
 function play(el,s){if(!el.isConnected||seen.has(s.key)||reduced.matches||document.hidden)return;const rect=el.getBoundingClientRect();if(rect.bottom<40||rect.top>window.innerHeight-40||el.scrollWidth-el.clientWidth<8)return;
 // Never move a surface the visitor has already scrolled or focused.
 if(Math.abs(el.scrollLeft)>2||el.contains(document.activeElement)){seen.add(s.key);return;}
 seen.add(s.key);s.running=true;s.behavior=el.style.scrollBehavior;s.snap=el.style.scrollSnapType;el.style.scrollBehavior='auto';el.style.scrollSnapType='none';const start=el.scrollLeft,distance=Math.min(80,el.clientWidth*.2,el.scrollWidth-el.clientWidth),direction=getComputedStyle(el).direction==='rtl'?-1:1;let began;
 function frame(now){if(!s.running)return;if(!el.isConnected||reduced.matches||document.hidden){el.scrollLeft=start;restore(el,s);return;}began??=now;const t=Math.min(1,(now-began)/1250);el.scrollLeft=start+direction*distance*Math.pow(Math.sin(Math.PI*t),2);if(t<1)s.frame=requestAnimationFrame(frame);else{el.scrollLeft=start;restore(el,s);}}
 s.frame=requestAnimationFrame(frame);
 }
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){const s=watched.get(entry.target);if(!s)continue;if(entry.isIntersecting&&!seen.has(s.key)){clearTimeout(s.timer);s.timer=setTimeout(()=>play(entry.target,s),450);}else if(!entry.isIntersecting)stop(entry.target,s,false);}},{threshold:0});
 function scan(){for(const [el,s]of watched){if(!el.isConnected){stop(el,s,false);observer.unobserve(el);watched.delete(el);}}
 for(const root of document.querySelectorAll('#main, dialog[open], .studio-drawer'))for(const el of [root,...root.querySelectorAll('*')]){
 if(watched.has(el)||el.clientWidth<50||el.scrollWidth-el.clientWidth<8)continue;const css=getComputedStyle(el);if(!['auto','scroll'].includes(css.overflowX))continue;const id=key(el);if(seen.has(id))continue;const s={key:id,running:false,frame:0,timer:0,behavior:el.style.scrollBehavior,snap:el.style.scrollSnapType};watched.set(el,s);
 const interrupt=()=>stop(el,s);for(const event of ['pointerdown','touchstart','wheel','keydown','focusin'])el.addEventListener(event,interrupt,{passive:true});observer.observe(el);
 }}
 function schedule(){clearTimeout(scanTimer);scanTimer=setTimeout(scan,180);}
 new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});window.addEventListener('resize',schedule,{passive:true});
 reduced.addEventListener?.('change',()=>{if(reduced.matches)for(const [el,s]of watched)stop(el,s);else schedule();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const [el,s]of watched)stop(el,s);});schedule();
})();
