// Head-office manufacturing definitions. Quantities use each item's catalogue unit.
const mfKey = 'maistro-hq-manufacturing-v1';
function mfInitial() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(mfKey));
    if (saved && Array.isArray(saved.categories) && Array.isArray(saved.products)) return saved;
  } catch {}
  const categories = ['Ready Meals','Produced Misc','Produced Fish & Chicken','Daily Production','Sauces','Raw'];
  const products = stockCatalogue.filter(item => item.prep).map(item => ({
    name: item.name, department: 'Daily Production', costs: [],
    inputs: item.prep.rows.map(row => {
      const stock = stockCatalogue.find(s => s.id === row.id);
      return {id: row.id, qty: row.q / (['kg','litre'].includes(stock?.unit) ? 1000 : 1)};
    }),
    outputs: [{id: item.id, qty: item.prep.yield}]
  }));
  return {categories, products};
}
const mfData = mfInitial();
let mfDraft, mfIndex, mfSelected;
function mfSave(data) {
  try { sessionStorage.setItem(mfKey, JSON.stringify(data)); }
  catch { toast('Could not save in this browser.'); return; }
  Object.assign(mfData,data);
  closeDialog(); render(); toast('Saved');
}
function mfFilter(field) {
  const term = field.value.toLowerCase().trim();
  field.closest('.mf-list').querySelectorAll('tbody tr').forEach(row => {
    row.hidden = !row.innerText.toLowerCase().includes(term) && !row.textContent.toLowerCase().includes(term);
  });
}
function mfSearch(label) {
  return '<label class="field"><span>'+label+'</span><input type="search" oninput="mfFilter(this)" placeholder="Search by name"></label>';
}
function mfList(categories) {
  const rows = categories ? mfData.categories.map((name,i)=>[esc(name),btn('Edit','mfCategory('+i+')','small')])
    : mfData.products.map((p,i)=>[esc(p.name),esc(p.department),btn('Edit','mfProduct('+i+')','small')]);
  return '<section class="card mf-list"><div class="mx-row">'+mfSearch(categories?'Find category':'Find product')+
    btn(categories?'Add Category':'Add Product',categories?'mfCategory(-1)':'mfProduct(-1)','primary','plus')+'</div>'+
    rTable(categories?['Department','']:['Name','Department',''],rows)+'</section>';
}
function mfCategory(i) {
  openDialog(i<0?'Add Category':'Edit Category','Manufacturing department',
    '<label class="field">Name<input id="mf-name" maxlength="100" value="'+esc(mfData.categories[i]||'')+'"></label>',
    btn('Cancel','closeDialog()')+btn('Save','mfSaveCategory('+i+')','primary'));
}
function mfSaveCategory(i) {
  const name = $('#mf-name').value.trim(), data = structuredClone(mfData);
  if (!name || data.categories.some((c,j)=>j!==i && c.toLowerCase()===name.toLowerCase())) return toast('Enter a unique department name.');
  if(i<0) data.categories.push(name);
  else {
    data.products.filter(p=>p.department===data.categories[i]).forEach(p=>p.department=name);
    data.categories[i]=name;
  }
  mfSave(data);
}
function mfProduct(i) {
  mfIndex=i;
  mfDraft=i<0?{name:'',department:mfData.categories[0],inputs:[],outputs:[],costs:[]}:structuredClone(mfData.products[i]);
  mfEditor();
}
function mfLines(key) {
  return '<h3>'+ (key==='inputs'?'Inputs':'Outputs')+'</h3>'+mfDraft[key].map((line,i)=>{
    const item=stockCatalogue.find(s=>s.id===line.id);
    return '<div class="mx-row"><span>'+esc(item?.name||line.id)+' ('+esc(item?.unit||'')+')</span>'+
      '<input class="mx-number-input" type="number" aria-label="Quantity" min="0" step="any" value="'+esc(line.qty)+'" oninput="mfDraft.'+key+'['+i+'].qty=this.value;mfSummary()">'+
      btn('Remove','mfDraft.'+key+'.splice('+i+',1);mfEditor()','small')+'</div>';
  }).join('')+btn('Add item',"mfPicker('"+key+"')",'small');
}
function mfEditor() {
  const d=mfDraft;
  const fields='<div class="formgrid"><label class="field">Name<input maxlength="120" value="'+esc(d.name)+'" oninput="mfDraft.name=this.value"></label>'+
    '<label class="field">Department<select onchange="mfDraft.department=this.value">'+mfData.categories.map(c=>'<option '+(c===d.department?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select></label></div>';
  const costs=d.costs.map((c,i)=>'<div class="mx-row"><input aria-label="Cost description" placeholder="Description" value="'+esc(c.name)+'" oninput="mfDraft.costs['+i+'].name=this.value">'+
    '<input class="mx-number-input" aria-label="Cost amount" type="number" step=".01" min="0" value="'+esc(c.value)+'" oninput="mfDraft.costs['+i+'].value=this.value;mfSummary()">'+
    btn('Remove','mfDraft.costs.splice('+i+',1);mfEditor()','small')+'</div>').join('');
  openDialog(mfIndex<0?'Add manufacturing product':'Edit manufacturing product','',fields+mfLines('inputs')+'<h3>Other costs</h3>'+costs+
    btn('Add cost',"mfDraft.costs.push({name:'',value:0});mfEditor()",'small')+mfLines('outputs')+'<h3>Summary</h3><p id="mf-summary"></p>',
    btn('Cancel','closeDialog()')+btn(mfIndex<0?'Create':'Save','mfSaveProduct()','primary'));
  mfSummary();
}
function mfSummary() {
  const inputs=mfDraft.inputs.reduce((sum,line)=>sum+Number(line.qty)*(stockCatalogue.find(s=>s.id===line.id)?.cost||0),0);
  const other=mfDraft.costs.reduce((sum,c)=>sum+Number(c.value),0);
  $('#mf-summary').textContent='Inputs '+money(inputs)+' · Other costs '+money(other)+' · Batch cost '+money(inputs+other);
}
function mfPicker(key) {
  mfSelected=new Set(mfDraft[key].map(r=>r.id));
  const rows=stockCatalogue.map((s,i)=>['<input type="checkbox" aria-label="Select '+esc(s.name)+'" data-mf-index="'+i+'" onchange="mfToggle(this)" '+(mfSelected.has(s.id)?'checked':'')+'>',
    esc(s.name),esc(s.unit),mxNum(s.quantity),esc(s.type),esc(s.sku)]);
  openDialog('Select stock items','', '<div class="mf-list">'+mfSearch('Find stock items')+btn('Select all visible','mfSelectVisible()','small')+rTable(['','Name','Unit','On hand','Type','SKU'],rows)+'</div>',
    '<span id="mf-count"></span>'+btn('Cancel','mfEditor()')+btn('Confirm',"mfConfirm('"+key+"')",'primary'));
  mfCount();
}
function mfCount(){ $('#mf-count').textContent=mfSelected.size+' selected'; }
function mfToggle(el) {
  const id=stockCatalogue[Number(el.dataset.mfIndex)].id;
  if(el.checked) mfSelected.add(id); else mfSelected.delete(id);
  mfCount();
}
function mfSelectVisible() {
  document.querySelectorAll('#dialog tr:not([hidden]) [data-mf-index]').forEach(el=>{el.checked=true;mfToggle(el);});
}
function mfConfirm(key) {
  mfDraft[key]=Array.from(mfSelected,id=>mfDraft[key].find(r=>r.id===id)||{id,qty:1});
  mfEditor();
}
function mfSaveProduct() {
  const d=structuredClone(mfDraft);
  d.name=d.name.trim();
  if(!d.name || !d.department || !d.inputs.length || !d.outputs.length) return toast('Add a name, department, input and output.');
  if(mfData.products.some((p,i)=>i!==mfIndex && p.name.toLowerCase()===d.name.toLowerCase())) return toast('A product already uses that name.');
  if([...d.inputs,...d.outputs].some(r=>!Number.isFinite(Number(r.qty)) || Number(r.qty)<=0 || !stockCatalogue.some(s=>s.id===r.id))) return toast('Choose catalogue items and enter positive quantities.');
  if(d.costs.some(c=>!c.name.trim() || c.value==='' || !Number.isFinite(Number(c.value)) || Number(c.value)<0)) return toast('Enter a description and amount for each cost.');
  const products=[...mfData.products]; products[mfIndex<0?products.length:mfIndex]=d;
  mfSave({...mfData,products});
}
