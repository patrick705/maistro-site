const phoneAppUrl='https://yesmaistro.com/staff/app/';
const isPhoneApp=location.pathname.startsWith('/staff/app/');
const phoneInstallSnoozeKey='maistro.staff.install.next-offer.v1';
const phoneInstallCompletedKey='maistro.staff.install.completed.v1';
const phoneInstallDelay=7*24*60*60*1000;
let deferredInstall=null,phoneInstalled=false,phoneInstallOffered=false,phoneInstallTimer=null,phoneInstallBusy=false;
const inStandalone=()=>phoneInstalled||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const onIphone=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const onPhone=()=>matchMedia('(max-width: 999px)').matches||/Android|iPad|iPhone|iPod/.test(navigator.userAgent);
const phoneIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4M9 10h6m-3-3v6"/></svg>';
function phoneInstallCard(){return isPhoneApp&&!inStandalone()?`<article class="phone-install-card"><span>${phoneIcon}</span><div><b>Keep Maistro in your pocket.</b><p>Add it to your Home Screen for your next shift.</p></div><button type="button" data-install-phone>Add to Home Screen</button></article>`:'';}
function phoneInstallStored(key){try{return localStorage.getItem(key);}catch{return null;}}
function snoozePhoneInstall(){try{localStorage.setItem(phoneInstallSnoozeKey,String(Date.now()+phoneInstallDelay));}catch{}}
function canOfferPhoneInstall(){
 return isPhoneApp&&!inStandalone()&&onPhone()&&!phoneInstallOffered&&phoneInstallStored(phoneInstallCompletedKey)!=='yes'&&Number(phoneInstallStored(phoneInstallSnoozeKey)||0)<=Date.now()&&!document.hidden&&Boolean(document.querySelector('.login-v3')||document.body.dataset.page==='Home');
}
function schedulePhoneInstallOffer(){
 if(!canOfferPhoneInstall()||phoneInstallTimer!==null)return;
 phoneInstallTimer=setTimeout(()=>{
  phoneInstallTimer=null;
  if(!canOfferPhoneInstall()||document.querySelector('dialog[open]')||document.activeElement?.matches('input,textarea,select,[contenteditable="true"]'))return;
  showPhoneInstallOffer();
 },1800);
}
function renderPdaExtras(){
 const header=document.querySelector('.header-right');
 if(!isPhoneApp||!header)return;
 document.body.classList.add('pda-mode');
 let button=document.querySelector('#install-phone');
 if(!button){button=document.createElement('button');button.type='button';button.id='install-phone';button.className='icon-button install-header-button';button.dataset.installPhone='';button.setAttribute('aria-label','Add Maistro to my Home Screen');button.innerHTML=phoneIcon;header.insertBefore(button,document.querySelector('#profile'));}
 button.hidden=inStandalone();
 schedulePhoneInstallOffer();
}
function phoneInstallDialog(){
 let dialog=document.querySelector('#phone-install-dialog');
 if(dialog)return dialog;
 dialog=document.createElement('dialog');dialog.id='phone-install-dialog';dialog.className='phone-install-dialog';dialog.setAttribute('aria-labelledby','phone-install-title');dialog.setAttribute('aria-describedby','phone-install-description');
 dialog.addEventListener('close',snoozePhoneInstall);
 dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});
 document.body.append(dialog);return dialog;
}
function phoneInstallHeading(title,description){return `<button type="button" class="icon-button install-popup-close" data-install-dismiss aria-label="Close installation popup">×</button><div class="install-popup-brand"><img src="/admin/staff/icons/icon-192.png" width="60" height="60" alt=""><div><b>Maistro Staff</b><span>YOUR POCKET MAISTRO</span></div></div><h2 id="phone-install-title">${title}</h2><p id="phone-install-description">${description}</p>`;}
function showPhoneInstallOffer(){
 if(!isPhoneApp||inStandalone())return;
 const dialog=phoneInstallDialog();phoneInstallOffered=true;snoozePhoneInstall();
 dialog.innerHTML=phoneInstallHeading('Your shift. One tap away.','Save Maistro to your Home Screen for quick access to your shifts, stock, tips and training.')+`<div class="install-popup-preview"><span>${phoneIcon}</span><div><b>Ready for every shift.</b><p>Your own app icon. Your team, always close.</p></div></div><button type="button" class="primary full" data-install-phone>${deferredInstall&&!onIphone()?'Install Maistro':'Add to Home Screen'}</button><button type="button" class="install-popup-later" data-install-dismiss>Maybe later</button><p class="install-popup-footnote">${onIphone()?'We’ll show you the quick steps in Safari.':'Opens like an app, straight from your Home Screen.'}</p>`;
 if(!dialog.open)dialog.showModal();else dialog.querySelector('button').focus();
}
function showPhoneInstructions(){
 const ios=onIphone(),dialog=phoneInstallDialog();phoneInstallOffered=true;snoozePhoneInstall();
 dialog.innerHTML=phoneInstallHeading('A home for your Maistro.',ios?'A few taps in Safari, then Maistro is ready on your Home Screen.':'Add Maistro Staff to your Home Screen and open it like an app.')+`<ol class="install-steps">${ios?'<li><b>Open this page in Safari</b><span>If you opened the link in another app, copy it into Safari first.</span></li><li><b>Tap Share</b><span>Use the Share button or find Share in the page menu.</span></li><li><b>Add to Home Screen</b><span>Choose Add to Home Screen. Keep Open as Web App enabled if shown, then tap Add.</span></li>':'<li><b>Open the browser menu</b><span>Use Chrome or another browser that supports installing web apps.</span></li><li><b>Choose Install app</b><span>You may see Add to Home Screen instead. Confirm when asked.</span></li><li><b>Open Maistro from your Home Screen</b><span>Your shifts, stock, tips and training are one tap away.</span></li>'}</ol><button type="button" class="primary full" data-install-dismiss>Got it</button>`;
 if(!dialog.open)dialog.showModal();else dialog.querySelector('button').focus();
}
async function requestPhoneInstall(){
 if(inStandalone()){note('Maistro is already running as an app.');return;}
 if(phoneInstallBusy)return;
 phoneInstallOffered=true;snoozePhoneInstall();
 if(deferredInstall){
  const prompt=deferredInstall;deferredInstall=null;phoneInstallBusy=true;
  document.querySelector('#phone-install-dialog')?.close();
  try{
   await prompt.prompt();const choice=await prompt.userChoice;
   if(choice.outcome==='accepted'){document.querySelectorAll('.phone-install-card').forEach(el=>el.remove());note('Adding Maistro to your Home Screen…');}
  }catch{showPhoneInstructions();}finally{phoneInstallBusy=false;}
 }else showPhoneInstructions();
}
window.addEventListener('beforeinstallprompt',event=>{
 if(!isPhoneApp)return;
 event.preventDefault();deferredInstall=event;renderPdaExtras();
 const button=document.querySelector('#phone-install-dialog [data-install-phone]');if(button)button.textContent='Install Maistro';
});
window.addEventListener('appinstalled',()=>{
 if(!isPhoneApp)return;
 phoneInstalled=true;deferredInstall=null;try{localStorage.setItem(phoneInstallCompletedKey,'yes');}catch{}
 document.querySelector('#phone-install-dialog')?.close();document.querySelectorAll('.phone-install-card').forEach(el=>el.remove());renderPdaExtras();
});
document.addEventListener('click',event=>{
 if(event.target.closest('[data-install-dismiss]')){event.preventDefault();event.stopImmediatePropagation();document.querySelector('#phone-install-dialog')?.close();return;}
 if(event.target.closest('[data-install-phone]')){event.preventDefault();event.stopImmediatePropagation();requestPhoneInstall();}
});
document.addEventListener('focusout',schedulePhoneInstallOffer);
document.addEventListener('visibilitychange',schedulePhoneInstallOffer);
if(isPhoneApp){renderPdaExtras();if('serviceWorker' in navigator)navigator.serviceWorker.register('/staff/app/sw.js',{scope:'/staff/app/',updateViaCache:'none'}).then(registration=>registration.update()).catch(()=>{});}
