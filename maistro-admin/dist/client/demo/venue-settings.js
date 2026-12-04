// Venue configuration is scoped to the selected demo venue.
const venueSettings = (() => {
  const on = name => [name,'checkbox',true];
  const off = name => [name,'checkbox',false];
  const num = (name,value=0,min=0,max=null) => [name,'number',value,min,max];
  const pick = (name,values) => [name,'select',values[0],values];
  const txt = name => [name,'text',''];
  const area = (name,value='') => [name,'textarea',value];
  const image = name => [name,'image',''];
  const colors = [['Primary colour','color','#00b0b0'],['Secondary colour','color','#66d0d0']];
  const screens = {
    Details:{
      General:[['Phone','tel',''],['Email','email',''],txt('Address'),txt('Location'),on('Active')],
      Branding:[...colors,...['Logo','Venue image','Secondary screen image','Upsell image'].map(image),area('Receipt comment'),image('Receipt image'),txt('Receipt QR code CTA text'),['Receipt QR code URL','url','']],
      Operational:[area('Description'),num('Day offset (hours)',0,0,23),num('Hide drivers after (hours)',14),off('Random order start'),off('Master venue'),on('Show in reports'),on('Show in call centre'),off('Zoom Courier enabled'),off('Delivery tracking')]
    },
    Config:{
      'Order Flow':[off('Random order numbers'),on('Collate order items'),num('Complete paid orders after (hours)')],
      Preparation:[off('Waiting room'),on('Kitchen screen'),off('Kitchen printers'),pick('Split order count',['No split','2','3','4']),on('Prepare single items in kitchen'),off('Summary screen'),on('POS customers screen'),on('Packing screen'),on('Packing force label printing'),off('Pack single items'),off('Hide print all labels button on packing screen')],
      'Customer communication':[num('Customer screen ready duration (minutes)',5),num('Customer screen ready delay (minutes)',2),area('Third-party fee disclaimer'),on('Communicate order updates to consumer'),on('Print tax breakdown on receipt'),off('SMS driver tracking'),...['Order accepted','Order cancelled','Order ready for collection','Delivery started','Driver arrived','Points earned'].map(n=>on(n+' notifications'))],
      'Drivers and Delivery':[off('Driver screen'),on('Auto-create driver attendances'),off('Driver fees'),pick('Driver fee type',['Surplus','Fixed']),num('Driver check-in distance (metres)'),num('Driver check-in frequency (minutes)',30),off('Auto-dispatch deliveries'),on('Drivers can select orders'),off('Drivers choose dispatch order'),num('Driver assigned orders limit'),off('Optimise route on leave'),num('Delivery fulfilment target (minutes)',30),off('Cashout receipt per shipment'),off('Cashout receipt requires signature')],
      'Payments & Finance':[pick('Payment provider',['Viva Wallet','Unconfigured']),num('Online invoice VAT rate (%)',20,0,100),on('Allow refunds for integration payments')],
      Reporting:[pick('POS sales report type',['Simple','Detailed']),off('End-of-day workflow'),on('Stock management')],
      Advanced:[num('Product default COGS (%)',30,0,100),num('Target food cost (%)',25,0,100),num('Target labour cost (%)',30,0,100),num('Close attendance after (minutes)'),off('Order sales forecasting'),off('Product sales forecasting'),off('Roster forecasting'),on('Auto-sync POS / Online menus'),off('Order transfer'),off('Splittable products'),off('Multi-brand support'),off('Stock order OCR'),off('Printer order categories sticker')]
    },
    Kiosk:{
      Profile:[on('Active'),...colors,on('Print tax breakdown on receipt'),on('Print order receipt'),on('Show allergen info button'),off('Show allergen dialog on start'),area('Order confirmation text'),area('Allergen menu blurb'),area('Allergen dialog text','A detailed list of allergens in our food is available at the counter.'),txt('Allergen QR text'),['Allergen QR URL','url','']],
      Services:null,Addresses:null
    }
  };
  const lists={
    Services:{label:'service',fields:[pick('Service',['Takeaway','Collection','Delivery','Dine in']),pick('Payment',['Card','Cash','Card and cash']),off('Enforce opening hours'),off('Allow preorder'),off('Show tips selection'),off('Show table selection'),off('Force table selection'),on('Active')],cols:['Service','Payment','Enforce opening hours','Allow preorder','Show tips selection','Show table selection','Force table selection','Active']},
    Addresses:{label:'address',fields:[txt('Full address'),txt('Flat ID'),txt('Eircode / postcode'),num('Latitude','',-90,90),num('Longitude','',-180,180),txt('Comment'),txt('Google place ID')],cols:['Full address','Eircode / postcode','Latitude','Longitude','Comment','Google place ID']},
    'Preset Notes':{label:'note',fields:[txt('Note'),pick('Type',['Order','Item','Delivery','Collection'])],cols:['Note','Type']},
    Devices:{label:'device',fields:[txt('Name'),txt('Serial number'),off('PIN login'),on('Active')],cols:['Name','Serial number','PIN login','Active']},
    Printers:{label:'printer',fields:[txt('Serial number'),area('Description'),num('Character height',1,1),num('Character width',1,1),on('Active'),on('Print header'),num('Order print quantity',1,1),on('Print order details'),on('Print paid indicator')],cols:['Serial number','Description','Active']}
  };
  let venue,section,tab,book,key,draft,editing,query='';
  const button=(label,fn,cl='')=>btn(label,'venueSettings.'+fn,cl).replace('<button ','<button type="button" ');
  function defaults(fields){return Object.fromEntries(fields.map(([n,,v])=>[n,v]));}
  function seed(store){
    const older=n=>typeof entryBook==='undefined'?[]:entryBook.tables?.[store.id+'/store-venue-'+hqSlug(n)]||[];
    return {forms:{'Details/General':{Location:store.name+', London'}},lists:{
      Services:[defaults(lists.Services.fields)],Addresses:[],
      Devices:['Kiosk','KDS','Packing station','Till'].map(Name=>({...defaults(lists.Devices.fields),Name})),
      'Preset Notes':[['Ring on arrival','Delivery'],['Collect at counter','Collection'],...older('Preset Notes')].map(([Note,Type])=>({Note,Type})),
      Printers:older('Printers').map(([name,station,status])=>({...defaults(lists.Printers.fields),'Serial number':name,Description:station,Active:status!=='Paused'}))}};
  }
  function write(next) {
    try {sessionStorage.setItem(key,JSON.stringify(next));book=next;return true;}
    catch {toast('Could not save. If you added branding images, try smaller files.');return false;}
  }
  function page(name,store){
    if(venue!==store.id){
      venue=store.id;key='maistro-venue-settings-v1/'+venue;section=null;
      try{book=JSON.parse(sessionStorage.getItem(key))||seed(store);}catch{book=seed(store);}
    }
    if(section!==name){section=name;tab=Object.keys(screens[name]||{})[0]||name;query='';}
    const tabs=Object.keys(screens[name]||{});
    const nav=tabs.length?'<div class="vs-tabs">'+tabs.map((t,i)=>button(t,'switchTab('+i+')',t===tab?'primary':'')).join('')+'</div>':'';
    const fields=screens[name]?.[tab];
    let body;
    if(fields){
      draft={...defaults(fields),...book.forms[name+'/'+tab]};
      body='<form id="vs-form" onsubmit="event.preventDefault();venueSettings.saveForm()">'+fieldMarkup(fields,draft)+'<div class="vs-actions"><button class="btn primary">Save</button></div></form>';
    }else if(lists[tab])body=list();
    else body='<section class="card vs-empty"><h3>Accounting</h3><p>No accounting provider connected for this venue.</p></section>';
    return head(name==='Details'||name==='Config'?'Venue '+name:name,store.name)+'<section class="venue-settings">'+nav+body+'</section>';
  }
  function fieldMarkup(fields,values,record=false){
    return '<div class="vs-fields">'+fields.map(([label,type,def,a,b],i)=>{
      const value=values[label]??def,id='vs-'+i,required=record&&i===0?' required':'';
      let control;
      if(type==='select')control='<select id="'+id+'">'+[...new Set([...a,value])].map(v=>'<option '+(v===value?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>';
      else if(type==='textarea')control='<textarea id="'+id+'" rows="2"'+required+'>'+esc(value)+'</textarea>';
      else if(type==='checkbox')control='<input id="'+id+'" type="checkbox" '+(value?'checked':'')+'>';
      else if(type==='image')control='<div><span id="'+id+'-preview">'+preview(value)+'</span><input id="'+id+'" type="file" accept="image/png,image/jpeg,image/webp" onchange="venueSettings.readImage('+i+',this)">'+button('Remove','removeImage('+i+')','small')+'</div>';
      else control='<input id="'+id+'" type="'+type+'" value="'+esc(value)+'"'+required+(type==='number'?' step="any" min="'+a+'" '+(b!=null?'max="'+b+'"':''):'')+'>';
      return '<div class="vs-row"><label for="'+id+'">'+esc(label)+'</label>'+control+'</div>';
    }).join('')+'</div>';
  }
  const preview=value=>/^data:image\/(png|jpeg|webp);base64,/.test(value)?'<img class="vs-preview" alt="Venue branding preview" src="'+esc(value)+'">':'';
  function switchTab(i){tab=Object.keys(screens[section])[i];query='';render();}
  function readImage(i,input){
    const file=input.files?.[0];if(!file)return;
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>2*1024*1024){toast('Choose a PNG, JPEG or WebP under 2 MB.');input.value='';return;}
    const current=draft, name=screens[section][tab][i][0], reader=new FileReader();
    input.setCustomValidity('Image is loading');
    reader.onload=()=>{if(current!==draft||!input.isConnected)return;draft[name]=reader.result;$('#vs-'+i+'-preview').innerHTML=preview(reader.result);input.setCustomValidity('');};
    reader.onerror=()=>{input.setCustomValidity('');toast('Could not read the image.');};
    reader.readAsDataURL(file);
  }
  function removeImage(i){draft[screens[section][tab][i][0]]='';$('#vs-'+i+'-preview').innerHTML='';$('#vs-'+i).value='';}
  function values(fields,container,base) {
    const record={...base};
    for(const [i,[label,type]] of fields.entries()){
      const input=container.querySelector('#vs-'+i);
      if(!input.reportValidity())return null;
      if(type!=='image')record[label]=type==='checkbox'?input.checked:input.value.trim();
    }
    return record;
  }
  function saveForm(){
    const value=values(screens[section][tab],$('#vs-form'),draft);if(!value)return;
    const next=structuredClone(book);next.forms[section+'/'+tab]=value;
    if(write(next))toast('Venue settings saved');
  }
  function list(){
    const spec=lists[tab];return '<div class="vs-bar"><input type="search" aria-label="Search '+esc(tab)+'" placeholder="Search" value="'+esc(query)+'" oninput="venueSettings.search(this.value)">'+button('Add '+spec.label,'edit(-1)','primary')+'</div><div id="vs-results">'+rows()+'</div>';
  }
  function rows(){
    const {cols}=lists[tab], records=book.lists[tab].flatMap((r,i)=>{
      if(!cols.some(c=>String(r[c]??'').toLowerCase().includes(query.toLowerCase())))return [];
      return [[...cols.map(c=>typeof r[c]==='boolean'?(r[c]?'Yes':'No'):esc(r[c]||'—')),button('Edit','edit('+i+')','small')]];
    });
    return rTable([...cols,''],records.length?records:[['No matching records',...cols.map(()=> '')]]);
  }
  function search(term){query=term;$('#vs-results').innerHTML=rows();}
  function edit(i){
    editing=i;const spec=lists[tab],record={...defaults(spec.fields),...(book.lists[tab][i]||{})};
    openDialog((i<0?'Add ':'Edit ')+spec.label,'',fieldMarkup(spec.fields,record,true),
      (i>=0&&['Services','Addresses'].includes(tab)?button('Remove','removeRecord()','small'):'')+btn('Cancel','closeDialog()')+button('Save','saveRecord()','primary'));
  }
  function saveRecord(){
    const spec=lists[tab],record=values(spec.fields,$('#dialog'),{});if(!record)return;
    if(!record[spec.fields[0][0]])return toast('Enter '+spec.fields[0][0].toLowerCase()+'.');
    const next=structuredClone(book);
    next.lists[tab][editing<0?next.lists[tab].length:editing]=record;
    if(write(next)){closeDialog();render();toast('Saved');}
  }
  function removeRecord(){
    const next=structuredClone(book);next.lists[tab].splice(editing,1);
    if(write(next)){closeDialog();render();}
  }
  return {page,switchTab,readImage,removeImage,saveForm,edit,saveRecord,removeRecord,search};
})();
