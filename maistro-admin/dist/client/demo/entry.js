(()=>{
 // Staff enter through the same-origin Admin shell. Keep visitor registration
 // independent so presenting never unlocks the public demo in this browser.
 try{
   if(window.parent!==window && /^\/admin(?:\/index\.html|\/)?$/.test(window.parent.location.pathname))return;
 }catch{} // A cross-origin embed follows the visitor flow.
 const dialog=document.getElementById('demo-entry'),form=document.getElementById('entry-form'),key='maistro.live.unlocked.v1';
 try{if(sessionStorage.getItem(key)==='yes')return}catch{}
 dialog.showModal();
 dialog.addEventListener('cancel',e=>e.preventDefault());
 form.addEventListener('submit',async e=>{
   e.preventDefault();const button=form.querySelector('button'),status=document.getElementById('entry-status');if(button.disabled)return;
   button.disabled=true;status.textContent='Opening your demo…';
   try{
     let traffic;
     try { traffic=window.parent.maistroDemoTraffic?.(window); } catch {}
     const r=await fetch('https://maistro-site.vercel.app/api/leads',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',signal:AbortSignal.timeout(16000),body:JSON.stringify({traffic,email:document.getElementById('entry-email').value.trim(),source:'demo-modal',message:'Requested access to the Maistro live demo.'})});
     const result=await r.json();if(!r.ok||result.hubdeckStored!==true)throw Error();
     try{sessionStorage.setItem(key,'yes')}catch{}form.reset();dialog.close();
   }catch{status.textContent='We couldn’t open the demo. Check your email address and try again.';button.disabled=false}
 });
})();
