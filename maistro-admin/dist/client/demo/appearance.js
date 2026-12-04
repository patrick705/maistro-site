// Adapt the existing workspace styles, including responsive and state rules.
// Classic restores the original declarations and their cascade.
(() => {
  const root = document.documentElement;
  const key = 'maistro-admin-appearance';
  const choices = ['classic','light','dark'];
  const originals = [];
  const colours = /url\((?:[^)'"]|"[^"]*"|'[^']*')*\)|#[\da-f]{3,8}\b|rgba?\([\d.,%\s]+\)|\b(?:white|black)\b/gi;
  const customRoles = {nav:'surface',bg:'surface',soft:'surface',line:'edge',shadow:'shadow'};
  function role(property){
    if(property.startsWith('--')) return customRoles[property.split('-').pop()] || 'ink';
    if(property.startsWith('background'))return 'surface';
    if(/^(border|outline|column-rule)/.test(property))return 'edge';
    if(property.endsWith('shadow'))return 'shadow';
    return /^(color|caret-color|text-decoration-color)$/.test(property)?'ink':'';
  }
  function collect(rules){
    for(const rule of rules){
      if(rule.cssRules)collect(rule.cssRules);
      const style=rule.style;
      if(!style || !rule.selectorText || /leaflet|london-pin|london-key|meter span|\.scrim|::backdrop/.test(rule.selectorText))continue;
      for(const property of Array.from(style)){
        const original=style.getPropertyValue(property), purpose=role(property);
        if(!purpose || !original.match(colours))continue;
        originals.push({style,property,original,purpose,priority:style.getPropertyPriority(property)});
      }
    }
  }
  for(const sheet of document.styleSheets){
    if(!sheet.href || sheet.href.includes('/assets/leaflet/') || new URL(sheet.href).pathname.endsWith('/appearance.css'))continue;
    try{collect(sheet.cssRules);}catch{/* Cross-origin styles are owned by their provider. */}
  }
  function tint(token,purpose,dark){
    if(token.startsWith('url('))return token;
    let values;
    if(token.startsWith('rgb'))values=token.match(/[\d.]+/g).map(Number);
    else{
      let hex=({white:'ffffff',black:'000000'})[token.toLowerCase()]||token.slice(1);
      if(hex.length<=4)hex=Array.from(hex,c=>c+c).join('');
      values=hex.match(/../g).map(c=>parseInt(c,16));
      if(values.length===4)values[3]/=255;
    }
    const [r,g,b]=values.map(c=>c/255), max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;
    const light=(max+min)/2;
    const hue=d===0?194:((max===r?(g-b)/d:max===g?(b-r)/d+2:(r-g)/d+4)*60+360)%360;
    const saturation=d?d/(1-Math.abs(2*light-1)):0;
    const vivid=d>0.14 && saturation>.32;
    const h=vivid?Math.round(hue):195;
    let l,s;
    if(purpose==='surface'){
      const emphasis=Math.min(1,d*1.6);
      l=dark?10+10*(1-Math.abs(light*2-1))+12*emphasis:99-5*(1-Math.abs(light*2-1))-12*emphasis;
      s=vivid?Math.min(54,saturation*75):20;
    }else if(purpose==='ink'){
      l=dark?(vivid?77:89):(vivid?28:20);
      s=vivid?Math.min(78,saturation*90):18;
    }else if(purpose==='edge'){
      l=dark?(vivid?51:29):(vivid?45:81);
      s=vivid?45:14;
    }else{return 'rgba(0,12,16,'+Math.min(.4,values[3]??.22)+')';}
    return 'hsla('+h+','+Math.round(s)+'%,'+Math.round(l)+'%,'+(values[3]??1)+')';
  }
  const scope=document.querySelector('.hq-scope');
  const picker=document.createElement('label');
  picker.className='appearance-picker';picker.title='Appearance';
  picker.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/></svg><span>Appearance</span><select aria-label="Appearance"><option value="classic">Classic</option><option value="light">Light</option><option value="dark">Dark</option></select>';
  (scope||document.querySelector('.app')).append(picker);
  const select=picker.querySelector('select');
  function apply(mode){
    if(!choices.includes(mode))mode='dark';
    const previous=root.dataset.appearance;
    if(previous!==mode && (previous || mode!=='classic')){
      const cache=new Map();
      for(const {style,property,original,purpose,priority} of originals){
        const value=mode==='classic'?original:original.replace(colours,token=>{
          const id=purpose+token;
          if(!cache.has(id))cache.set(id,tint(token,purpose,mode==='dark'));
          return cache.get(id);
        });
        style.setProperty(property,value,priority);
      }
    }
    root.dataset.appearance=select.value=mode;
    picker.querySelector('span').textContent=select.selectedOptions[0].text;
    picker.title='Appearance · '+select.selectedOptions[0].text;
    document.querySelector('meta[name="theme-color"]').content=({classic:'#101d28',dark:'#152326',light:'#f9fbfb'})[mode];
  }
  select.addEventListener('change',()=>{apply(select.value);try{localStorage.setItem(key,select.value);}catch{}});
  window.addEventListener('storage',e=>{if(e.key===key)apply(e.newValue);});
  let initial;try{initial=localStorage.getItem(key);}catch{}
  apply(initial);
})();
