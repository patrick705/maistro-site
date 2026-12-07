// Keep the mobile toolbar in place while the workspace replaces its contents.
(() => {
  const mobile = matchMedia('(max-width:760px)');
  const main = document.querySelector('#main');
  const bar = document.createElement('div');
  bar.className = 'mobile-tools';
  bar.setAttribute('role','group');
  bar.setAttribute('aria-label','Page controls');
  main.before(bar);
  const groups = [
    ['Views','list','.ir-tabs,.ir-open-mobile,.mx-tabs,.lg-tabs'],
    ['Filters','filter','.report-actions,.r-filterbar,.roster-controls,.mx-dayrail'],
    ['Actions','more','.report-commands,.pagehead > .actions,.st-launch,.ss-setup,.r-dashboard-head > .actions']
  ];
  const entries = groups.map(([name,glyph,selector],index) => {
    const button = document.createElement('button');
    const panel = document.createElement('section');
    panel.id = 'workspace-tools-'+index;
    panel.className = 'mobile-tools-panel';
    panel.setAttribute('aria-label',name);
    panel.hidden = true;
    button.type = 'button';
    button.innerHTML = icon(glyph)+'<span>'+name+'</span>';
    button.setAttribute('aria-controls',panel.id);
    button.setAttribute('aria-expanded','false');
    bar.append(button,panel);
    button.onclick = () => {
      const open = panel.hidden;
      dismiss();
      panel.hidden = !open;
      button.setAttribute('aria-expanded',String(open));
    };
    return {button,panel,selector};
  });
  function dismiss(focus=false){
    for(const {button,panel} of entries){
      if(focus && !panel.hidden) button.focus({preventScroll:true});
      panel.hidden = true;
      button.setAttribute('aria-expanded','false');
    }
  }
  document.addEventListener('pointerdown',event=>{if(!bar.contains(event.target))dismiss();});
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && entries.some(e=>!e.panel.hidden)){
      event.stopImmediatePropagation();dismiss(true);
    }
  },true);
  bar.addEventListener('click',event=>{
    if(event.target.closest('button:not(.mobile-tools > button)') && !event.target.closest('form'))dismiss();
  });
  let moved = [];
  function restore(){
    for(const [node,anchor] of moved) if(anchor.parentNode) anchor.replaceWith(node);
    moved = [];
  }
  function sync(){
    restore();
    const enabled = mobile.matches && !['home','stocktake'].includes(route) && !document.body.classList.contains('mobile-counting');
    for(const {panel,button,selector} of entries){
      panel.replaceChildren();
      if(enabled) for(const node of main.querySelectorAll(selector)){
        if(!node.querySelector('button,select,input,summary') || !main.contains(node))continue;
        const anchor = document.createComment('mobile control');
        node.before(anchor);panel.append(node);moved.push([node,anchor]);
      }
      button.disabled = !panel.childElementCount;
    }
    if(enabled && document.body.classList.contains('hq-workspace')){
      const notify = document.querySelector('#topbar [aria-label="Notifications"]');
      if(notify){
        const shortcut = document.createElement('button');
        shortcut.type = 'button';shortcut.className = 'btn';shortcut.textContent = 'Notifications';
        shortcut.onclick = () => notify.click();
        entries[2].panel.append(shortcut);entries[2].button.disabled=false;
      }
    }
    const visible = enabled && moved.length>0;
    document.body.classList.toggle('has-mobile-tools',visible);
    if(!visible)dismiss();
  }
  const previousRender = render;
  render = function(){
    const keepViews = !entries[0].panel.hidden && document.activeElement?.id==='ir-section-select';
    dismiss();restore();previousRender();sync();
    if(keepViews && !entries[0].button.disabled){
      entries[0].button.click();
      entries[0].panel.querySelector('#ir-report-select')?.focus({preventScroll:true});
    }
  };
  mobile.addEventListener('change',()=>{dismiss();sync();});
  // A rerender can rebuild the entire sidebar after any selection.
  const previousSidebar = sidebar;
  let workspace = document.querySelector('.hq-scope select')?.value;
  sidebar = function(){
    const nav = document.getElementById('sidebar');
    const key = document.querySelector('.hq-scope select')?.value;
    const sections = () => Array.from(nav.querySelectorAll('details.nav-section'));
    const name = el => el.querySelector('summary')?.textContent.trim();
    const open = new Set(sections().filter(el=>el.open).map(name));
    const scroll = nav.scrollTop;
    previousSidebar();
    if(key===workspace){
      for(const el of sections()) if(open.has(name(el)))el.open = true;
      nav.scrollTop = scroll;
    }
    workspace=key;
  };
  sync();
})();
