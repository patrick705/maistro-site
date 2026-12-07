/* One section heading; keep working controls and useful date/scope information. */
function compactSections(){
 const main=document.querySelector('#main');if(!main)return;
 main.classList.remove('menu-workspace');
 const enabled=!['home','stocktake'].includes(route);main.classList.toggle('compact-sections',enabled);document.body.classList.toggle('compact-workspace',enabled);if(!enabled)return;
 const page=main.querySelector('.pagehead');if(!page)return;
 if(['menu','menu_command','stock','staff'].includes(route)){
  const key=route==='menu_command'?'menu':route,tab=mx[key],section={menu:'Menu',stock:'Stock',staff:'Workforce'}[key];
  const title=page.querySelector('h1'),description=page.querySelector(':scope > div > p'),actions=page.querySelector(':scope > .actions');
  if(title)title.textContent=key!=='menu'&&tab&&tab!=='Overview'&&tab!=='Dashboard'?section+' · '+({staff:{'Team & permissions':'Users','Departments & areas':'Departments','Holidays':'Absences'}}[key]?.[tab]||tab):section;
  if(description)description.remove();
  const catalogue=main.querySelector('.kb-heading');
  if(catalogue){
   const channel=catalogue.querySelector('.kb-channel');
   if(channel)catalogue.after(channel);
   catalogue.remove();
  }
  if(key==='menu')main.classList.add('menu-workspace');
  const tabs=main.querySelector('.mx-tabs');
  const firstContent=main.querySelector('.mx-kpis,.card,.kb-grid,.mx-card-grid,table');
  const lead=[...main.querySelectorAll('.mx-headline')].find(el=>(!firstContent||Boolean(el.compareDocumentPosition(firstContent)&Node.DOCUMENT_POSITION_FOLLOWING))&&!el.closest('.card,.mx-tile,.mx-panel,dialog')&&(!tabs||tabs.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING));
  if(lead&&actions&&key!=='stock'){const copy=lead.firstElementChild;const subTitle=copy?.querySelector('h2');if(subTitle){subTitle.remove();if(key!=='menu'){const note=copy.querySelector('p');if(note){note.classList.add('compact-scope');page.firstElementChild.appendChild(note);}}if(key==='menu'){
    copy.remove();
    if(!lead.childElementCount)lead.remove();
   }else{
    for(const child of [...lead.children])if(child!==copy)actions.appendChild(child);
    lead.remove();
   }}}
 }
 // Remove only an exact repeated section title elsewhere; retain report/card headings.
 const title=page.querySelector('h1')?.textContent.trim().toLowerCase();
 for(const h of main.querySelectorAll('.mx-headline > div > h2'))if(h.textContent.trim().toLowerCase()===title&&!h.closest('.card,.mx-tile'))h.remove();
}
const compactRender=render;
render=function(){
 const tabStrip=document.querySelector('#main.menu-workspace .mx-tabs');
 const offset=tabStrip?.scrollLeft;
 compactRender();
 compactSections();
 if(offset){
  const nextStrip=document.querySelector('#main.menu-workspace .mx-tabs');
  if(nextStrip)nextStrip.scrollLeft=offset;
 }
};
compactSections();
