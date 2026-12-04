/* Compatibility with earlier deep links and cross-module actions. */
const mxOldNavigate=navigate;
navigate=function(page){
  const legacy=tabState[page];
  if(page==='menu'&&legacy){mx.menu={'Channel pricing':'Price book','Products':'Products','Recipes & usage':'Products','Availability':'Products','Publishing':'Publishing'}[legacy]||mx.menu;delete tabState.menu;}
  if(page==='stock'&&legacy){mx.stock={'Waste & variance':'Counts & waste'}[legacy]||legacy;delete tabState.stock;}
  if(page==='staff'&&legacy){mx.staff=legacy;delete tabState.staff;}
  if(page==='menu_command')page='menu';
  if(page==='reports'&&!tabState.reports)tabState.reports='Dashboards';
  if($('#studio-drawer')?.open)studioClose();
  mxOldNavigate(page);
};
const mxOldRender=render;
render=function(){
  if(route==='staff'&&tabState.staff){mx.staff=tabState.staff;delete tabState.staff;}
  if(route==='stock'&&tabState.stock){mx.stock={'Waste & variance':'Counts & waste'}[tabState.stock]||tabState.stock;delete tabState.stock;}
  if(route==='menu'&&tabState.menu){mx.menu={'Channel pricing':'Price book','Recipes & usage':'Products','Availability':'Products'}[tabState.menu]||tabState.menu;delete tabState.menu;}
  mxOldRender();const main=$('#main');main.classList.toggle('mx-workspace',route!=='home');
};
sidebar();topbar();render();
